---
id: 202611061210
type: plan
status: completed
closed: 2026-11-22
priority: high
tags: [plan/feature, infra, aws]
created: 2026-11-06
---

# Plan: Feature — Despliegue de la plataforma en AWS

> Objetivo (Definition of Done): la SPA y la API del hackathon responden en producción desde una sola URL de CloudFront (`/health` 200, login con Firebase real, flujo PRD 001 completo), las migraciones corren desde el workflow manual con OIDC, el costo de un mes inactivo es ≤ 15 USD y el modo evento está activo del 16 al 26 de enero.

## Contexto y Archivos Afectados
- Archivos previstos: `infra/**` (CDK Python), `backend/Dockerfile.lambda`, `backend/.dockerignore`, `backend/requirements-prod.txt`, `backend/app/lambda_bootstrap.py`, `backend/app/lambda_handler.py`, `backend/app/lambda_migrate.py`, `.github/workflows/deploy-aws.yml`.
- ADRs vinculados: ADR-009 (arquitectura de despliegue), ADR-007 (specs), ADR-008 (fases por riesgo).
- Specs: `.aos/specs/001-hackathon-management-platform.prd.md`, `.aos/specs/001-hackathon-management-platform.trd.md`.
- Gotchas a considerar: los listados en ADR-009 § "Prerrequisitos detectados en el código".
- Contratos a crear/actualizar: ninguno (`hackathon.openapi.yaml` no cambia; solo el host de `servers`, si se documenta).
- Riesgo nombrado (ADR-008): **datos** (base de producción), **seguridad** (IAM/OIDC, secretos, tokens dev), **entrega** (fecha fija del 23 de enero). → `phased-delivery` y `adversarial-review` con recibo antes de la Fase 5.

## Fases de Ejecución Atómica
- [ ] Fase 0: Decisiones del usuario (bloqueante)
  - [x] Aprobar ADR-009 (pasar `status` a `vigente`) o elegir la opción B. → **Opción A aprobada 2026-11-06.**
  - [ ] Cuenta AWS (nueva o existente) y créditos disponibles; confirmar región `us-east-1`.
  - [ ] Dominio: ¿propio (zona Route 53 + ACM en `us-east-1`) o el dominio `*.cloudfront.net`?
  - [ ] Frontend: CloudFront (recomendado) o seguir en Vercel apuntando a la API de CloudFront (requiere `EXTRA_CORS_ORIGINS`).
  - [ ] Email de alarmas y límite del presupuesto mensual.
  - Gate: respuestas registradas en el Discovery Trail.
- [ ] Fase 1: Prerrequisitos en el código (dueño: plan 001 / app-builder)
  - [x] Agregar `FIREBASE_PROJECT_ID: str = ""` a `Settings` en `backend/app/core/config.py`.
  - [x] Verificar tokens con `google-auth` en vez de `firebase_admin.auth` (este último exige credenciales de GCP en Lambda → 401 en todo login; reproducido en la imagen). Sin filtrar el detalle de la excepción al cliente; sin `FIREBASE_PROJECT_ID` falla cerrado.
  - [x] Declarar `email-validator` (`pydantic[email]` en `requirements.txt`): la imagen no importaba `app.lambda_handler`.
  - [x] Valor por defecto de `ENVIRONMENT` que falle cerrado (`production`; `conftest.py`, `docker-compose.yml` y `.env.example` fijan `development`).
  - [ ] Confirmar que `alembic upgrade head` sobre una base vacía produce el mismo esquema que los modelos (`alembic check`).
  - [x] Corregir `vercel.json` (raíz y `frontend/`) mientras siga activo: `camera=(self)` y dominios de Firebase en el CSP.
  - Gate: `aos verify` verde; test que demuestre que un token `dev:` es rechazado con `ENVIRONMENT=production`.
- [ ] Fase 2: Validación local de artefactos (sin tocar AWS)
  - [x] CDK en `infra/.venv` (uv) + `npx aws-cdk@2` (2.1148.0); `cdk synth` OK en modo normal y `eventMode=true` (WebACL presente).
  - [x] `docker build -f backend/Dockerfile.lambda backend` (933 MB) y emulador RIE: `/health` 200 con `ENVIRONMENT=production`; token `dev:` → 401; token JWT real descarga certificados de Google sin credenciales.
  - [ ] Migración con la Lambda de migraciones contra el Postgres de `docker/docker-compose.yml` (y `alembic check`).
  - [ ] `aos scan` (Checkov sobre `cdk.out/` y el Dockerfile; Semgrep sobre `backend/app/lambda_*.py`); justificar o corregir cada hallazgo.
  - Gate: synth + build + scan limpios o con excepciones documentadas en este plan.
- [ ] Fase 3: Bootstrap de la cuenta (manual, administrador)
  - [ ] Pedir aumento de cuota de concurrencia de Lambda si la cuenta nueva tiene < 1000 (cuentas nuevas pueden tener 10).
  - [ ] `cdk bootstrap aws://<cuenta>/us-east-1`.
  - [ ] `cdk deploy SbgUgGithubOidc -c sbg:githubRepo=Dass-19/builderCenterAWS`.
  - [ ] Crear el environment `aws-prod` en GitHub con aprobadores y cargar las variables listadas en `.github/workflows/deploy-aws.yml`.
  - Gate: un `workflow_dispatch` con `target=backend` llega a `cdk deploy` autenticado por OIDC.
- [ ] Fase 4: Primer despliegue (modo normal)
  - [ ] Ejecutar el workflow `Deploy AWS (manual)` con `target=all`, `event_mode=false`, `run_migrations=true`.
  - [ ] Confirmar suscripción SNS del email de alarmas.
  - [ ] `live-verify`: `/health` 200 vía CloudFront; `DirectApiEndpoint` responde 403; login con Google real; rutas SPA profundas y `/404`; cabeceras (`curl -I`) con `immutable` en `/assets/*`, `content-encoding: br`, CSP sin errores en consola; cámara del check-in funciona en móvil.
  - [ ] Crear rol `sbg_app` de mínimo privilegio en Postgres y moverle la app (migración o acción de la Lambda de migraciones).
  - Gate: evidencia de `live-verify` adjunta; `api-smoke-test` contra el contrato pasa.
- [ ] Fase 5: Preparación del evento (desde el 16 de enero)
  - [ ] `adversarial-review` (tier 4R: seguridad + datos) sobre `infra/` y `backend/app/lambda_*.py` con recibo.
  - [ ] Snapshot manual de Aurora; congelar despliegues 48 h antes del evento salvo hotfix.
  - [ ] Workflow con `event_mode=true`, `RESERVED_CONCURRENCY=50`; el día 23, `provisioned_concurrency=2`.
  - [ ] Prueba de carga moderada (100 usuarios simulados: check-in + guardado de entrega) y revisión de alarmas/WAF en conteo.
  - Gate: p95 de la API < 1 s con Aurora caliente; sin bloqueos WAF a usuarios legítimos.
- [ ] Fase 6: Cierre post-evento
  - [ ] Snapshot final y exportación de resultados.
  - [ ] Workflow con `event_mode=false`, `provisioned_concurrency=0` (Aurora vuelve a 0 ACU, se elimina WAF).
  - [ ] Revisar factura vs. estimado de ADR-009; limpiar imágenes viejas de ECR del bootstrap de CDK.
  - [ ] Decidir el retiro de Vercel; anotar lecciones en `.aos/knowledge/lessons/LEDGER.md` y gotchas nuevos.
  - Gate: costo del mes siguiente ≤ 15 USD.

## Registro de Preguntas y Decisiones (Discovery Trail)
- **Pregunta:** ¿Serverless o contenedores?
- **Opciones:** A (CloudFront + Lambda + Aurora Serverless v2) / B (ALB + Fargate + RDS).
- **Decisión:** A, aprobada por el usuario (ADR-009 `vigente`).
- **Fecha:** 2026-11-06

## Registro de Bloqueos
- ~~Fase 1 depende del fix de `FIREBASE_PROJECT_ID`~~ — corregido 2026-11-06 (19 tests pasando).
- ~~`cdk synth` no se ejecutó~~ — resuelto 2026-11-06.
- Las credenciales activas del AWS CLI local son de la cuenta `228615802320` con `UserId` = id de cuenta (usuario **root**). No usar root para `cdk bootstrap`/`deploy`: crear un usuario/rol administrador con MFA (IAM Identity Center) antes de la Fase 3.
