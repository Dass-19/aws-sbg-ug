# Backend Standards — clubUG (AWS SBG UG Hackathon API)

> Referencias: [TRD 001](.aos/specs/001-hackathon-management-platform.trd.md), [ADR-010](.aos/decisions/ADR-010-backend-hackathon-stack.md) y contrato [hackathon.openapi.yaml](.aos/contracts/http/hackathon.openapi.yaml).

## Stack y arquitectura
- **Framework**: FastAPI + Pydantic v2 bajo `backend/app/api/v1/` (enrutado en `router.py`) y adaptador `Mangum` en `backend/app/lambda_handler.py` para AWS Lambda.
- **Persistencia**: SQLAlchemy 2 + Alembic (`backend/alembic/versions/`) sobre PostgreSQL 16 (Aurora Serverless v2 en AWS; Docker Compose en local; SQLite en tests rápidos).
  - `backend/app/main.py` **no** ejecuta `Base.metadata.create_all`. Las migraciones corren vía `alembic upgrade head` (entrypoint en `backend/Dockerfile` / `docker-compose.yml` y Lambda `sbg-ug-migrate` en producción).
  - `backend/alembic/env.py` resuelve la URL en orden: override programático → `$DATABASE_URL` → `settings.DATABASE_URL`, y usa `fileConfig(..., disable_existing_loggers=False)`.
- **Identificadores y timestamps**: Claves primarias **UUIDv7** (`backend/app/core/uuid7.py`). Los esquemas Pydantic serializan fechas con `UtcDateTime` (`backend/app/schemas/_types.py`) para emitir siempre sufijo UTC (`Z`) tanto en SQLite como en PostgreSQL 16.

## Calendario, reloj e invariantes de evento
- Toda constante de calendario (`EVENT_TZ` UTC−05:00 fijo, `EVENT_SLUG`, `EVENT_RELEASE_AT`, `EVENT_DEADLINE_AT`, `PUBLIC_TITLE`, `PUBLIC_TEASER`, `DEFAULT_CRITERIA`) vive en `backend/app/core/event.py`.
- Usar siempre `event.utcnow()` (nunca `datetime.now(timezone.utc)` directo) para permitir congelar el reloj en tests.
- El auto-submit perezoso idempotente (`event.finalize_expired_drafts(db)`) promueve `draft` → `submitted` tras `deadline_at` sin cron externo.

## Autorización, privacidad y concurrencia
- Dependencias RBAC en `backend/app/core/auth.py`: `get_current_user`, `require_judge` (`judge`/`organizer`/`admin`) y `require_organizer` (`organizer`/`admin`).
- Privacidad de equipo: `TeamMemberPublic` (`backend/app/schemas/team.py`) nunca expone `email` ni `qr_code_hash` de compañeros.
- Concurrencia bajo PostgreSQL `READ COMMITTED`:
  - `POST /teams/join`: `SELECT ... FOR UPDATE` sobre `Team` (límite estricto de 5 integrantes) y manejo de `IntegrityError` → `409`.
  - `PUT /submissions/my` y `PUT /evaluations/submissions/{id}/scores`: `.with_for_update()` sobre `Submission`; en calificación por lotes, reintento único idempotente ante `IntegrityError` o `409 Conflict`.
  - `POST /checkin/scan`: `UPDATE ... WHERE checked_in IS FALSE RETURNING id` atómico para preservar el timestamp del primer check-in.

## Contratos y pruebas
- Cualquier cambio de ruta, método, rol o esquema se declara primero en `.aos/contracts/http/hackathon.openapi.yaml` y se valida con `backend/tests/test_contract_drift.py`.
- Fixtures en `backend/tests/conftest.py`: `db_engine` aislado por test (`PRAGMA foreign_keys=ON` en SQLite; soporte `TEST_DATABASE_URL` en PostgreSQL 16), `client` con `monkeypatch.setitem` sobre `app.dependency_overrides`, `frozen_now`, `event_challenge`, `seeded_criteria` y `auth_headers(role)`.
