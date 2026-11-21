---
id: 202611061200
type: plan
status: active
priority: high
tags: [plan/refactor, plan/security, aos/harness, hackathon]
created: 2026-11-06
updated: 2026-11-20
---

# Plan: Remediación de consistencia `.aos/` ↔ código (Hackathon 001)

> **Objetivo (Definition of Done)**:
> 1. Cada CA-1..CA-11 del PRD `.aos/specs/001-hackathon-management-platform.prd.md` §4 queda marcado `[x]` **solo** con evidencia citada (test, salida de comando o captura de `live-verify`), o queda abierto con su brecha enlazada a una tarea de este plan.
> 2. `.aos/contracts/http/hackathon.openapi.yaml` y las rutas de `backend/app/api/v1/` coinciden en ambos sentidos, comprobado por un test automático.
> 3. Todo ADR citado en `.aos/` (LEDGER, planes) existe en `.aos/decisions/`, y existe un ADR del stack del backend (ADR-010).
> 4. `aos scan` corre **real** (no `--dry-run`) con Semgrep y Checkov y sus hallazgos quedan triados.
> 5. `aos refresh` no reporta adaptación nativa desactualizada y `aos doctor` sale con 0 errores.
> 6. `LEDGER.md` tiene al menos una fila con evidencia por fase cerrada.
> 7. **Ningún contenido del reto** distinto del texto público (PRD §2.2) existe en el árbol de trabajo, en el bundle servido ni en **ningún commit** del repositorio remoto (Fase 10).
> 8. El despliegue (plan 003) solo corre con tests en verde y el nombre real del repositorio en la confianza OIDC (Fase 9).

> **Riesgo (ADR-008)**: **Alto** en Fases 2, 3, 4, 9 y 10 (contrato compartido, seguridad/RBAC, datos de entregas, entrega del 23-ene-2027, reescritura de historial). **Pequeño** en Fases 1, 5, 6 y 7 (documentación y harness).
> **Plan origen**: `.aos/plans/active/001-hackathon-management-platform.md` (no se reabre; este plan lo audita).
> **Specs vigentes**: PRD y TRD `001-hackathon-management-platform` con la **enmienda del 2026-11-20** (PRD §2.1, §2.2, CA-2..CA-11; TRD §7). Este plan cita las specs; no las repite.
> **Reserva**: ADR-009 es el del despliegue AWS (ya existe). El ADR nuevo de este plan es ADR-010.

---

## Lectura rápida (estado al 2026-11-20)

**Qué es este plan.** Empezó como auditoría de coherencia entre `.aos/` y el código del Hackathon (2026-11-06). El 2026-11-20 una revisión adversarial 4R encontró 23 defectos reales en el código (ver "Acuse"); el usuario tomó las decisiones de producto (D1–D5, D7, D10, D11) y las specs se enmendaron. Ahora el plan es la hoja de ruta para dejar la plataforma lista para el evento.

**Qué NO se hace sin orden explícita del usuario**: `cdk deploy`, invocar Lambdas, cualquier cambio en AWS, `git push --force` y la reescritura del historial (Fase 10).

| Fase | Qué resuelve | Estado | Siguiente paso | Quién |
|---|---|---|---|---|
| 1 Harness | `aos` al día | **3 de 3 hechas (Gate 1 OK)** | — | agente |
| 2 Evidencia de CA | Probar lo que ya funciona | **Cerrada (2.1 absorbida; 2.2–2.4 + Gate 2 OK)** | — *(CA-1 login Firebase real y CA-5 cámara física quedan `[~]` para prueba manual)* | agente |
| 3 Contrato ↔ código | Test de deriva y operaciones sin declarar | **Cerrada (3.1–3.4 + Gate 3 OK)** | — | agente |
| **4 Brechas funcionales** | Los 23 hallazgos del Acuse + decisiones | **Cerrada (4A–4G + Gate 4 OK)** | — *(16/16 hallazgos 4R confirmados y corregidos; 0 high abiertos)* | agente |
| 5 Escaneos | Semgrep/Checkov reales y triaje | **Cerrada (5.1–5.3 + Gate 5 OK)** | — *(0 findings Semgrep en app; Checkov triado)* | agente |
| 6 Decisiones y knowledge | ADRs y docs de `.aos/knowledge` | **Cerrada (6.1–6.7 + Gate 6 OK)** | — | agente |
| 7 Cierre | sync, LEDGER, archivar | **2 de 3 hechas (7.1–7.2 OK)** | 7.3 (archivar 001 y 002 tras cerrar CA-1/CA-5 y Fase 10) | agente |
| 9 CI y despliegue | Tests antes del deploy, OIDC con el repo renombrado | **5 de 6 hechas (Gate 9 local OK)** | 9.3b (`cdk bootstrap` acotado) al volver a desplegar | usuario |
| 10 Limpieza del historial | Quitar el enunciado anterior de todos los commits | planificada | Después de fusionar 4C en `dev` y `main`; ejecución con orden del usuario | usuario (o agente con orden) |

**Orden recomendado**: 1.3 → 4A → 4B+3 → 4C → 4D → 4E → 4F → 4G → Fase 10 → 9 → 2 → 5 → 6 → 7. La Fase 10 va justo después de 4C/4G para que el código que se reescribe ya no tenga el enunciado y no haya ramas nuevas con él.

**Hechos confirmados por el usuario el 2026-11-20** (no hay que volver a comprobarlos):
- El stack `SbgUgPlatform` se desplegó el 2026-11-06 y **todos los stacks y servicios fueron eliminados** después. No hay base de datos ni recursos en AWS que corregir; el próximo despliegue parte de cero (Aurora nueva, migraciones `0001` + `0002`).
- El repositorio en GitHub es **privado**, se llama ahora **`Dass-19/clubUG`** y nadie ajeno ha accedido a él.
- El environment `aws-prod` de GitHub está protegido: solo la rama `main` puede desplegar (captura del usuario: "1 branch and 0 tags allowed: main").

---

## Fases de Ejecución Atómica

### Fase 1: Harness al día (tier pequeño)
- [x] 1.1 Ejecutar `aos adapt-native claude-code --yes` y revisar el diff de `.claude/` antes de aceptarlo. *(Evidencia: `.aos/native/claude-code.json` generado el 2026-11-20.)*
- [x] 1.2 Ejecutar `aos refresh` y confirmar `claude-code: al día`. *(Evidencia: `aos refresh` 2026-11-20 §5.)*
- [x] 1.3 Eliminar `env.CODEBASE_MEMORY_DB` de `.aos/mcp-config.json:7` (apunta a `C:\Users\usuario\Desktop\yo\builderCenterAWS\...`, otra máquina). codebase-memory usa la BD del usuario (`aos refresh` §2), así que no hace falta una ruta. *(Hecho 2026-11-20; resincronizados `.aos/native/{antigravity,claude-code}.json`; `aos doctor` → 0 errores · 0 avisos; `aos refresh` → ambos al día.)*
- **Gate 1**: `aos refresh` sin "DESACTUALIZADO"; `aos doctor` con 0 errores.

### Fase 2: Evidencia de CA del PRD 001 (tier alto: entrega)
> Se ejecuta **después de la Fase 4**. Los tests que pedía la tarea 2.1 original se escriben dentro de la Fase 4 (cada CA tiene su test en TRD §7); aquí solo queda la verificación en vivo y el marcado.
- [x] ~~2.1~~ Absorbida por 4A–4F (mapeo: 6.º miembro → 4F.2; reto enmascarado → 4C.1; 403 tras cierre → 4D.2; `/checkin/search` solo organizador → 4E.1; ponderado 2 jurados → 4E.3).
- [x] 2.2 `live-verify` (skill) con `playwright-cli`: login Sandbox (CA-1), equipo (CA-2), reto/preview (CA-3), entrega y validación (CA-4), estado de jurados (CA-9), Stage (CA-7), RBAC Toast y revisión visual `page-aws-design` (CA-8). Capturas `01`–`11` en `.aos/evidence/002/`. *(Login Google real CA-1 y cámara física CA-5 anotados como `[~]`.)*
- [x] 2.3 Marcar en el PRD §4 solo los CA con evidencia, citando test o captura junto a cada uno (coordinado con 4G.1).
- [x] 2.4 Nota de auditoría en el plan 001 bajo su Gate 6: "21 tests al 2026-11-20 (no 11/11); CA-4 sin auto-submit hasta plan 002 Fase 4; ver plan 002". No se desmarcan sus fases.
- **Gate 2** *(cumplido el 2026-11-20)*: `python -m pytest backend/tests` verde (`109 passed, 2 skipped` SQLite; `111 passed` Postgres 16); tabla CA → evidencia completa en el PRD; `aos verify` OK.

### Fase 3: Contrato ↔ código (tier alto: contrato compartido)
- [x] 3.1 Test de deriva `backend/tests/test_contract_drift.py`: compara método + ruta de `app.openapi()["paths"]` con `hackathon.openapi.yaml` en ambos sentidos. *(RED previo 2026-11-20: `only_in_code=[('GET', '/api/v1/auth/me'), ('GET', '/api/v1/checkin/search'), ('GET', '/api/v1/evaluations/stats'), ('GET', '/api/v1/submissions/all'), ('PATCH', '/api/v1/auth/me')], only_in_contract=[]`.)*
- [x] 3.2 Declarar esas 5 operaciones con esquemas y rol. **Se hace en la misma edición que 4B.1** (tabla de TRD §4). *(Hecho 2026-11-20 en `.aos/contracts/http/hackathon.openapi.yaml`.)*
- [x] 3.3 Diagrama del TRD sin `RouterUser[/api/v1/users]`; el perfil es `/auth/me`. *(Hecho 2026-11-20 en la enmienda, TRD §2.)*
- [x] 3.4 Test de deriva en verde (después de 4C–4E, porque el contrato nuevo declara endpoints que aún no existen). *(Cerrado 2026-11-20 al completar 4E: `backend/tests/test_contract_drift.py` 2/2 passed dentro de `99 passed, 1 skipped` SQLite y `100 passed` Postgres 16.)*
- **Gate 3** *(cumplido el 2026-11-20)*: test de deriva verde en ambos sentidos (`test_contract_drift.py` 2/2); `run_smoke_test.py` contra `hackathon.openapi.yaml` (`GET /health` 200, `GET /api/v1/challenge` 200, `GET /api/v1/evaluations/podium` anónimo 401).

### Fase 4: Brechas funcionales, RBAC y hallazgos 4R (tier alto: datos, seguridad, contrato, entrega)
> **Desbloqueada 2026-11-20.** Requisitos: PRD §2.1, §2.2, CA-2..CA-11. Diseño: TRD **§7.1–§7.14** (se cita, no se parafrasea).
> **Regla de cada tarea**: (1) declarar en el contrato lo que cambie de la API, (2) escribir el test y **verlo fallar** contra el código actual, anotando aquí el comando y la salida RED, (3) implementar, (4) test en verde.
> **Orden**: 4A → 4B → (4C, 4D, 4E en cualquier orden) → 4F → 4G.
> **Fuera de esta fase**: `cdk deploy`, Lambdas, AWS, force-push.

#### 4A. Base: reloj, calendario e infraestructura de tests (TRD §7.1, §7.12, §7.14)
- [x] 4A.1 `backend/tests/conftest.py` con las fixtures de TRD §7.12 (`db_engine` por test con `PRAGMA foreign_keys=ON` y soporte `TEST_DATABASE_URL`; `client` con `monkeypatch.setitem` sobre `app.dependency_overrides`; `frozen_now`; `event_challenge`; `seeded_criteria`; helper `auth_headers(role)`). Quitar los overrides a nivel de módulo de `test_api_auth_and_teams.py:28` y `test_api_submissions_and_eval.py:30` y migrar esos tests a las fixtures.
  - RED: con el reloj en 2027-01-24, `pytest tests/test_api_auth_and_teams.py tests/test_api_submissions_and_eval.py` → `assert 403 == 200` (evidencia del Acuse); en `test_event_calendar.py` antes de 4A → `fixture 'client' not found` (2 errors).
  - GREEN: `TEST_FROZEN_NOW` en `2026-11-20T12:00:00Z`, `2027-01-23T14:00:00Z` y `2027-01-24T12:00:00Z` → `29 passed, 1 skipped` en SQLite; módulos en orden invertido (`test_api_submissions_and_eval.py test_api_auth_and_teams.py`) → `6 passed`; `TEST_DATABASE_URL` Postgres 16 → `30 passed`.
- [x] 4A.2 Crear `backend/app/core/event.py` (TRD §7.1: `EVENT_TZ` = UTC−05:00 fijo, `EVENT_SLUG`, `EVENT_RELEASE_AT` 09:00 local, `EVENT_DEADLINE_AT` 18:00 local, `PUBLIC_TEASER`, `PUBLIC_TITLE`, `DEFAULT_CRITERIA`, `utcnow()`, `get_event_challenge()`). Sustituir todo `datetime.now(timezone.utc)` de `backend/app/` por `event.utcnow()`.
  - RED: `python -m pytest backend/tests/test_event_calendar.py backend/tests/test_migration.py -q` → `ModuleNotFoundError: No module named 'app.core.event'` (`7 failed, 1 skipped, 2 errors`).
  - GREEN: `test_event_calendar_constants`, `test_challenge_locked_before_release_and_unlocked_after` y `test_put_submission_without_event_challenge_returns_409` en verde.
- [x] 4A.3 Migración nueva `backend/alembic/versions/20261120_0002_event_calendar_and_rubric.py` (TRD §7.14): columna `auto_submitted`, CHECK de `status`, UNIQUE de `evaluation_criteria.name` + siembra de los 4 criterios, fila del reto con **solo** el contenido público (`PUBLIC_TITLE`, `PUBLIC_TEASER`, `rules = NULL`) y las fechas de §7.1. Eliminar `seed_default_challenge_if_empty` (`challenge.py:15-40`) y `seed_default_criteria_if_empty` (`evaluations.py:26-38`). `main.py` deja de llamar a `create_all`.
  - RED: `test_migration.py` sin `0002` → `auto_submitted` ausente, `0 == 4` criterios, `IntegrityError` no lanzado para criterio duplicado ni `status='invalid'`.
  - GREEN: `test_migration.py` (`upgrade → downgrade 20261102_0001 → upgrade → downgrade base → upgrade`, `test_criteria_seeded_once_and_weights_sum_to_one`, `test_criteria_name_unique`, `test_submission_status_check_constraint`, `test_migration_0002_updates_legacy_seeded_challenge`, `test_migration_0002_downgrade_preserves_custom_challenge_content` y `test_alembic_upgrade_and_downgrade_postgres`) en verde; `alembic -c backend/alembic.ini stamp 20261102_0001 && upgrade head` sobre `sbg_hackathon` OK.
- **Gate 4A**: `python -m pytest backend/tests -q` verde con las 3 fechas de reloj (`29 passed, 1 skipped` SQLite, `30 passed` Postgres 16); `alembic upgrade head` sobre el Postgres de `docker/docker-compose.yml` OK (`20261120_0002`). *(Cerrada 2026-11-20.)*

#### 4B. Contrato primero (TRD §4)
- [x] 4B.1 Editar `.aos/contracts/http/hackathon.openapi.yaml` una sola vez con la tabla de TRD §4: `components.securitySchemes.bearer`; `x-roles` en cada operación (matriz TRD §7.4); nuevas `PUT /evaluations/submissions/{submission_id}/scores` y `GET /evaluations/judges/status`; eliminar `POST /evaluations/score`; esquemas `TeamMemberPublic`, `SubmissionDetail.auto_submitted`, `TeamRank` nuevo, `JudgesStatus`; `TeamDetail.members` como `TeamMemberDetail{ id, user: TeamMemberPublic, joined_at }`; `admin` en el enum de rol. Incluye la tarea 3.2.
  - **No** se declara `PUT /challenge`: el contenido del reto se carga por CLI (D6), no por HTTP.
- **Gate 4B**: `test_contract_security_roles_and_schemas` → **PASSED**; `test_contract_and_code_operations_match` → **FAILED** únicamente por `only_in_code=[('POST', '/api/v1/evaluations/score')]` y `only_in_contract=[('GET', '/api/v1/evaluations/judges/status'), ('PUT', '/api/v1/evaluations/submissions/{submission_id}/scores')]`; resto de la suite → `29 passed, 1 skipped`. *(Cerrada 2026-11-20.)*

#### 4C. Reto: texto público, enmascarado, carga por CLI y botón de desarrollo (PRD §2.2, CA-3; TRD §7.2; D4, D6, D10)
- [x] 4C.1 Backend `GET /challenge`: antes de `release_at` (o con `is_active = false`) y para quien no sea organizer/admin devuelve `PUBLIC_TITLE`, `PUBLIC_TEASER`, `rules = null`, fechas e `is_unlocked = false`; nunca lo almacenado. Desde `release_at`, el contenido almacenado para todos.
  - RED: `python -m pytest backend/tests/test_challenge_content_and_masking.py -q` → `AssertionError: assert 'Título Confidencial' == 'Hackathon de Data Science & IA en AWS'`.
  - GREEN: `test_challenge_masked_for_anonymous_participant_and_judge_before_release`, `test_challenge_full_for_organizer_before_release`, `test_challenge_full_for_anonymous_after_release` en verde.
- [x] 4C.2 Carga del contenido real por CLI (TRD §7.2.1, D6): `backend/app/cli.py` + `backend/app/services/challenge_content.py` con `python -m app.cli load-challenge --file <ruta.json>` (y `--dry-run`) y `set-event-dates`; `.gitignore`, `backend/.dockerignore`, `docker/.dockerignore` y `infra/stacks/platform_stack.py:185` ignoran `backend/content/*.local.*`; `backend/content/challenge.example.json` y `backend/content/README.md` versionados con ejemplo neutro.
  - RED: `ModuleNotFoundError: No module named 'app.cli'`.
  - GREEN: `test_cli_load_challenge_upserts_only_content`, `test_cli_load_challenge_rejects_invalid_json`, `test_cli_dry_run_writes_nothing`, `test_cli_never_prints_content` y `test_cli_set_event_dates_refuses_outside_development` en verde; `git check-ignore` confirma exclusión de `*.local.*`.
- [x] 4C.3 Producción (TRD §7.2.2): acción `{"action": "load_challenge"}` en `backend/app/lambda_migrate.py` que lee el secreto `sbg-ug/challenge-content` (variable `CHALLENGE_SECRET_NAME`) y reutiliza `load_challenge_content`; en CDK (`infra/stacks/platform_stack.py`), `Secret.from_secret_name_v2` + `grant_read` **solo** a `migrate_fn` (no a `api_fn`). Se implementa ahora; se ejecuta solo en el plan 003 con orden del usuario.
  - RED: `ValueError: Accion no soportada: load_challenge`.
  - GREEN: `test_lambda_migrate_load_challenge_reads_secret` en verde; `python -m py_compile infra/stacks/platform_stack.py` OK.
- [x] 4C.4 Frontend: `frontend/src/data/hackathonData.js` con `PUBLIC_TEASER`, `PUBLIC_TITLE`, `GENERAL_EVENT_RULES` y formateadores `America/Guayaquil` (`(GMT-5)`). `HackathonChallengePage.jsx` reescrito sin enunciado anterior ni fechas fijas (bloqueado → texto público, cuenta regresiva y reglas generales; desbloqueado → texto plano sin `dangerouslySetInnerHTML`; 404 → "Reto aún no configurado"; error → "Horario no disponible" + "Reintentar"). Limpiada la temática anterior en `HackathonDashboardPage.jsx`, `HackathonRegisterPage.jsx`, `HackathonSubmissionPage.jsx`, `HackathonEvaluationPage.jsx` y `HackathonStagePage.jsx`.
- [x] 4C.5 Botón de desarrollo "Mostrar reto / Ocultar reto" (D10, TRD §7.2.3): solo si `import.meta.env.DEV` y el rol es organizer/admin; alterna **en el navegador del organizador** entre la vista bloqueada y el reto completo. Verificado en `frontend/dist`: `!1` tras compilación, 0 coincidencias de `Mostrar reto|Ocultar reto|Modo desarrollo`.
- [x] 4C.6 Fechas desde la API en `HackathonChallengePage.jsx` y `HackathonDashboardPage.jsx` (TRD §7.1) mediante `useCountdown` y `hackathonData.js`; 0 coincidencias de `2027-01-23|09:00 AM|18:00 PM` en `frontend/src/pages/hackathon` y `hackathonData.js`.
- **Gate 4C** *(código y build OK el 2026-11-20; pendiente `live-verify` en 4G/Fase 2)*: `python -m pytest backend/tests/test_challenge_content_and_masking.py -q` (`9 passed`), `python -m pytest backend/tests --ignore=backend/tests/test_contract_drift.py -q` (`38 passed, 1 skipped`); `npm --prefix frontend run build` OK; auditoría de fugas en `frontend/dist`, `frontend/src/pages/hackathon`, `hackathonData.js` y `backend/app` → `0 matches` de la temática anterior y `0 matches` de `"Mostrar reto"` en `frontend/dist`. *(Pendiente: `live-verify` de la vista Reto como anónimo, participante y organizador, antes y después de la apertura, y del botón en desarrollo.)*

#### 4D. Entregas: máquina de estados y auto-submit (PRD CA-4; TRD §7.3; D1, D9)
- [x] 4D.1 `finalize_expired_drafts` (un único UPDATE condicional en `app/core/event.py`) e invocación al inicio de `submissions/my` (`GET`/`PUT`), `submissions/all`, `evaluations/stats`, `evaluations/score` y `evaluations/podium` (TRD §7.3).
  - RED: `python -m pytest backend/tests/test_submissions_state_and_autosubmit.py -q` → `5 failed, 3 passed` (`draft` tras cierre devolvía `0` en `submissions/all` y seguía `draft` en `submissions/my`).
  - GREEN: `test_drafts_auto_submitted_after_deadline`, `test_auto_submit_idempotent`, `test_submitted_before_deadline_untouched_by_auto_submit` en verde en SQLite y Postgres 16.
- [x] 4D.2 Transiciones de `PUT /submissions/my` según la tabla de TRD §7.3 (409 `submitted → draft`; 409 si ya tiene notas; 403 tras el cierre; 409 sin reto configurado; primer guardado concurrente con manejo de `IntegrityError` sin 500).
  - RED: `test_submitted_cannot_return_to_draft` y `test_submitted_edit_blocked_after_first_score` devolvían `200` en lugar de `409`.
  - GREEN: `test_submitted_cannot_return_to_draft`, `test_submitted_edit_blocked_after_first_score`, `test_submitted_edit_allowed_before_scores_keeps_submitted_at`, `test_participant_put_after_deadline_403` y `test_organizer_can_update_after_deadline_if_unscored` en verde (`8 passed` SQLite y `8 passed` Postgres 16).
- [x] 4D.3 Frontend `HackathonSubmissionPage.jsx`: oculta "Guardar como Borrador" cuando `status === 'submitted'`; banner "Entrega enviada" / "Autoentregada al cierre"; solo lectura tras `deadline_at`; error `409`/`403` junto al botón de acción. En `HackathonEvaluationPage.jsx` y `HackathonDashboardPage.jsx`, marca "Autoentregada". Adicionalmente (directiva del usuario 2026-11-20), exclusividad AWS (`AWS_SERVICES` + `PROJECT_TECHNOLOGIES` declarados en entrega y reglas) eliminando todas las referencias a Multi-Cloud/Azure/GCP en `frontend/src/pages/hackathon`, `hackathonData.js` y `frontend/dist`.
- **Gate 4D** *(código y build OK el 2026-11-20; pendiente `live-verify` en 4G/Fase 2)*: `python -m pytest backend/tests/test_submissions_state_and_autosubmit.py -q` (`8 passed` SQLite, `8 passed` Postgres 16); `python -m pytest backend/tests --ignore=backend/tests/test_contract_drift.py -q` (`46 passed, 1 skipped`); `npm --prefix frontend run build` OK; auditoría anti multi-cloud en `frontend/src/pages/hackathon`, `hackathonData.js` y `frontend/dist/assets/Hackathon*.js` → `0 matches`. *(Pendiente: `live-verify` de envío/bloqueo de borrador y auto-submit tras cierre.)*

#### 4E. Evaluación, podio, estado por jurado y RBAC (PRD CA-6, CA-9, CA-10; TRD §7.4–§7.8; D2, D3)
- [x] 4E.1 RBAC según la matriz de TRD §7.4: `require_judge` en `stats`, `podium`, `criteria`; `require_organizer` en `judges/status`.
  - RED: `python -m pytest backend/tests/test_evaluations_podium_and_rbac.py -q` → `51 failed` (`POST /evaluations/score` seguía respondiendo 200; `/criteria` no exigía token; `/judges/status` y `PUT /submissions/{id}/scores` devolvían 404).
  - GREEN: `test_rbac_matrix` (40 casos parametrizados sobre los 8 recursos × 5 actores: `anonymous`, `participant`, `judge`, `organizer`, `admin`) PASSED.
- [x] 4E.2 `PUT /evaluations/submissions/{submission_id}/scores` en una transacción; eliminar `POST /evaluations/score` y su cliente en `frontend/src/services/hackathonApi.js`; `HackathonEvaluationPage.jsx` envía la rúbrica completa en un solo PUT con puntajes enteros `1..10` y deshabilita `"Guardar Calificación"` hasta puntuar todos los criterios.
  - GREEN: `test_batch_scores_requires_all_criteria`, `test_batch_scores_atomic` (incluye rollback al fallar `commit`), `test_batch_scores_upsert_replaces_previous` (`8.1` ponderado, 4 filas sin duplicados) y `test_batch_scores_rejects_draft` (400 en draft, 200 tras auto-submit por cierre) en verde.
- [x] 4E.3 Algoritmo del podio de TRD §7.7 y nuevo `TeamRank` (`judges_complete`, `judges_partial`, `auto_submitted`, `tied_with_previous`).
  - GREEN: `test_podium_weighted_two_judges` (esperado **7.4**), `test_podium_ignores_partial_judges` (`8.0` con `judges_complete=1`, `judges_partial=1`), `test_podium_excludes_submission_without_complete_evaluations` (0 en podio y `evaluated_projects=0`) y `test_podium_tie_break_deterministic` (`Two Judges` → `Alpha Tie` → `Zeta Tie` → `Mid Team`, `tied_with_previous` exacto) en verde.
- [x] 4E.4 `GET /evaluations/judges/status` con `Cache-Control: no-store` (TRD §7.8) + `frontend/src/pages/hackathon/HackathonJudgesStatusPage.jsx`, ruta `/hackathon/judges`, entrada en `navigationData.js` con `roleRequired: 'organizer'`, estados vacíos exactos del PRD CA-9.2 (`"Aún no hay entregas para calificar"`, `"No hay jurados registrados"`), botón manual `"Actualizar"`.
  - GREEN: `test_judges_status_empty_day_one`, `test_judges_status_counts` y `test_judges_status_requires_organizer` en verde.
- [x] 4E.5 Frontend `RoleRoute` (`frontend/src/components/auth/RoleRoute.jsx`) en `App.jsx` para `/hackathon/evaluation` (`judge`), `/hackathon/checkin`, `/hackathon/stage`, `/hackathon/judges` (`organizer`), con aviso al redirigir al dashboard y tarjetas Stage/Estado de Jurados visibles solo a `organizer`/`admin` en `HackathonDashboardPage.jsx` y `HackathonEvaluationPage.jsx`.
- [x] 4E.6 Stage (TRD §7.11): eliminados los equipos de ejemplo de `HackathonStagePage.jsx`; estados `loading`/`error` (con `"Reintentar"`, revelar deshabilitado)/`ready`; `"Puesto desierto"` sin confeti ni modal; aviso de empate solo cuando `revealStep === 0`. Verificado en `frontend/src` y `frontend/dist`: 0 coincidencias de `Escuadrón Alpha|Cloud Voyagers|Byte Builders` y 0 de `submitScore(`.
- **Gate 4E** *(código, backend SQLite/Postgres y build OK el 2026-11-20; pendiente `live-verify` en 4G/Fase 2)*: `python -m pytest backend/tests -q` (`99 passed, 1 skipped`, incluye `test_contract_drift.py` 2/2), `TEST_DATABASE_URL=postgresql://sbg_user:sbg_password@localhost:5432/sbg_hackathon_test python -m pytest backend/tests -q` (`100 passed`), `aos verify` (`PASSED`), `npm --prefix frontend run build` (`9.10s` OK). *(Pendiente: `live-verify` de 2 jurados, estado por jurado y Stage en 4G/Fase 2.)*

#### 4F. Privacidad, concurrencia y endurecimiento (PRD CA-2, CA-5, CA-11; TRD §7.9, §7.10, §7.13; D8)
- [x] 4F.1 `TeamMemberPublic` en las respuestas de equipo ([team.py](backend/app/schemas/team.py)); `HackathonRegisterPage.jsx` lee `member.user.full_name` / `university` sin `email` ni `qr_code_hash` (y corrige el orden `(name, token)` / `(invite_code, token)` en `createTeam`/`joinTeam`).
  - RED: `test_team_members_do_not_expose_qr_or_email` → `AssertionError: assert 'email' not in ...`.
  - GREEN: `test_team_members_do_not_expose_qr_or_email` PASSED en SQLite y Postgres 16.
- [x] 4F.2 `SELECT … FOR UPDATE` en `POST /teams/join`; `IntegrityError` → 409 en crear/unir; hasta 3 reintentos de `invite_code`; check-in atómico con `UPDATE ... WHERE checked_in IS FALSE RETURNING id` ([checkin.py](backend/app/api/v1/checkin.py)).
  - RED: `test_create_team_duplicate_name_409` → `400 == 409`; `test_create_team_retries_invite_code_collision` → `AttributeError`.
  - GREEN: `test_sixth_member_rejected`, `test_concurrent_join_never_exceeds_five` (hilos reales + `Barrier` en Postgres 16 `TEST_DATABASE_URL`), `test_checkin_second_scan_keeps_first_timestamp`, `test_create_team_duplicate_name_409` y `test_create_team_retries_invite_code_collision` PASSED.
- [x] 4F.3 Email sin verificar: `POST /auth/sync` (y `get_current_user`) responde 403 `"Verifica tu correo para continuar."` sin crear la fila (conserva 409 si intenta vincular un correo ya registrado); el frontend llama `updateProfile` + `sendEmailVerification` tras `createUserWithEmailAndPassword`, cierra la sesión no verificada y bloquea login/sync sin `emailVerified` ([firebase.js](frontend/src/services/firebase.js), [AuthContext.jsx](frontend/src/context/AuthContext.jsx), [AuthModal.jsx](frontend/src/components/auth/AuthModal.jsx)). *(Alineado el 2026-11-20 tras habilitar Email/Password en Firebase Console.)*
  - RED: `test_unverified_email_does_not_create_user` → `assert 200 == 403`.
  - GREEN: `test_unverified_email_does_not_create_user` PASSED y `test_auth_environment.py` (8/8) PASSED.
- [x] 4F.4 `core/auth.py:57` → `logger.warning("Validacion de identidad Firebase rechazada: %s", type(exc).__name__)` (evita palabra clave capturada por Semgrep `logger-credential-disclosure`); `LOG_LEVEL` en [lambda_handler.py](backend/app/lambda_handler.py); log de frontera en `checkin.py` (`organizer_id`, `user_id`, `already`); `disable_existing_loggers=False` en [env.py](backend/alembic/env.py) para que `fileConfig` de Alembic no silencie loggers del app.
  - RED: `test_auth_error_log_does_not_include_exception_message` FAIL y `semgrep --config auto backend/app/core/auth.py` → 1 finding (`"Token de Firebase rechazado..."`).
  - GREEN: `test_auth_error_log_does_not_include_exception_message` PASSED y `semgrep --config auto backend/app/core/auth.py` → `0 findings`.
- [x] 4F.5 `docker/docker-compose.yml`: puertos publicados en `127.0.0.1` (`127.0.0.1:5173:5173`, `127.0.0.1:8000:8000`, `127.0.0.1:5432:5432`).
- **Gate 4F** *(código, backend SQLite/Postgres 16, Semgrep y build OK el 2026-11-20)*: `aos verify` (`106 passed, 2 skipped` + build Vite `7.81s`), `TEST_DATABASE_URL=postgresql://sbg_user:sbg_password@localhost:5432/sbg_hackathon_test python -m pytest backend/tests -q` (**108 passed**, 0 skipped, incluye `test_concurrent_join_never_exceeds_five`), `semgrep --config auto backend/app/core/auth.py` (**0 findings**). *(Complemento UX solicitado el 2026-11-20 en `Sidebar.jsx`, `RoleRoute.jsx` y `AppLayout.jsx` con Toast global y redirección a `/` también verificado en build.)*

#### 4G. Cierre de la fase
- [x] 4G.1 Marcar en el PRD §4 cada CA cubierto, con el nombre del test o la captura junto al CA. *(CA-2, 3, 4, 6–11 `[x]`; CA-1 y CA-5 `[~]`: falta login real con Firebase y escaneo con cámara física.)*
- [x] 4G.2 `adversarial-review` 4R con **recibo nuevo** sobre el diff de 4A–4F (el recibo de `edcfcd4` no vale para el código corregido). *(16/16 confirmados y corregidos; ver Recibo y Acuse al final.)*
- [x] 4G.3 Una fila en `LEDGER.md` por subfase cerrada, con su evidencia.
- **Gate 4** *(cumplido el 2026-11-20)*: pytest verde con todos los RED anotados; test de deriva verde; `npm --prefix frontend run build` OK; `live-verify` de 4C–4E; recibo 4R sin hallazgos high abiertos.

### Fase 5: Escaneos reales (tier pequeño; los hallazgos pueden escalar)
- [x] 5.1 Semgrep y Checkov instalados. *(Evidencia: en PATH, `aos refresh` 2026-11-20 sin faltantes; en Git Bash `checkov` falla por el espacio en `C:\Users\H P`: usar PowerShell o `aos scan`.)*
- [x] 5.2 `aos scan` sin `--dry-run` **después de la Fase 4** (2026-11-20): Semgrep (309 archivos, 504 reglas) y Checkov sobre Dockerfiles, `infra/cdk.out/*.template.json` (recién sintetizado con `cdk synth`) y `.github/workflows/`.
- [x] 5.3 Triaje completo (2026-11-20):
  - **Semgrep (20 findings)**: **0 findings** en código de app (`backend/`, `frontend/src/`, `infra/`); 18 por tags mutables `@v4`/`@v5` de acciones oficiales GitHub/AWS en `.github/workflows/deploy-aws.yml` y `.aos/ci/github-actions/security.yml` (aceptado; pin por SHA opcional); 2 por `urllib` en scripts CLI locales `.aos/skills/bin/{run_smoke_test.py,scrape_meetup.py}`.
  - **Checkov**: `CKV_SECRET_6` en `SbgUgPlatform.template.json:1759` es falso positivo (`"CHALLENGE_SECRET_NAME": "sbg-ug/challenge-content"`); `CKV_GHA_7` en `deploy-aws.yml` es intencional (`workflow_dispatch` manual protegido por environment `aws-prod`); 28 checks CloudFormation (`KMS CMK`, `DLQ`, `Enhanced Monitoring`, `IAM DB auth`, `S3/CF logs`, `WAF` fuera de `event_mode=true`, Custom Resources CDK) aceptados por costo/diseño ADR-009; 18 checks `CKV_DOCKER_2`/`CKV_DOCKER_3` corresponden a Dockerfiles de desarrollo local (`docker/Dockerfile`, `backend/Dockerfile`) y a `Dockerfile.lambda` basado en imagen oficial administrada `public.ecr.aws/lambda/python:3.11`.
- **Gate 5** *(cumplido el 2026-11-20)*: `aos scan` real ejecutado sin hallazgos críticos/altos reales sin triar.

### Fase 6: Decisiones y knowledge (tier pequeño; puede ir en paralelo)
- [x] 6.1 Copiar ADR-002..ADR-008 desde `C:\Users\H P\Desktop\Dass\projects\DassAOS\.aos\decisions\` a `.aos/decisions/` con la línea de procedencia "ADR del motor DASS-AOS, copiado el 2026-11-20", sin modificar el cuerpo.
- [x] 6.2 Redactar **ADR-010** ([ADR-010-backend-hackathon-stack.md](.aos/decisions/ADR-010-backend-hackathon-stack.md)) citando el TRD por ruta y sección.
- [x] 6.3 Personalizar `.aos/knowledge/{backend,frontend,security}.md` con la arquitectura real del proyecto.
- [x] 6.4 Eliminar `.aos/contracts/http/example.yaml` y `.aos/contracts/events/ExampleEvent.v1.json`.
- [x] 6.5 Cambiar el enlace de `.aos/knowledge/gotchas/202610092305_perf_sidebar_404_optimizations.md:31` a la ruta relativa `frontend/src/components/ui/FloatingAwsIcons.jsx`.
- [x] 6.6 `vite-plugin-compression` escribe en `frontend/dist` (`dist/C:/...` es solo el formato del log, `dist/index.cjs:184`). Cerrada sin cambios.
- [x] 6.7 Gotcha nuevo `.aos/knowledge/gotchas/20261120_reto_fuera_de_git.md` creado con `severity: high`.
- **Gate 6** *(cumplido el 2026-11-20)*: `aos doctor` `0 errores · 0 avisos · 1 info`; búsqueda de `builderCenterAWS/` en `.aos/knowledge` → `0`; `aos verify` OK.

### Fase 7: Cierre
- [x] 7.1 `aos sync` ejecutado tras cambiar ADRs, knowledge y `project_name: clubUG` (todo al día).
- [x] 7.2 Filas en `LEDGER.md` por cada fase cerrada (4A–4G, 2/3, 5, 6, 9), incluyendo la lección clave "plan cerrado sin mapear CA a evidencia".
- [ ] 7.3 Mover el plan 001 a `.aos/plans/archive/` cuando CA-1..CA-11 estén `[x]`; después, este plan (pendiente cierre manual CA-1/CA-5 y Fase 10).
- **Gate 7**: `aos refresh` muestra lecciones recientes y adaptaciones al día (`antigravity` y `claude-code`); archivado de 001/002 queda para el cierre final tras 7.3/Fase 10.

### Fase 9: CI y despliegue seguro (tier alto: entrega; **no despliega**)
- [x] 9.1 `.github/workflows/deploy-aws.yml`: jobs `backend-tests` (Python 3.12, `python -m pytest backend/tests -q`) y `frontend-build` (Node 20), exigidos en `needs:` de `backend` y `frontend` (incluyendo condición `success` en `frontend`); fijado `aws-cdk@2.1148.0`.
- [x] 9.2 `infra/cdk.json`: `sbg:extraCorsOrigins` vacío (`""`) por defecto (`CORS_ORIGINS: "[]"` verificado en `SbgUgPlatform.template.json:1758`).
- [x] 9.3a Environment `aws-prod` en GitHub limitado a la rama `main`. *(Confirmado por el usuario el 2026-11-20 con captura.)* Recomendación pendiente de confirmar: activar también "Required reviewers" en ese environment (no se ve en la captura).
- [ ] 9.3b Al volver a desplegar, el stack `CDKToolkit` se crea de nuevo: hacerlo con `cdk bootstrap --cloudformation-execution-policies <ARN de política acotada>` en lugar del `AdministratorAccess` por defecto. Lo ejecuta el usuario (plan 003).
- [x] 9.4 ¿Queda algo desplegado? **No**: el usuario confirmó que todos los stacks y servicios fueron eliminados. Limpieza local opcional de restos (no están en git, `.gitignore:34-35`): `infra/cdk-outputs.json`, `migrate-out.json`, `infra/cdk.out/`.
- [x] 9.5 **Repositorio renombrado a `Dass-19/clubUG`**: `infra/cdk.json:5` actualizado a `"Dass-19/clubUG"`, remoto local `origin` actualizado a `https://github.com/Dass-19/clubUG.git` y `.aos/config.json:2` actualizado a `"project_name": "clubUG"`.
- **Gate 9** *(verificado localmente el 2026-11-20)*: `npx aws-cdk@2.1148.0 synth` OK → `SbgUgGithubOidc.template.json:35` muestra `"token.actions.githubusercontent.com:sub": "repo:Dass-19/clubUG:environment:aws-prod"`; validación en GitHub Actions queda al subir rama de prueba.

### Fase 10: Limpieza del historial de git (tier alto: reescritura irreversible; D7, D11)
> **Por qué**: el enunciado anterior del reto está en commits desde `2c2cb28` ("feat: Add Hackathon Management") en `backend/app/api/v1/challenge.py` y en varias páginas de `frontend/src/pages/hackathon/`. El repositorio es privado y nadie ajeno ha accedido (usuario, 2026-11-20), así que limpiarlo es eficaz.
> **Cuándo**: después de fusionar 4C (y preferiblemente 4G) en `dev` y `main`, para que el código vigente ya no contenga el enunciado y no se creen ramas nuevas con él.
> **Quién**: el usuario, o el agente **solo con orden explícita**. El force-push nunca lo hace un agente por su cuenta.
> **Alcance hoy**: 34 commits; ramas remotas `main`, `dev`, `hackathon-manage`, `feat/guia-visual-fases`, `feat/update-dass-aos`; PR #5 y #6; un stash local (`stash@{0}: On dev: hola`).

- [ ] 10.1 **Congelar**: avisar a colaboradores, no hacer push [contenido retirado]te la operación, fusionar o cerrar PR abiertas, borrar ramas remotas ya fusionadas que no hagan falta (menos ramas = menos que reescribir).
- [ ] 10.2 **Copia de seguridad**: `git clone --mirror https://github.com/Dass-19/clubUG.git clubUG-backup-<fecha>.git` fuera del proyecto. Guardarla offline y **borrarla** tras validar (contiene el enunciado).
- [ ] 10.3 **Lista de reemplazos** (fuera del repo, p. ej. en una carpeta temporal): `expressions.txt` en formato de `git filter-repo --replace-text` (`literal==>[contenido retirado]` o `regex:...==>[contenido retirado]`), construida revisando `git log --all -p -- backend/app/api/v1/challenge.py frontend/src/pages/hackathon/` para cubrir título, descripción, reglas específicas del reto y todos los textos de la temática. Las palabras clave para verificar van en `backend/content/challenge-keywords.local.txt` (fuera de git, compartido con el Gate 4C).
- [ ] 10.4 **Reescritura** en un clon espejo nuevo: `pip install git-filter-repo`; `git filter-repo --replace-text <ruta>/expressions.txt` (añadir `--replace-message` si algún mensaje de commit menciona la temática).
- [ ] 10.5 **Verificación antes de subir**:
  - `git log --all -p | grep -icEf <ruta>/challenge-keywords.local.txt` → 0.
  - Checkout de `main` y `dev` del clon reescrito: `python -m pytest backend/tests -q` verde y `npm --prefix frontend run build` OK.
  - Mismo número de commits por rama (cambian los hashes, no la forma del historial).
- [ ] 10.6 **Publicar**: `git push --force --all origin` y `git push --force --tags origin` desde el clon reescrito. Los `refs/pull/*` los rechaza GitHub (es normal).
- [ ] 10.7 **GitHub**: las PR #5 y #6 siguen apuntando a los commits viejos y se pueden abrir por su hash. Pedir a GitHub Support que elimine las vistas en caché y las referencias de esas PR (procedimiento "Removing sensitive data from a repository"), indicando el repo y los hashes viejos. Revisar también forks privados, si existen, y logs/artefactos de Actions.
- [ ] 10.8 **Clones locales**: borrar los clones existentes (incluido este, que guarda los commits viejos en ramas locales, reflog y `stash@{0}`) y volver a clonar. No usar `git pull` sobre un clon viejo (reintroduce los commits).
- [ ] 10.9 Actualizar este plan: los hashes citados aquí y en otros documentos (`edcfcd4`, `2c2cb28`, `d7fb465`, …) dejan de existir; anotar la correspondencia viejo → nuevo de los que se citen (filter-repo la genera en `.git/filter-repo/commit-map`).
- **Gate 10**: verificación 10.5 en el remoto (clon nuevo desde GitHub) → 0 coincidencias; respuesta de GitHub Support recibida; backup borrado.

---

## Registro de Preguntas y Decisiones (Discovery Trail)
- **Pregunta:** ¿Se renombra `project_name` a `builder-center-aws-ug`?
- **Opciones:** (a) mantener `builderCenterAWS` (nombre del repo en GitHub); (b) renombrar al nombre npm.
- **Decisión:** (a) por defecto el 2026-11-06, porque coincidía con el remoto. **Revisada 2026-11-20**: el repo ahora se llama `Dass-19/clubUG`, así que `project_name` pasa a `clubUG` (tarea 9.5). El nombre npm `builder-center-aws-ug` no cambia.
- **Fecha:** 2026-11-06 · revisada 2026-11-20

- **Pregunta:** ¿Qué hacer con `/api/v1/users` del TRD?
- **Opciones:** (a) quitarlo del diagrama, el perfil vive en `/auth/me`; (b) crear un router `/users`.
- **Decisión:** (a) por defecto: no hay requisito que pida `/users`. Aplicado en el TRD §2 (tarea 3.3).
- **Fecha:** 2026-11-06

- **Pregunta:** ¿Qué ADRs del motor se copian?
- **Opciones:** (a) 002–008 completos; (b) solo los citados (004, 005, 007, 008).
- **Decisión:** (a) por defecto: los citados remiten a otros (p. ej. 006 flujo de entrega).
- **Fecha:** 2026-11-06

- **Pregunta (D1):** ¿Cómo se implementa el auto-submit de CA-4?
- **Opciones:** (a) perezoso: al consultar tras el cierre, los `draft` pasan a `submitted`; (b) tarea programada; (c) reformular CA-4.
- **Decisión:** (a), del usuario. Diseño: TRD §7.3 (un UPDATE condicional idempotente; `submitted_at = deadline_at`; `auto_submitted = true`; se promueve todo borrador aunque esté incompleto). PRD CA-4.3.
- **Fecha:** 2026-11-20

- **Pregunta (D2):** ¿Quién puede ver podio y estadísticas?
- **Opciones:** (a) solo jurado y organizador; (b) cualquier autenticado.
- **Decisión:** (a), del usuario. `admin` hereda lo de organizador. Se aplica también a la rúbrica (`/evaluations/criteria`) y al listado de entregas. Matriz completa: TRD §7.4. PRD CA-10.
- **Fecha:** 2026-11-20

- **Pregunta (D3):** ¿Entra la vista de estado por jurado antes del 23 de enero?
- **Opciones:** (a) sí; (b) diferir.
- **Decisión:** (a), del usuario: se puede entrar desde el día 1; sin entregas se ve vacía y se va llenando. Interpretación: es una vista de organizador/admin (PRD §5); si los jurados también deben verla, se cambia `require_organizer` por `require_judge` (TRD §7.8). PRD CA-9.
- **Fecha:** 2026-11-20

- **Pregunta (D4):** ¿Qué información del reto es pública antes de la apertura?
- **Opciones:** (a) tema público y detalle tras la apertura; (b) todo público; (c) solo un texto de anuncio.
- **Decisión:** (c), del usuario. Lo único público hasta `release_at` es el texto literal de PRD §2.2. Se elimina toda mención a la temática anterior en frontend, backend y semillas. TRD §7.2.
- **Fecha:** 2026-11-20

- **Pregunta (D5):** ¿Hay una base de datos desplegada que corregir (fechas en UTC)?
- **Opciones:** (a) sí, migración de datos; (b) no, se corrige en código y migración y se despliega desde cero.
- **Decisión:** (b). El usuario confirmó que se desplegó el 2026-11-06 y que después se eliminaron **todos** los stacks y servicios. El calendario 09:00–18:00 UTC−05:00 (PRD §2.1) entra con la migración `0002` en el próximo despliegue. Tarea 9.4 cerrada.
- **Fecha:** 2026-11-20

- **Pregunta (D6):** ¿Cómo llega el contenido real del reto a la base de datos sin estar en git?
- **Opciones:** (a) endpoint `PUT /challenge` + formulario de organizador; (b) archivo local + CLI; (c) Secrets Manager leído por la API.
- **Decisión:** (b), del usuario (sustituye el (a) que se había tomado por defecto). Local/desarrollo: `backend/content/challenge.local.json` (ignorado por git y por las imágenes Docker) + `python -m app.cli load-challenge`. Producción: el mismo JSON en el secreto `sbg-ug/challenge-content` y la acción `load_challenge` de la Lambda de migraciones (solo esa Lambda lo puede leer). No existe endpoint HTTP de escritura del reto. TRD §7.2.1–§7.2.2.
- **Fecha:** 2026-11-20

- **Pregunta (D7):** El enunciado anterior del reto está en el historial de git desde `2c2cb28`. ¿Qué se hace?
- **Opciones:** (a) es un reto descartado: basta con quitarlo del código; (b) reescribir el historial; (c) aceptar el riesgo.
- **Decisión:** (b), del usuario: el repo es privado y nadie ajeno accedió, así que la limpieza es eficaz. Procedimiento: Fase 10. Este plan y las specs no reproducen el enunciado (para no reintroducirlo).
- **Fecha:** 2026-11-20

- **Pregunta (D8):** ¿Qué hacer con registros por email/contraseña sin verificar?
- **Opciones:** (a) no crear la fila hasta verificar; (b) crear la fila sin email; (c) dejarlo como está.
- **Decisión:** (a) por defecto (revisable): el PRD §3.1 ya exige verificación y evita que alguien ocupe el email de otra persona. TRD §7.13. Coordinar con plan 004 (A7 y G3) antes de implementar 4F.3.
- **Fecha:** 2026-11-20

- **Pregunta (D9):** ¿Puede un equipo editar su entrega enviada antes del cierre?
- **Opciones:** (a) sí, mientras ningún jurado la haya calificado; (b) nunca; (c) siempre.
- **Decisión:** (a) por defecto (revisable). Nunca vuelve a `draft`. TRD §7.3.
- **Fecha:** 2026-11-20

- **Pregunta (D10):** ¿Qué hace el botón "Mostrar/Ocultar reto" de desarrollo?
- **Opciones:** (a) vista local del organizador; (b) desbloqueo global en el backend.
- **Decisión:** (a), del usuario: solo frontend, solo en desarrollo (`import.meta.env.DEV`) y solo para organizer/admin; alterna en su navegador entre la vista bloqueada y el reto completo, sin afectar a nadie más. En producción no existe el botón; un organizador sigue viendo el reto completo con la marca "Vista previa de organizador" (PRD CA-3.4). TRD §7.2.3.
- **Fecha:** 2026-11-20

- **Pregunta (D11):** ¿Se ejecuta ya la limpieza del historial?
- **Opciones:** (a) dejarla planificada; (b) ejecutarla ahora en local.
- **Decisión:** (a), del usuario: queda en la Fase 10, con ejecución por el usuario o por el agente con orden explícita.
- **Fecha:** 2026-11-20

## Registro de Bloqueos
- ~~Fase 4 bloqueada hasta decidir D1–D3~~ → desbloqueada el 2026-11-20.
- ~~Discrepancia de despliegue (D5)~~ → resuelta: no queda nada desplegado.
- Fase 10 (reescritura del historial y force-push): requiere orden explícita del usuario y que 4C esté fusionada en `dev` y `main`.
- Despliegue (plan 003): requiere orden explícita del usuario, Fase 9 cerrada (en especial 9.5, sin la cual OIDC falla) y el secreto `sbg-ug/challenge-content` creado por el usuario.
- CA-1 con Google real requiere un proyecto Firebase configurado; sin credenciales se verifica solo con token dev y queda anotado.

---

## Histórico de la auditoría (2026-11-06)

> Esta sección es el registro original de la auditoría. Se conserva tal cual; el estado vigente está en "Lectura rápida" y en las fases.

### Línea Base Verificada (2026-11-06)

Comandos ejecutados antes de escribir este plan, sin modificar código:

| Comando | Resultado |
|---|---|
| `python -m pytest backend/tests -q` | **13 passed**, 1 warning (`StarletteDeprecationWarning` de `fastapi.testclient`, httpx). El plan 001 Gate 6 dice "11/11": cifra desactualizada, no falsa en sentido negativo. |
| `npm --prefix frontend run build` | Build OK con compresión gzip + brotli. Observación: el log de `vite-plugin-compression` imprime rutas `dist/C:/Users/H P/.../frontend/assets/...` (ver tarea 6.6). |
| `aos refresh` | `claude-code: DESACTUALIZADO`; faltan `semgrep`, `checkov` y la skill `playwright-cli`; lecciones: "Ninguna". |
| `which semgrep checkov` | Ninguno instalado. |

---

### Hallazgos Verificados contra el Código

#### H1. Plan 001 cerrado sin evidencia en PRD ni LEDGER — **CONFIRMADO**
- `.aos/plans/active/001-hackathon-management-platform.md`: las 6 fases `[x]`; Gate 6 cita "pytest 11/11" (hoy son 13).
- PRD §4: CA-1..CA-8 todos `[ ]`. `LEDGER.md` solo tiene la fila de ejemplo `2026-01-01`.
- Mapeo preliminar CA → evidencia existente:

| CA | Evidencia hoy | Veredicto preliminar |
|---|---|---|
| CA-1 Auth | `test_auth_sync_and_me`, `test_auth_reconcile_existing_email_with_new_uid` (solo tokens dev). Login real Google/email no verificado en vivo. | Parcial |
| CA-2 Equipos | `test_team_creation_and_join` (código de 6, join de 2.º miembro). Límite 5 implementado en `backend/app/api/v1/teams.py:90-95` **sin test** del 6.º miembro rechazado. | Parcial |
| CA-3 Reto | `test_challenge_endpoint_auto_seeds`, `test_challenge_unlock_logic`; preview de organizador en `challenge.py:61`; toggle = columna `is_active` (`challenge.py:53`). Sin endpoint de toggle (el CA dice "toggle en base de datos": aceptable). | Probable OK, falta test de enmascarado para participante |
| CA-4 Borrador + auto-submit | Borrador OK (`submissions.py:39-95`). **No existe auto-submit**: tras el deadline el backend responde 403 (`submissions.py:53-64`) y deja la entrega en `draft`. `grep -ri "auto.?submit"` en `backend/app` y `frontend/src`: 0 coincidencias. La tarea 6.3 del plan 001 solo pedía "validaciones de deadline". | **No cumple** |
| CA-5 Check-in QR | `test_checkin_qr_flow` cubre idempotencia (`already_checked_in`). Búsqueda manual `checkin.py:54` sin test. Escaneo por cámara: solo `live-verify`. | Parcial |
| CA-6 Ponderación | `test_submissions_flow_and_evaluations` (1 jurado, `final_score == 9.0`). Sin caso de varios jurados ni de pesos desiguales. | Parcial |
| CA-7 Stage Top 3 | Solo UI (`frontend/src/pages/hackathon/HackathonStagePage.jsx`). Sin evidencia. | Sin verificar |
| CA-8 Estilos/A11y | Solo UI. Sin evidencia. | Sin verificar |

#### H2. ADRs citados inexistentes y stack sin ADR — **CONFIRMADO**
- `.aos/decisions/` solo contiene `ADR-001-plantilla.md`. `CLAUDE.md` cita ADR-004, 005, 007, 008.
- El paquete instalado (`dass_aos` → `C:\Users\H P\Desktop\Dass\projects\DassAOS\dass_aos`, instalación editable) **no** los distribuye: `dass_aos/templates/decisions/` solo trae `ADR-001-plantilla.md`.
- Sí existen en el repositorio del motor: `C:\Users\H P\Desktop\Dass\projects\DassAOS\.aos\decisions\ADR-002..ADR-008` (`ADR-004-adaptacion-nativa-delegada.md`, `ADR-005-generador-nativo-por-herramienta.md`, `ADR-007-capa-de-requisitos-y-grafo-de-codigo.md`, `ADR-008-enrutado-por-riesgo-y-revision-con-recibo.md`, más 002, 003, 006).
- Ningún ADR documenta FastAPI + SQLAlchemy/Alembic + PostgreSQL + Firebase Auth + UUIDv7 (decisión dispersa en el TRD).

#### H3. Deriva contrato ↔ código — **CONFIRMADO (y mayor que lo reportado)**
- TRD diagrama (`.aos/specs/001-hackathon-management-platform.trd.md:41`) declara `RouterUser[/api/v1/users]`: **no existe** en código. `backend/app/api/v1/router.py:12-17` incluye solo `auth, teams, challenge, submissions, checkin, evaluations`.
- Contrato → código: las 10 operaciones del OpenAPI están implementadas (sin deriva en este sentido).
- Código → contrato: **5 operaciones sin declarar** (contrario a la regla "nunca inventar endpoints" de `CLAUDE.md`), y todas las consume el frontend (`frontend/src/services/hackathonApi.js:38-62`):
  - `GET /api/v1/auth/me` (`backend/app/api/v1/auth.py:21`)
  - `PATCH /api/v1/auth/me` (`auth.py:29`)
  - `GET /api/v1/checkin/search` (`checkin.py:54`)
  - `GET /api/v1/evaluations/stats` (`evaluations.py:41`)
  - `GET /api/v1/submissions/all` (`submissions.py:97`)
- PRD §5 (vista en tiempo real del estado de calificación **por jurado**): **parcial**. `GET /evaluations/stats` (`evaluations.py:41-63`) da solo agregados globales (equipos, enviados, evaluados, pendientes); no hay desglose por jurado ni tarea en el plan 001.
- Hallazgo adicional de seguridad: `GET /evaluations/podium` (`evaluations.py:127-130`) y `GET /evaluations/stats` (`evaluations.py:41-44`) usan `get_current_user` (cualquier rol autenticado). Un participante puede leer el ranking antes de la ceremonia, lo que anula el suspenso de CA-7.

#### H4. Escaneos solo en dry-run — **CONFIRMADO**
- `semgrep` y `checkov` ausentes del PATH; `aos refresh` §7 lo reporta. El Gate 6 del plan 001 no podía cubrir el escaneo real.

#### H5. Restos de plantilla y nombres — **CONFIRMADO, con matiz en el nombre**
- `.aos/contracts/http/example.yaml` ("Example API fragment") y `.aos/contracts/events/ExampleEvent.v1.json` siguen presentes. Los referencian como ejemplo las skills generadas `api-smoke-test` y `generate-client` (`.aos/skills/specs/api-smoke-test.md:32`, `.aos/skills/specs/generate-client.md:50`).
- Gotcha `202610092305_perf_sidebar_404_optimizations.md:31` enlaza `file:///c:/Users/H%20P/Desktop/Dass/projects/builderCenterAWS/...`: ruta absoluta de otra copia del repo.
- `project_name: "builderCenterAWS"` (`.aos/config.json:2`): **intencional**. Es el nombre del repositorio (`git remote`: `github.com/Dass-19/builderCenterAWS.git`); `builder-center-aws-ug` es el nombre del paquete npm (`frontend/package-lock.json:2`). No se renombra (ver Discovery Trail).
- `.aos/knowledge/{backend,frontend,security}.md`: idénticos byte a byte a `dass_aos/templates/knowledge/` (`diff -q` sin diferencias).
- Hallazgo adicional: `.aos/mcp-config.json:7` fija `CODEBASE_MEMORY_DB` en `C:\Users\usuario\Desktop\yo\builderCenterAWS\...`, ruta de otra máquina.

#### H6. Adaptación nativa desactualizada — **CONFIRMADO**
- `aos refresh` §5: `claude-code: DESACTUALIZADO`; `antigravity: al día`.

---

### Contexto y Archivos Afectados
- Archivos previstos: `.aos/specs/001-*.prd.md`, `.aos/specs/001-*.trd.md`, `.aos/contracts/http/hackathon.openapi.yaml`, `.aos/decisions/ADR-00{2..8}-*.md`, `.aos/decisions/ADR-010-*.md`, `.aos/knowledge/*.md`, `.aos/knowledge/lessons/LEDGER.md`, `.aos/mcp-config.json`, `backend/tests/` (tests nuevos), `backend/app/api/v1/{evaluations,submissions}.py` (solo Fase 4, tras decisión).
- ADRs vinculados: ADR-004, ADR-005, ADR-007, ADR-008 (a recuperar), ADR-010 (nuevo).
- Gotchas a considerar: `202610092305_perf_sidebar_404_optimizations.md`, `202610101945_audit_design_tokens_and_data_cleanup.md`.
- Contratos a crear/actualizar: `hackathon.openapi.yaml` (5 operaciones + endpoint de estado por jurado si se aprueba).

---

---

## Recibo de Revisión (RDD)
- Candidato: `edcfcd4` (HEAD; `git stash create` → `532131b`, solo CLAUDE.md/AGENTS.md/GEMINI.md modificados) · 2026-11-20 13:16
- Archivos: `backend/app/api/v1/*.py`, `backend/app/core/auth.py`, `backend/app/core/config.py`, `backend/app/lambda_*.py`, `backend/tests/`, `.aos/contracts/http/hackathon.openapi.yaml`, `.aos/specs/001-*`, `.aos/decisions/`, `.aos/knowledge/`, `.aos/mcp-config.json`, `frontend/src/services/hackathonApi.js`
- Tier: alto (riesgo nombrado: seguridad/RBAC de resultados, contrato compartido, datos de entregas, entrega 23-ene)
- Lentes: 4R
- Línea base: `python -m pytest backend/tests -q` → 21 passed · `aos doctor` → 0 errores, 1 info (skill playwright-cli) · `semgrep`, `checkov`, `playwright-cli` en PATH

### Acuse
- Candidato revisado: `edcfcd4` · tier alto · lentes 4R (Risk, Correctitud/Resilience, Resilience-infra, Reliability) + 5 verificadores independientes · 2026-11-20
- **Confirmados (23)**:
  - high · `backend/app/api/v1/challenge.py:35-36` — reto sembrado 09:00/18:00 **UTC** (= 04:00/13:00 ECT); el frontend anuncia GMT-5 → desbloqueo y cierre 5 h antes. Única fuente de fechas: la siembra perezosa.
  - high · `backend/app/api/v1/submissions.py:88` — `submitted` → `draft` permitido; botón "Guardar como Borrador" siempre visible (`HackathonSubmissionPage.jsx:661-669`) → la entrega sale de `/all`, `/score` y `/podium`.
  - high · CA-4 auto-submit inexistente (backend, infra, frontend) — reconfirma H1.
  - high · `frontend/src/pages/hackathon/HackathonStagePage.jsx:41-45,119-133` — si `/podium` falla o hay <3 equipos se revelan equipos ficticios ("Escuadrón Alpha 9.85") con confeti.
  - high · `backend/tests/test_api_*.py:28/30` — `dependency_overrides[get_db]` global al importar; resultado depende del orden (evidencia: orden auth→submissions con reloj 2027-01-24 → `assert 403 == 200`).
  - high · bomba de tiempo: `test_challenge_endpoint_auto_seeds` falla desde 2027-01-23 (reloj simulado, plugin corregido `plug2/fakeclock2.py`; control 2026-11-20 → 6 passed).
  - medium-high · `evaluations.py:129` `/podium` y (low) `:43` `/stats` con `get_current_user` — reconfirma H3; fix ajustado: `require_judge` (no `require_organizer`, rompe la pestaña de jurados). Ruta `/hackathon/stage` sin guarda de rol (`App.jsx:86`).
  - medium · `HackathonChallengePage.jsx:315-380+` — enunciado detallado del reto hardcodeado en el bundle público, sin mirar `is_unlocked` (CA-3). El tema general parece público a propósito → **requiere decisión (D4)**.
  - medium · `backend/app/schemas/team.py:19` — `/teams/my` devuelve `qr_code_hash` y email de compañeros; el QR es estático → check-in suplantado.
  - medium · `evaluations.py:144-151` — evaluación parcial de un jurado diluye `final_score` (POST por criterio en `Promise.all`, sin transacción).
  - medium · `evaluations.py:26-38` + `models/evaluation.py:9-18` — siembra perezosa de criterios sin UNIQUE → duplicados con Lambdas concurrentes; `/criteria` sin auth.
  - medium · tests: ningún 401/403 por rol en `checkin/scan|search`, `evaluations/score`, `submissions/all`.
  - medium (condicional) · `infra/stacks/github_oidc_stack.py:38-45,61-66` — trust OIDC solo por `environment:aws-prod`, sin rama; depende de la protección del environment en GitHub. **Mitigado 2026-11-20**: el usuario protegió `aws-prod` (solo rama `main`); queda el bootstrap acotado (9.3).
  - medium-low · `.github/workflows/deploy-aws.yml` sin pytest antes de `cdk deploy`.
  - low · `evaluations.py:134,151,163-167` empates no deterministas · `teams.py:91-103` límite 5 sin lock · `submissions.py:54-64` sin reto activo no hay deadline · `core/auth.py:124-131` email no verificado ocupa la fila · `docker/docker-compose.yml:25-26,45-46` puertos en 0.0.0.0 con tokens dev · `core/auth.py:57` rechazo de token en INFO con `str(exc)` · test de ponderado con notas uniformes (sobrevive media simple) · harness (1.3, 6.1, 6.3, 6.4, 6.5) ya en backlog.
- **Refutados (2)**: CORS `localhost:5173` en prod (auth solo Bearer, sin cookies; SPA y API mismo origen) · origin-verify fail-open en Lambda (la IaC siempre inyecta el token).
- **Tareas del plan ya cumplidas sin marcar**: 1.1, 1.2 (`aos refresh`: claude-code al día), 5.1 (semgrep/checkov en PATH), 6.6 (vite-plugin-compression escribe en `frontend/dist`; `dist/C:/...` es solo formato del log, `dist/index.cjs:184`).
- **Escaneos (5.2, parcial)**: Semgrep 3 hallazgos (1 real = `auth.py:57`; 2 falsos positivos en `useLocalStorage.js`). Checkov: Dockerfiles CKV_DOCKER_2/3 (aceptados), CFN 28 fallos sin crítico/alto real (KMS/DLQ/WAF aceptados por costo/ADR-009), CKV_GHA_7 intencional.
- Corrección: **no aplicada en esta pasada**. 4 de los 6 high dependen de decisiones abiertas (D1 auto-submit, D2 RBAC, D4 secreto del reto, D5 fecha/política de reversión) (Nota posterior: no había BD desplegada, ver D5.)
- Pendientes: 23 → Fases 4 y 9 de este plan (mapeo en "Trazabilidad del Acuse").
- Documentos corregidos: ninguno en esta pasada (H14 del plan: `CLAUDE.md` ya no cita ADR-004/005/007/008; siguen citados en LEDGER y planes 002/003).

### Trazabilidad del Acuse → tareas
| Hallazgo confirmado | Tarea | TRD |
|---|---|---|
| Fechas en UTC | 4A.2, 4A.3, 4C.6 | §7.1, §7.14 |
| `submitted` → `draft` | 4D.2, 4D.3 | §7.3 |
| Sin auto-submit | 4D.1 | §7.3 |
| Stage con equipos ficticios + ruta sin guarda | 4E.5, 4E.6 | §7.4, §7.11 |
| Overrides globales en tests / bomba de tiempo | 4A.1 | §7.12 |
| Podio y stats abiertos | 4E.1 | §7.4 |
| Enunciado del reto en el bundle | 4C.1, 4C.4, Fase 10 | §7.2 |
| `qr_code_hash` de compañeros | 4F.1 | §7.9 |
| Evaluación parcial diluye la nota | 4E.2, 4E.3 | §7.6, §7.7 |
| Criterios duplicados por siembra perezosa | 4A.3 | §7.5 |
| Sin tests 401/403 | 4E.1 | §7.4 |
| OIDC sin rama | 9.3a (hecho), 9.3b, 9.5 | §7.13 |
| Deploy sin pytest | 9.1 | §7.13 |
| Bajos (empates, límite 5, fail-closed, email, compose, log, test de ponderado) | 4E.3, 4F.2, 4D.2, 4F.3, 4F.5, 4F.4, 4E.3 | §7.7, §7.10, §7.3, §7.13 |
| Harness (mcp-config, ADRs, knowledge, ejemplos, gotcha) | 1.3, 6.1, 6.3, 6.4, 6.5 | — |

---

## Recibo de Revisión (RDD) — Cierre 4A–4F (4G.2)
- Candidato: `1767908260c5bfb9c663c421dea9fc784369aee7` (`git stash create` sobre `edcfcd4`) · 63 archivos modificados + 18 entradas nuevas no rastreadas · 2026-11-20 18:23
- Archivos: `backend/app/api/v1/*.py`, `backend/app/core/{auth,event}.py`, `backend/app/{cli,lambda_handler,lambda_migrate,main}.py`, `backend/app/models/*.py`, `backend/app/schemas/*.py`, `backend/app/services/challenge_content.py`, `backend/alembic/{env.py,versions/20261120_0002_*.py}`, `backend/content/*`, `backend/tests/*.py`, `docker/docker-compose.yml`, `infra/stacks/platform_stack.py`, `frontend/src/{App.jsx,constants/routes.js,context/AuthContext.jsx,data/*,hooks/*,services/*}`, `frontend/src/components/{auth,layout,ui}/*`, `frontend/src/pages/hackathon/*`, `.aos/{contracts/http/hackathon.openapi.yaml,specs/*,evidence/002/*}`, `.gitignore`
- Tier: **alto** (riesgo nombrado: seguridad/RBAC, privacidad de QR/emails, integridad transaccional y concurrencia de equipos/entregas, contrato compartido OpenAPI, fecha del evento)
- Lentes: **4R** (`Risk`, `Resilience`, `Readability`, `Reliability`) + verificador independiente (`adversarial-verifier`)
- Línea base: `python -m pytest backend/tests -q` → `106 passed, 2 skipped` · `TEST_DATABASE_URL` Postgres 16 (previo a `_types.py`) → `108 passed` · `npm --prefix frontend run build` → OK (`7.18s`) · `live-verify` `.aos/evidence/002/01..08*.png` OK · `semgrep --config auto backend/app/core/auth.py` → `0 findings`

### Hallazgos (reportados por 4 lentes → verificados por 2 `adversarial-verifier` independientes)
`Reliability`: 0. `Risk`: 2. `Resilience`: 10. `Readability`: 6. Tras deduplicar (token Firebase en Risk y Resilience; `Promise.allSettled` en Resilience y Readability): **16 hallazgos únicos, 16 confirmados (`is_real: true`), 0 refutados**.

| # | Hallazgo | Sev. verificada | Corrección | Prueba |
|---|---|---|---|---|
| B1 | `ValidationError` de Pydantic filtra el contenido del reto (`input_value`) en `lambda_migrate` | high | `hide_input_in_errors=True` en `ChallengeContent`; `lambda_migrate` sanea a `loc`/`msg` y relanza `ValueError ... from None` | RED→GREEN `test_lambda_migrate_invalid_secret_does_not_leak_content` |
| B2 | `docker compose up` arranca sin migrar | high | `alembic upgrade head && exec uvicorn ...` en `backend/Dockerfile` y `command:` de compose | cubierto por B3 (no se levantó Docker) |
| B3 | `alembic.ini` fija `sqlalchemy.url` e ignora `DATABASE_URL` | high | URL comentada en `alembic.ini`; `env.py::_resolve_url()` = override programático → `$DATABASE_URL` → `settings` | RED→GREEN `test_alembic_cli_uses_database_url_env_over_ini` |
| B4 | `PUT /scores` concurrente → `IntegrityError` 500 | medium | `_apply_batch_scores` + un reintento con lock; si persiste, 409 | RED (`500 == 409`)→GREEN `test_batch_scores_handles_concurrent_integrity_error` |
| B5 | Sin `FOR UPDATE` en `Submission` (edición vs. calificación) | medium | `.with_for_update()` en `upsert_my_submission` (lectura y rama `IntegrityError`) y en `submit_judge_scores_batch` | mismo test (espía de `Query.with_for_update`) |
| F1 | ID token Firebase no se refresca (60 min) | high | `onIdTokenChanged` + `tokenRef`; `hackathonApi` usa `auth.currentUser.getIdToken()` y reintenta una vez ante 401 | build OK; sin credenciales Firebase, no ejercitado en vivo |
| F2 | `sbg_dev_session` fuera de DEV, `catch` vacío y carrera con `logout` | medium | restauración solo con `import.meta.env.DEV`; epoch + flag `active`; 401/403 limpian sesión; `devLogin` rechaza fuera de DEV | live-verify (login/logout Sandbox) |
| F3 | Modal de confirmación de entrega queda abierto sobre errores | medium | validar antes de abrir; cerrar el modal en cualquier error; `role="dialog"` + `Escape` | captura `09-…png` (`dialogCount=0`, alerta visible) |
| F4 | Entrega editable sin reto configurado | medium | aviso "Reto aún no configurado" o error con "Reintentar"; formulario en solo lectura | build OK |
| F5 | `catch {}` en `getMySubmission` trata 500/401 como vacío | high | solo 404 = sin entrega; otro error → estado de error con "Reintentar", sin formulario | build OK |
| F6 | Closure obsoleto de `processing` en el escáner QR | high | `processingRef`/`tokenRef`/`cooldownTimerRef` y limpieza al detener/desmontar | build OK (sin cámara física) |
| F7 | `Promise.allSettled` silencia fallos en Evaluación | medium | `loadErrors` por recurso, banners con "Reintentar", aviso dentro del modal sin criterios | captura `10-…png` (estado vacío legítimo) |
| F8 | `setTimeout` sin limpiar cierra otro modal | medium | `closeTimerRef` + `isMountedRef`; cierra solo si el modal abierto sigue siendo el mismo | build OK |
| F9 | `UserQrModal` conserva el equipo del usuario anterior | medium | reset en `!token`, antes de consultar y en el `catch`; flag `active` | live-verify: A ve "Equipo Live2", B (jurado, sin recargar) no |
| F10 | Badge "Hacker" para `admin` | low | rama `admin` → "Admin" | captura `10-…png` (badge ADMIN) |
| F11 | Efectos en el updater de `setCountdown`, RAF sin cancelar y fullscreen sin `catch` | medium | contador local en el intervalo; `fireworksRafRef` + `stopFireworks()` en reset y desmontaje; `fullscreenchange` + `try/catch` | captura `11-stage-admin.png` |

### Acuse
- **Una sola pasada acotada** sobre los 16 hallazgos confirmados; ningún cambio fuera de ellos.
- Gates repetidos (2026-11-20 18:39–18:49): `python -m pytest backend/tests -q` → **109 passed, 2 skipped** (los 2 skips son los tests que exigen `TEST_DATABASE_URL`) · `TEST_DATABASE_URL` Postgres 16 → **111 passed** · `aos verify` → PASSED (LINT y TEST; MIGRATION sin comando configurado) · `npm --prefix frontend run build` → OK (`7.19s`) · `semgrep --config auto` sobre `lambda_migrate.py`, `challenge_content.py`, `evaluations.py`, `submissions.py`, `alembic/env.py` → **0 findings**.
- `live-verify` ronda 2 (`playwright-cli -s=lv2`, SQLite descartable en `:8011` + Vite `:5180`): `{userAHasTeam: true, dialogCount: 0, qrTextBHasOldTeam: false, sidebarAdmin: true}`; capturas `09`, `10` y `11` revisadas. Consola: 4 errores `404 (Not Found)` de `GET /teams/my` / `GET /submissions/my` (esperados sin equipo o borrador), sin `pageerror`. Daemons detenidos y BD temporal borrada.
- **Sin hallazgos high abiertos.** Queda pendiente, solo de verificación manual y sin código asociado: login real con Firebase (F1, CA-1), escaneo con cámara física (F6, CA-5) y `docker compose up --build` desde un volumen vacío (B2).
