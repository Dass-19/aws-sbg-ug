# Security Standards — clubUG (AWS SBG UG)

> Referencias: [PRD 001](.aos/specs/001-hackathon-management-platform.prd.md) (§2.2, CA-1, CA-3, CA-10, CA-11), [TRD 001](.aos/specs/001-hackathon-management-platform.trd.md) (§5, §7.2, §7.4, §7.9, §7.13) y [ADR-009](.aos/decisions/ADR-009-aws-deployment-architecture.md).

## Autenticación y verificación de identidad
- `backend/app/core/auth.py` opera **fail-closed** con `ENVIRONMENT=production` por defecto y exige `FIREBASE_PROJECT_ID` explícito para validar audiencia (`aud`) y firma con `google.oauth2.id_token.verify_firebase_token`.
- Los tokens sintéticos `dev:<uid>:<email>:<name>:<role>` solo se aceptan cuando `ENVIRONMENT=development`; en producción siempre devuelven `401`.
- El correo electrónico debe estar verificado (`email_verified=True`): un usuario no verificado recibe `403` antes de crear fila en BD, y un intento de vinculación sobre un correo ya existente sin verificación devuelve `409`.
- Los logs de autenticación nunca imprimen mensajes crudos de excepción ni tokens; registran únicamente `type(exc).__name__`.

## Matriz RBAC (TRD §7.4)
- **Público / anónimo**: `GET /health`, `GET /`, `GET /api/v1/challenge` (enmascarado antes de `release_at` o con `is_active=false`).
- **Autenticado (`participant`, `judge`, `organizer`, `admin`)**: `/auth/sync`, `/auth/me`, `/teams`, `/teams/join`, `/teams/my`, `/submissions/my`.
- **Jurado (`judge`, `organizer`, `admin`)**: `GET /submissions/all`, `GET /evaluations/criteria`, `PUT /evaluations/submissions/{id}/scores`, `GET /evaluations/podium`, `GET /evaluations/stats`.
- **Organizador (`organizer`, `admin`)**: `POST /checkin/scan`, `GET /checkin/search`, `GET /evaluations/judges/status` (`Cache-Control: no-store`), vista previa completa de `GET /challenge` antes de `release_at` y modo Stage Podio.

## Privacidad y protección del contenido del reto
- **Privacidad de equipo (CA-11)**: `TeamMemberPublic` omite `email` y `qr_code_hash`; el hash QR solo se devuelve al propio usuario en `/auth/me` y `/auth/sync`, y al staff en `/checkin/search` / `/checkin/scan`.
- **Contenido del reto fuera de git (CA-3)**:
  - Prohibido incluir título, descripción o reglas reales del reto en código, migraciones, tests o `.aos/`.
  - Archivos locales secretos permitidos únicamente bajo `backend/content/*.local.*` (ignorados en `.gitignore` y `.dockerignore`).
  - En AWS, el secreto `sbg-ug/challenge-content` solo es legible por `migrate_fn` (`infra/stacks/platform_stack.py`), nunca por `api_fn`. `ChallengeContent` usa `hide_input_in_errors=True` y `cli.py` / `lambda_migrate.py` sanean errores a `loc`/`msg`.

## Contenedores, CI/CD e Infraestructura
- `docker/docker-compose.yml` publica los puertos locales solo en `127.0.0.1`.
- `.github/workflows/deploy-aws.yml` usa OIDC (`repo:Dass-19/clubUG:environment:aws-prod`), exige `backend-tests` y `frontend-build` en verde antes de `backend`/`frontend` y fija `aws-cdk@2.1148.0`.
- `infra/cdk.json` mantiene `sbg:extraCorsOrigins` vacío por defecto.
- Validación continua: `aos scan` (Semgrep + Checkov sin `--dry-run`) y revisión de secretos/permisos antes de cualquier despliegue.
