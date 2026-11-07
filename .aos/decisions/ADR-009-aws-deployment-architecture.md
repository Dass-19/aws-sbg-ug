---
id: 202611061200
type: decision
status: vigente
created: 2026-11-06
---

# ADR-009: Arquitectura de despliegue en AWS (serverless con escalado a cero)

> Decision: Desplegar la plataforma en `us-east-1` con una sola distribucion CloudFront que sirve la SPA desde S3 y la API (`/api/*`, `/health`) desde API Gateway HTTP API + AWS Lambda (FastAPI vía Mangum, imagen de contenedor), con Aurora PostgreSQL Serverless v2 que escala a 0 ACU fuera del evento. La infraestructura se define con AWS CDK en Python (`infra/`) y se despliega solo de forma manual con GitHub Actions + OIDC. Firebase Auth se mantiene.

## Contexto
- Stack verificado en código: SPA React 18 + Vite 5 (`frontend/`, hoy en Vercel con `vercel.json`), API FastAPI + SQLAlchemy 2.0 + Alembic (`backend/`), PostgreSQL 16, verificación de ID tokens de Firebase en `backend/app/core/auth.py`.
- Perfil de uso (PRD/TRD 001): un único hackathon el 23 de enero, ~100+ participantes, ráfagas (check-in QR, entregas cerca del cierre, Stage Mode) y tráfico casi nulo el resto del año. Comunidad estudiantil: presupuesto mínimo, probables créditos AWS.
- Usuarios en Ecuador. Requisitos de la TRD: sin binarios en la base (solo URLs), JWT de Firebase, roles por claim.

## Opciones evaluadas
Costos aproximados en USD, `us-east-1`, precios de lista sin free tier ni créditos. Mes "evento" = modo evento ~10 días.

| | A. Serverless (elegida) | B. Contenedores |
|---|---|---|
| Frontend | S3 + CloudFront (OAC, CloudFront Function) | S3 + CloudFront |
| API | HTTP API + Lambda (Mangum, imagen) | ALB + ECS Fargate (0.25 vCPU / 0.5 GB) |
| Base | Aurora Serverless v2, 0 ACU en reposo | RDS PostgreSQL db.t4g.micro Single-AZ |
| Salida a Internet | Instancia NAT t4g.nano | Tarea en subred pública con IP pública |
| Mes inactivo | **≈ 9–11** (NAT ~7.4, secretos 0.8, logs/alarmas ~1, Aurora ~0.5, ECR ~0.1) | ≈ 54 (ALB+IPs ~26, Fargate ~13, RDS ~14, otros ~2); ≈ 42 con tareas en 0 |
| Mes del evento | **≈ 25–35** (Aurora 0.5 ACU ~15–17, WAF prorrateado ~3, resto igual) | ≈ 75–85 (2 tareas, RDS t4g.small, WAF) |
| A favor | Paga casi solo por uso; escala sola en ráfagas; nada que parchear | Sin arranques en frío; misma imagen que en local; conexiones persistentes |
| En contra | Arranque en frío de Lambda (~1–2 s) y reanudación de Aurora (~15 s tras pausa); NAT de una sola instancia | Costo fijo todo el año por un evento de un día; más piezas que operar |

Descartadas: App Runner (costo fijo similar a B y futuro incierto del servicio), NAT Gateway gestionado (~33 USD/mes solo por existir), Aurora Data API (obliga a cambiar el driver de SQLAlchemy por uno de terceros), RDS público sin VPC (exposición innecesaria; Checkov lo marca).

## Decisión y justificación
Se elige **A**. El sistema pasa >11 meses sin carga y un día con ráfagas cortas; A cuesta 5× menos en reposo y escala sin intervención. Los arranques en frío se mitigan el día del evento con `eventMode` (Aurora mín. 0.5 ACU, no pausa) y `provisionedConcurrency` opcional.

### Decisiones puntuales
1. **Región `us-east-1`**: latencia típica desde Ecuador ~80–110 ms (ruta vía Miami), precios más bajos, todos los servicios disponibles, y es la región obligatoria para el certificado ACM y el WAF de CloudFront. `sa-east-1` es ~30–50 % más cara y no mejora la latencia desde Ecuador de forma consistente. CloudFront con `PRICE_CLASS_ALL` sirve la SPA desde bordes sudamericanos.
2. **Firebase Auth se mantiene; no se migra a Cognito.** Ya está integrado en frontend (`signInWithPopup`) y backend; el plan gratuito cubre el volumen; migrar a Cognito antes del 23 de enero implica reescribir login, tokens y roles sin beneficio funcional. Reevaluar después del evento si se quiere todo en AWS.
3. **Secretos**:
   - Credenciales de Aurora: secreto generado por RDS en Secrets Manager (`sbg-ug/db-admin`); la Lambda construye `DATABASE_URL` en el arranque en frío (`backend/app/lambda_bootstrap.py`). Nunca en la imagen ni en GitHub.
   - Cuenta de servicio de Firebase: **no hace falta**. Corrección 2026-11-06: `firebase_admin.auth.verify_id_token` (firebase-admin 7.x) **sí** exige Application Default Credentials de GCP aunque solo verifique (reproducido en la imagen: `DefaultCredentialsError`), así que la API verifica con `google.oauth2.id_token.verify_firebase_token` (`google-auth`), que solo usa el project ID como `audience` y los certificados públicos de Google. Los claims de rol (`organizer`, `judge`) se asignan con un script del organizador fuera de AWS; si en el futuro la API necesita el Admin SDK con credenciales, el JSON va a un secreto `sbg-ug/firebase-sa` creado a mano y leído en el arranque en frío.
   - `sbg-ug/origin-verify`: cabecera secreta que CloudFront agrega y la Lambda exige, para que nadie se salte WAF/rate-limit llamando directo a `execute-api`.
   - GitHub usa OIDC (rol `sbg-ug-github-deploy` limitado a los roles de bootstrap de CDK, a invocar la Lambda de migraciones, al bucket del sitio y a invalidaciones). Ninguna llave de larga duración.
4. **Conexiones a la base (Lambda)**: cada entorno de Lambda atiende una petición a la vez, así que usa 1 conexión del pool de SQLAlchemy existente. El tope de conexiones = concurrencia de la función (`reservedConcurrency`, sugerido 50 en el evento; Aurora a 4 ACU admite cientos). **Sin RDS Proxy**: con Aurora Serverless v2 se factura un mínimo de 8 ACU (~88 USD/mes) y mantiene conexiones abiertas que impiden la pausa. Matiz: los entornos de Lambda calientes retienen su conexión y retrasan la pausa de Aurora hasta que se reciclan.
5. **Migraciones Alembic en el pipeline**: la base vive en subredes aisladas, así que el runner no la alcanza. Una segunda Lambda con la misma imagen (`app.lambda_migrate.handler`) ejecuta `alembic upgrade head` y el workflow la invoca tras `cdk deploy`. En producción la API arranca con `lifespan="off"`: el esquema lo gestiona solo Alembic, no `Base.metadata.create_all`. Regla: migraciones *expand/contract* (solo aditivas en la temporada del evento) porque hay unos segundos en que el código nuevo corre contra el esquema anterior.
6. **Frontend: se mueve a CloudFront + S3**, con Vercel como respaldo hasta pasado el evento. Motivos: mismo origen para SPA y API (sin CORS ni preflight, que duplica la latencia desde Ecuador), un único punto donde adjuntar WAF (HTTP API no admite WAF) y consumo de créditos AWS. Se preserva el comportamiento de `vercel.json`:
   - Rewrite SPA → CloudFront Function `viewer-request` solo en el comportamiento por defecto (`infra/functions/spa_rewrite.js`). No se usan `error_responses` globales porque también reescribirían los 404 de `/api/*`. La página `/404` y sus alias en español siguen resueltos por React Router.
   - Gzip + Brotli → `compress=True` en el borde; los `.gz`/`.br` de `vite-plugin-compression` no se suben.
   - Caché → `Cache-Control` por objeto en S3: `/assets/*` `max-age=31536000, immutable`; `/images/*` `max-age=86400, stale-while-revalidate=604800`; `index.html` `no-cache`.
   - Cabeceras de seguridad → Response Headers Policy (HSTS preload, nosniff, SAMEORIGIN, Referrer-Policy, CSP). Se corrigen dos defectos del `vercel.json` actual: `Permissions-Policy: camera=()` bloquea la cámara del check-in QR (pasa a `camera=(self)`), y el CSP no permitía `identitytoolkit`/`securetoken.googleapis.com` ni `apis.google.com`/`*.firebaseapp.com`, que Firebase Auth necesita.
7. **CORS y dominios**: en producción la SPA y la API comparten origen, así que CORS solo aplica a orígenes extra (`sbg:extraCorsOrigins`: Vercel [contenido retirado]te la transición, localhost). `VITE_API_BASE_URL` debe ser la URL pública absoluta: `hackathonApi.js` cae a `http://localhost:8000` si queda vacía. El dominio propio es opcional (certificado ACM en `us-east-1` + zona Route 53).
8. **Respaldos**: Aurora con PITR 7 días (14 en modo evento), `deletion_protection`, `RemovalPolicy.SNAPSHOT` y cifrado en reposo. Snapshot manual antes y después del evento; exportar resultados al cierre. El bucket del sitio tiene versionado con expiración de versiones antiguas a 30 días.
9. **Observabilidad**: logs con retención explícita (Lambda 30 d, migraciones 90 d, access logs de HTTP API 30 d, PostgreSQL 14 d, VPC flow logs REJECT 7 d); alarmas a SNS/email: errores y throttles de Lambda, 5xx de la API, `ACUUtilization` de Aurora y status check de la instancia NAT. Presupuesto mensual con `include_credit=False` (con créditos el costo neto es ~0 y la alerta nunca saltaría).
10. **WAF y rate limit del día del evento**: solo con `eventMode` (se cobra por hora). Regla por IP en `/api/*` con límite alto (3000 por 5 min) porque todo el campus puede salir por una sola IP NAT de la universidad; `KnownBadInputs` en bloqueo y `CommonRuleSet` en conteo (los textos libres de las entregas pueden dar falsos positivos). Además: throttling del stage de HTTP API (100 rps / ráfaga 200 en evento) y concurrencia reservada de Lambda como protección de la base.
11. **IaC con AWS CDK en Python**: el equipo de backend ya trabaja en Python y Node ya está instalado por el frontend; CDK genera IAM y grants mínimos (`grant_read`, `allow_default_port_from`), construye y publica la imagen de Lambda en `cdk deploy`, y sus constructs L2 cubren OAC, CloudFront Functions y NAT instances. Terraform obligaría a aprender HCL y a manejar estado remoto (bucket + lock) aparte.

## Prerrequisitos detectados en el código (fuera del alcance de este ADR)
- ~~`app/core/auth.py` usa `settings.FIREBASE_PROJECT_ID`, que no existe en `app/core/config.py`~~ — corregido 2026-11-06 (campo agregado; `ENVIRONMENT` ahora es `production` por defecto, falla cerrado).
- ~~`firebase-admin` en `requirements-prod.txt`~~ — reemplazado por `google-auth[requests]` + `cachecontrol` (ver punto de Firebase). `requirements.txt` no declaraba `email-validator` (la imagen fallaba al importar `EmailStr`); corregido con `pydantic[email]`.
- `ENVIRONMENT` vale `"development"` por defecto, lo que habilita los tokens `dev:`. La IaC fija `ENVIRONMENT=production`; conviene que el valor por defecto falle cerrado.
- `alembic.ini` fija una URL de localhost y `alembic/env.py` solo usa `settings.DATABASE_URL` si esa opción está vacía; la Lambda de migraciones la sobrescribe.
- La app se conecta con el usuario administrador de Aurora; queda pendiente un rol `sbg_app` de mínimo privilegio.

## Consecuencias
- A favor: costo en reposo de ≈10 USD/mes; escalado automático en ráfagas; despliegue reproducible y auditable; sin llaves de larga duración; WAF y comportamiento de Vercel conservados.
- En contra: el primer request tras una pausa espera ~15 s (aceptable fuera del evento); la instancia NAT es un punto único de falla (alarma + recuperación automática de EC2; se puede pasar a NAT Gateway solo el mes del evento); requiere activar `eventMode` días antes del 23 de enero y desactivarlo después.
- Optimización futura: salida por IPv6 con egress-only Internet Gateway para eliminar la instancia NAT.

## Condiciones de Revocación
Supersedido por otro ADR si: la plataforma pasa a tener uso sostenido (Fargate/RDS provisionado sale más barato), se pierde el acceso a créditos AWS, o se migra la autenticación a Cognito.

## Registro de Aprobación
- 2026-11-06: el usuario aprueba la opción A ("dele con la opcion A"). Estado `propuesta` → `vigente`.
