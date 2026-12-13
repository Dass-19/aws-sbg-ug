# infra/ — AWS CDK (Python)

![Arquitectura AWS](../docs/aws-architecture.drawio.png)

| Stack | Contenido | Quién lo despliega |
|---|---|---|
| `SbgUgGithubOidc` | Proveedor OIDC de GitHub + rol `sbg-ug-github-deploy` | Administrador, una vez |
| `SbgUgPlatform` | VPC + NAT instance, Aurora Serverless v2, Lambda API/migraciones, HTTP API, S3 + CloudFront (+ publicación de la SPA), WAF (modo evento), alarmas, presupuesto | Workflow `.github/workflows/deploy-aws.yml` (manual) o `cdk deploy` local |

## Requisitos
Python 3.12, Node 20, Docker (imagen de la Lambda), AWS CLI con credenciales de la cuenta.

```bash
cd infra
python -m venv .venv && . .venv/Scripts/activate   # Windows Git Bash
pip install -r requirements.txt
```

## Comandos
```bash
npx aws-cdk@2 bootstrap                                         # una sola vez por cuenta/región
npx aws-cdk@2 deploy SbgUgGithubOidc -c sbg:githubRepo=org/repo # una sola vez: crea proveedor OIDC + rol de despliegue
npx aws-cdk@2 diff  SbgUgPlatform                               # qué cambiaría (solo lectura; compila la SPA)
npx aws-cdk@2 deploy SbgUgPlatform                              # aplica: imagen Lambda → ECR, SPA → S3, invalida CloudFront

# Migraciones Alembic (la base está en subred aislada: se ejecutan dentro de la VPC)
aws lambda invoke --function-name sbg-ug-migrate \
  --cli-binary-format raw-in-base64-out --cli-read-timeout 310 \
  --payload '{"action":"upgrade","revision":"head"}' migrate-out.json

# Asignar rol a un usuario en producción (participant | judge | organizer | admin)
aws lambda invoke --function-name sbg-ug-migrate \
  --cli-binary-format raw-in-base64-out \
  --payload '{"action":"set_role","email":"usuario@ejemplo.com","role":"organizer"}' role-out.json

# Habilitar / deshabilitar acceso de un usuario
aws lambda invoke --function-name sbg-ug-migrate \
  --cli-binary-format raw-in-base64-out \
  --payload '{"action":"set_disabled","email":"usuario@ejemplo.com","disabled":true}' disabled-out.json

# Cargar contenido secreto del reto desde Secrets Manager (sbg-ug/challenge-content)
aws lambda invoke --function-name sbg-ug-migrate \
  --cli-binary-format raw-in-base64-out \
  --payload '{"action":"load_challenge","dry_run":false}' challenge-out.json
```

## Configuración
- **Contexto CDK** (`-c sbg:<clave>=<valor>`, valores por defecto en `cdk.json`): `resourcePrefix`, `oidcStackName`, `platformStackName`, `githubRepo`, `githubEnvironment`, `firebaseProjectId`, `domainName`, `certificateArn` (ACM en us-east-1), `hostedZoneId`, `hostedZoneName`, `extraCorsOrigins`, `alarmEmail`, `monthlyBudgetUsd`, `eventMode`, `reservedConcurrency`, `provisionedConcurrency`, `existingOidcProviderArn`.
- **Dominio propio**: usar **Route 53** (Public Hosted Zone con registros `A`/`AAAA` Alias apuntando a CloudFront) y delegar los 4 NS en el registrador. En GitHub → *Settings → Environments → `aws-prod`*, definir `DOMAIN_NAME`, `CERTIFICATE_ARN`, `HOSTED_ZONE_ID`, `HOSTED_ZONE_NAME` y `VITE_SITE_URL` (`delete_existing=True` adopta registros existentes sin conflicto).
- **Frontend & Firebase**: la config web pública de Firebase (`VITE_FIREBASE_*`) y `VITE_SITE_URL` se definen como variables del environment en GitHub Actions (ver plantilla en `frontend/.env.production.example`; `frontend/.env.production` está ignorado en git). `VITE_API_BASE_URL` no se define: la SPA usa rutas relativas. Agregar el dominio de producción en **Firebase Console → Authentication → Settings → Authorized domains**.
- **Solo portal estático (alternativa ligera)**: si únicamente deseas alojar `frontend/` sin el backend de hackathon, recomendamos **AWS Amplify Gen 3** conectado al directorio `frontend/`.

## Notas
- **GitHub OIDC `sub` inmutable**: GitHub emite `repo:<owner>@<owner_id>/<repo>@<repo_id>:environment:<env>`. `SbgUgGithubOidc` acepta ambos formatos (`repo:owner/repo:environment:env` y `repo:owner@*/repo@*:environment:env`) manteniendo `aud == sts.amazonaws.com`.
- **SQLAlchemy & `psycopg2-binary`**: `backend/requirements.txt` fija `sqlalchemy>=2.0.30,<2.1.0` para evitar que SQLAlchemy 2.1 intente importar `psycopg` (v3) en CI o Lambda.
- **NAT instance `t4g.micro`**: con `t4g.nano` (512 MB) `dnf` muere por OOM y el NAT queda sin configurar (las Lambdas agotan el timeout en el init). User data como `cloud-boothook`: se ejecuta en cada arranque.
- **SPA** (`BucketDeployment`): `assets/` immutable, `images/` 1 día, raíz 1 h, `index.html` no-cache y al final. `prune=false`. Sin `.gz`/`.br` (CloudFront comprime).
- Stack en `ROLLBACK_COMPLETE` tras un primer deploy fallido: borrarlo antes de reintentar.
