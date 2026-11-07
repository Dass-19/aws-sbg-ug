# infra/ — AWS CDK (Python)

![Arquitectura AWS](../docs/architecture.drawio.png)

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
npx aws-cdk@2 diff  SbgUgPlatform     # qué cambiaría (solo lectura; compila la SPA)
npx aws-cdk@2 deploy SbgUgPlatform    # aplica: imagen Lambda → ECR, SPA → S3, invalida CloudFront

# Migraciones (la base está en subred aislada: se ejecutan dentro de la VPC)
aws lambda invoke --function-name sbg-ug-migrate \
  --cli-binary-format raw-in-base64-out --cli-read-timeout 310 \
  --payload '{"action":"upgrade","revision":"head"}' migrate-out.json
```

## Configuración
- **Contexto CDK** (`-c sbg:<clave>=<valor>`, valores por defecto en `cdk.json`): `githubRepo`, `githubEnvironment`, `firebaseProjectId`, `domainName`, `certificateArn` (ACM en us-east-1), `hostedZoneId`, `hostedZoneName`, `extraCorsOrigins`, `alarmEmail`, `monthlyBudgetUsd`, `eventMode`, `reservedConcurrency`, `provisionedConcurrency`, `existingOidcProviderArn`.
- **Frontend**: la config web pública de Firebase está en `frontend/.env.production` (no es secreta). `VITE_API_BASE_URL` no se define: la SPA usa rutas relativas.

## Notas
- **NAT instance `t4g.micro`**: con `t4g.nano` (512 MB) `dnf` muere por OOM y el NAT queda sin configurar (las Lambdas agotan el timeout en el init). User data como `cloud-boothook`: se ejecuta en cada arranque.
- **SPA** (`BucketDeployment`): `assets/` immutable, `images/` 1 día, raíz 1 h, `index.html` no-cache y al final. `prune=false`. Sin `.gz`/`.br` (CloudFront comprime).
- Stack en `ROLLBACK_COMPLETE` tras un primer deploy fallido: borrarlo antes de reintentar.
