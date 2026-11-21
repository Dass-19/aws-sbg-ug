---
id: ADR-010
title: "Stack backend del Hackathon: FastAPI + SQLAlchemy 2/Alembic + PostgreSQL 16 + Firebase Auth + UUIDv7"
status: accepted
date: 2026-11-20
tags: [architecture, backend, hackathon, security]
---

# ADR-010: Stack backend del Hackathon (FastAPI + SQLAlchemy 2/Alembic + PostgreSQL 16 + Firebase Auth + UUIDv7)

## Contexto
La plataforma del Hackathon 2027 del AWS Student Builder Group UG requiere una API REST con contrato formal OpenAPI 3.1, control de acceso por rol (RBAC), integridad transaccional bajo concurrencia (límite de 5 integrantes por equipo, check-in QR idempotente, calificación por lotes y auto-submit al cierre) y despliegue serverless en AWS Lambda + Aurora Serverless v2 PostgreSQL 16 (ver [ADR-009](ADR-009-aws-deployment-architecture.md) y [TRD 001](.aos/specs/001-hackathon-management-platform.trd.md) §1–§7).

## Decisión
Adoptar el siguiente stack para `backend/`:

1. **FastAPI + Pydantic v2 + Mangum** (TRD §2, §4):
   - Exposición de rutas bajo `/api/v1/` con paridad verificada automáticamente contra `.aos/contracts/http/hackathon.openapi.yaml` mediante `backend/tests/test_contract_drift.py`.
   - Adaptador `Mangum` en `backend/app/lambda_handler.py` para ejecución en AWS Lambda (Docker image `Dockerfile.lambda`) sin servidor dedicado.
   - Serialización uniforme de timestamps UTC mediante `UtcDateTime` (`backend/app/schemas/_types.py`) para consistencia entre SQLite (tests) y PostgreSQL 16.

2. **SQLAlchemy 2 + Alembic + PostgreSQL 16** (TRD §3, §7.1, §7.14):
   - Esquema gestionado exclusivamente por migraciones versionadas en `backend/alembic/versions/` (`0001` inicial y `0002` calendario UTC−05:00, rúbrica sembrada una sola vez y restricciones `CHECK`/`UNIQUE`).
   - `backend/app/main.py` no invoca `Base.metadata.create_all`; en desarrollo local Docker ejecuta `alembic upgrade head && exec uvicorn ...`, y en producción lo ejecuta la Lambda `sbg-ug-migrate` (`backend/app/lambda_migrate.py`).
   - Operaciones críticas bajo `READ COMMITTED` usan bloqueos de fila `SELECT ... FOR UPDATE` (`teams.py`, `submissions.py`, `evaluations.py`) o `UPDATE ... WHERE ... RETURNING` atómico (`checkin.py`).

3. **Firebase Authentication + Google Auth (`google.oauth2.id_token`)** (TRD §5, §7.4):
   - Verificación criptográfica de ID tokens en `backend/app/core/auth.py` con `ENVIRONMENT=production` por defecto y modo fail-closed cuando falta `FIREBASE_PROJECT_ID`.
   - Tokens `dev:` aceptados únicamente con `ENVIRONMENT=development`.
   - Correo no verificado rechazado con `403` antes de crear usuario o vincular cuentas existentes (`409` en intento de vinculación no verificada).
   - Matriz RBAC declarada con dependencias `get_current_user`, `require_judge` y `require_organizer` (`admin` hereda permisos de `organizer`).

4. **UUIDv7** (TRD §3):
   - Claves primarias ordenables temporalmente generadas en `backend/app/core/uuid7.py` para mejorar localidad de índices B-Tree en PostgreSQL 16 y evitar enumeración secuencial.

5. **Reloj e invariantes de evento centralizados** (TRD §7.1, §7.2, §7.3, §7.12):
   - Constantes del evento (`EVENT_TZ` UTC−05:00, `EVENT_RELEASE_AT`, `EVENT_DEADLINE_AT`, `PUBLIC_TITLE`, `PUBLIC_TEASER`), reloj inyectable `event.utcnow()` y auto-submit perezoso idempotente `event.finalize_expired_drafts()` centralizados en `backend/app/core/event.py`.

## Consecuencias
- **Positivas**: paridad verificable contrato↔código (`test_contract_drift.py`), pruebas rápidas en SQLite + pruebas de concurrencia y migraciones reales en PostgreSQL 16 (`TEST_DATABASE_URL`), despliegue serverless sin cron externo y protección contra filtración del reto.
- **Compromisos**: requiere mantener sincronizadas las migraciones Alembic para SQLite (`batch_alter_table`) y PostgreSQL 16, y respetar la resolución de URL en `backend/alembic/env.py` (override programático → `$DATABASE_URL` → `settings.DATABASE_URL`).
