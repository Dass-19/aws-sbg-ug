---
id: 202611061200
type: plan
status: active
priority: high
tags: [plan/refactor, plan/security, aos/harness, hackathon]
created: 2026-11-06
---

# Plan: Remediación de consistencia `.aos/` ↔ código (Hackathon 001)

> **Objetivo (Definition of Done)**:
> 1. Cada CA-1..CA-8 del PRD `.aos/specs/001-hackathon-management-platform.prd.md` §4 queda marcado `[x]` **solo** con evidencia citada (test, salida de comando o captura de `live-verify`), o queda abierto con su brecha enlazada a una tarea de este plan.
> 2. `.aos/contracts/http/hackathon.openapi.yaml` y las rutas de `backend/app/api/v1/` coinciden en ambos sentidos, comprobado por un test automático.
> 3. Todo ADR citado en `CLAUDE.md` (004, 005, 007, 008) existe en `.aos/decisions/`, y existe un ADR del stack del backend.
> 4. `aos scan` corre **real** (no `--dry-run`) con Semgrep y Checkov y sus hallazgos quedan triados.
> 5. `aos refresh` no reporta adaptación nativa desactualizada y `aos doctor` sale con 0 errores.
> 6. `LEDGER.md` tiene al menos una fila con evidencia por fase cerrada.

> **Riesgo esperado (ADR-008)**: **Alto** en Fases 2–4 (contrato compartido, seguridad/RBAC, datos de entregas y fecha de entrega fija: 23 de enero). **Pequeño** en Fases 1, 5 y 6 (documentación y harness).
> **Plan origen**: `.aos/plans/active/001-hackathon-management-platform.md` (no se reabre; este plan lo audita).
> **Reserva**: el número **ADR-009** está reservado por otro agente (despliegue AWS). Este plan no lo usa.

---

## Línea Base Verificada (2026-11-06)

Comandos ejecutados antes de escribir este plan, sin modificar código:

| Comando | Resultado |
|---|---|
| `python -m pytest backend/tests -q` | **13 passed**, 1 warning (`StarletteDeprecationWarning` de `fastapi.testclient`, httpx). El plan 001 Gate 6 dice "11/11": cifra desactualizada, no falsa en sentido negativo. |
| `npm --prefix frontend run build` | Build OK con compresión gzip + brotli. Observación: el log de `vite-plugin-compression` imprime rutas `dist/C:/Users/H P/.../frontend/assets/...` (ver tarea 6.6). |
| `aos refresh` | `claude-code: DESACTUALIZADO`; faltan `semgrep`, `checkov` y la skill `playwright-cli`; lecciones: "Ninguna". |
| `which semgrep checkov` | Ninguno instalado. |

---

## Hallazgos Verificados contra el Código

### H1. Plan 001 cerrado sin evidencia en PRD ni LEDGER — **CONFIRMADO**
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

### H2. ADRs citados inexistentes y stack sin ADR — **CONFIRMADO**
- `.aos/decisions/` solo contiene `ADR-001-plantilla.md`. `CLAUDE.md` cita ADR-004, 005, 007, 008.
- El paquete instalado (`dass_aos` → `C:\Users\H P\Desktop\Dass\projects\DassAOS\dass_aos`, instalación editable) **no** los distribuye: `dass_aos/templates/decisions/` solo trae `ADR-001-plantilla.md`.
- Sí existen en el repositorio del motor: `C:\Users\H P\Desktop\Dass\projects\DassAOS\.aos\decisions\ADR-002..ADR-008` (`ADR-004-adaptacion-nativa-delegada.md`, `ADR-005-generador-nativo-por-herramienta.md`, `ADR-007-capa-de-requisitos-y-grafo-de-codigo.md`, `ADR-008-enrutado-por-riesgo-y-revision-con-recibo.md`, más 002, 003, 006).
- Ningún ADR documenta FastAPI + SQLAlchemy/Alembic + PostgreSQL + Firebase Auth + UUIDv7 (decisión dispersa en el TRD).

### H3. Deriva contrato ↔ código — **CONFIRMADO (y mayor que lo reportado)**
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

### H4. Escaneos solo en dry-run — **CONFIRMADO**
- `semgrep` y `checkov` ausentes del PATH; `aos refresh` §7 lo reporta. El Gate 6 del plan 001 no podía cubrir el escaneo real.

### H5. Restos de plantilla y nombres — **CONFIRMADO, con matiz en el nombre**
- `.aos/contracts/http/example.yaml` ("Example API fragment") y `.aos/contracts/events/ExampleEvent.v1.json` siguen presentes. Los referencian como ejemplo las skills generadas `api-smoke-test` y `generate-client` (`.aos/skills/specs/api-smoke-test.md:32`, `.aos/skills/specs/generate-client.md:50`).
- Gotcha `202610092305_perf_sidebar_404_optimizations.md:31` enlaza `file:///c:/Users/H%20P/Desktop/Dass/projects/builderCenterAWS/...`: ruta absoluta de otra copia del repo.
- `project_name: "builderCenterAWS"` (`.aos/config.json:2`): **intencional**. Es el nombre del repositorio (`git remote`: `github.com/Dass-19/builderCenterAWS.git`); `builder-center-aws-ug` es el nombre del paquete npm (`frontend/package-lock.json:2`). No se renombra (ver Discovery Trail).
- `.aos/knowledge/{backend,frontend,security}.md`: idénticos byte a byte a `dass_aos/templates/knowledge/` (`diff -q` sin diferencias).
- Hallazgo adicional: `.aos/mcp-config.json:7` fija `CODEBASE_MEMORY_DB` en `C:\Users\usuario\Desktop\yo\builderCenterAWS\...`, ruta de otra máquina.

### H6. Adaptación nativa desactualizada — **CONFIRMADO**
- `aos refresh` §5: `claude-code: DESACTUALIZADO`; `antigravity: al día`.

---

## Contexto y Archivos Afectados
- Archivos previstos: `.aos/specs/001-*.prd.md`, `.aos/specs/001-*.trd.md`, `.aos/contracts/http/hackathon.openapi.yaml`, `.aos/decisions/ADR-00{2..8}-*.md`, `.aos/decisions/ADR-010-*.md`, `.aos/knowledge/*.md`, `.aos/knowledge/lessons/LEDGER.md`, `.aos/mcp-config.json`, `backend/tests/` (tests nuevos), `backend/app/api/v1/{evaluations,submissions}.py` (solo Fase 4, tras decisión).
- ADRs vinculados: ADR-004, ADR-005, ADR-007, ADR-008 (a recuperar), ADR-010 (nuevo).
- Gotchas a considerar: `202610092305_perf_sidebar_404_optimizations.md`, `202610101945_audit_design_tokens_and_data_cleanup.md`.
- Contratos a crear/actualizar: `hackathon.openapi.yaml` (5 operaciones + endpoint de estado por jurado si se aprueba).

---

## Fases de Ejecución Atómica

### Fase 1: Harness al día (tier pequeño)
- [ ] 1.1 Ejecutar `aos adapt-native claude-code --yes` y revisar el diff de `.claude/` antes de aceptarlo.
- [ ] 1.2 Ejecutar `aos refresh` y confirmar `claude-code: al día`.
- [ ] 1.3 Corregir `.aos/mcp-config.json:7` (`CODEBASE_MEMORY_DB`) a una ruta de esta máquina o eliminar la variable si codebase-memory usa su BD de usuario (según `aos refresh` §2).
- **Gate 1**: `aos refresh` sin "DESACTUALIZADO"; `aos doctor` con 0 errores.

### Fase 2: Verificación de CA del PRD 001 (tier alto: entrega)
- [ ] 2.1 Añadir tests de lo implementado y sin cubrir (deben pasar; si fallan, es defecto y va a Fase 4): 6.º miembro rechazado (CA-2); reto enmascarado para participante y visible para organizador (CA-3); 403 al editar tras deadline (CA-4, comportamiento actual); `GET /checkin/search` solo organizador (CA-5); ponderado con 2 jurados y pesos desiguales (CA-6).
- [ ] 2.2 Instalar `playwright-cli` (`playwright-cli install --skills -g`) y hacer `live-verify` con backend + Postgres de `docker/docker-compose.yml`: login (CA-1, con token dev y, si hay credenciales, Google real), registro/equipo, QR + escaneo manual (CA-5), Stage Mode 3º→2º→1º con confeti (CA-7), revisión visual `page-aws-design` (CA-8). Guardar capturas como evidencia.
- [ ] 2.3 Marcar en el PRD §4 solo los CA con evidencia, citando test o captura junto a cada uno. CA-4 queda `[ ]` hasta Fase 4.
- [ ] 2.4 Anotar en el plan 001, bajo Gate 6, una nota de auditoría: "13 tests (no 11); CA-4 sin auto-submit; ver plan 002". No se desmarcan sus fases.
- **Gate 2**: `python -m pytest backend/tests` en verde; tabla CA → evidencia completa en este plan; `aos verify` OK.

### Fase 3: Contrato ↔ código (tier alto: contrato compartido)
- [ ] 3.1 Test RED de deriva: comparar `app.openapi()["paths"]` (método + ruta) con `hackathon.openapi.yaml`; verlo fallar con las 5 operaciones no declaradas.
- [ ] 3.2 Declarar en `hackathon.openapi.yaml` `GET/PATCH /auth/me`, `GET /checkin/search`, `GET /evaluations/stats`, `GET /submissions/all`, con esquemas de request/response y rol requerido.
- [ ] 3.3 Corregir el diagrama del TRD (`trd.md:41`): quitar `RouterUser[/api/v1/users]` y reflejar `/auth/me` como endpoint de perfil (decisión por defecto; ver Discovery Trail).
- [ ] 3.4 Test de deriva en verde.
- **Gate 3**: test de deriva verde en ambos sentidos; `skill api-smoke-test` contra `hackathon.openapi.yaml` (no contra `example.yaml`).

### Fase 4: Brechas funcionales y RBAC (tier alto: datos, seguridad; requiere decisiones)
> No empieza sin las decisiones D1–D3 del Discovery Trail. Si el alcance crece, se abre un plan 003 propio y esta fase lo enlaza.
- [ ] 4.1 **RBAC de resultados**: test RED (participante recibe 403 en `/evaluations/podium` y `/evaluations/stats`); restringir a `judge`/`organizer`; actualizar contrato.
- [ ] 4.2 **Auto-submit (CA-4)**: test RED (entrega en `draft` pasada la hora límite queda `submitted` con `submitted_at = deadline_at`); implementar según D1; comprobar que una entrega ya `submitted` no cambia.
- [ ] 4.3 **Estado por jurado (PRD §5)**: declarar primero el endpoint en el contrato (propuesta: `GET /api/v1/evaluations/judges/status`, solo organizador: por jurado, equipos calificados y pendientes); test RED; implementar; vista mínima para organizador.
- [ ] 4.4 Marcar CA-4 en el PRD con su evidencia.
- [ ] 4.5 `adversarial-review` profundidad **4R** con recibo sobre el diff de esta fase.
- **Gate 4**: pytest verde con los tests RED vistos fallar antes; test de deriva verde; `live-verify` de entrega tras deadline y de la vista de organizador; recibo 4R.

### Fase 5: Escaneos reales (tier pequeño; los hallazgos pueden escalar)
- [ ] 5.1 `pip install dass-aos[scan]` (o `pip install semgrep checkov`).
- [ ] 5.2 `aos scan` sin `--dry-run`: Semgrep sobre `backend/` y `frontend/src/`, Checkov sobre `docker/`, `backend/Dockerfile` y `.aos/ci/`.
- [ ] 5.3 Triar cada hallazgo (corregir, mitigar con justificación o falso positivo) y registrar el resumen en este plan; los críticos/altos abren tarea antes del Gate.
- **Gate 5**: `aos scan` real sin hallazgos críticos/altos sin triar.

### Fase 6: Decisiones y knowledge (tier pequeño)
- [ ] 6.1 Recuperar ADR-002..ADR-008 desde `DassAOS/.aos/decisions/` a `.aos/decisions/`, con una línea de procedencia ("ADR del motor DASS-AOS, copiado el <fecha>"), sin modificar el cuerpo.
- [ ] 6.2 Redactar **ADR-010** "Stack backend del Hackathon: FastAPI + SQLAlchemy 2/Alembic + PostgreSQL 16 + Firebase Auth + UUIDv7", citando TRD por ruta y sección (contexto, alternativas, consecuencias). No usar ADR-009.
- [ ] 6.3 Personalizar `.aos/knowledge/backend.md` (FastAPI, dependencias `require_judge`/`require_organizer`, Alembic, UUIDv7, tests con TestClient), `frontend.md` (React 18 + Vite 5 + Tailwind, datos en `frontend/src/data/`, `hackathonApi.js`) y `security.md` (verificación Firebase, tokens dev solo en desarrollo, RBAC de resultados, `deny_paths`).
- [ ] 6.4 Eliminar `.aos/contracts/http/example.yaml` y `.aos/contracts/events/ExampleEvent.v1.json` (las skills generadas solo los citan como ejemplo de invocación).
- [ ] 6.5 Cambiar el enlace del gotcha `202610092305_...md:31` a ruta relativa al repo (`frontend/src/components/ui/FloatingAwsIcons.jsx`).
- [ ] 6.6 Comprobar dónde escribe `vite-plugin-compression` los `.gz`/`.br` (el log muestra `dist/C:/...`); si es solo el formato del log, cerrar sin cambio; si escribe fuera de `frontend/dist/assets`, gotcha + corrección.
- **Gate 6**: `aos doctor` 0 errores; `grep -r "builderCenterAWS/" .aos/knowledge` sin rutas absolutas; `aos verify` OK.

### Fase 7: Cierre
- [ ] 7.1 `aos sync` para regenerar bloques gestionados si cambiaron ADRs o knowledge.
- [ ] 7.2 Filas en `LEDGER.md` (fecha · artefacto · evidencia · efecto) por cada fase cerrada; lección clave: "plan cerrado sin mapear CA a evidencia".
- [ ] 7.3 Mover el plan 001 a `.aos/plans/archive/` cuando CA-1..CA-8 estén `[x]`; después, este plan.
- **Gate 7**: `aos refresh` muestra lecciones recientes y ninguna dependencia faltante.

---

## Registro de Preguntas y Decisiones (Discovery Trail)
- **Pregunta:** ¿Se renombra `project_name` a `builder-center-aws-ug`?
- **Opciones:** (a) mantener `builderCenterAWS` (nombre del repo en GitHub); (b) renombrar al nombre npm.
- **Decisión:** (a) por defecto: coincide con el remoto git; el nombre npm es otro identificador. Sin coste.
- **Fecha:** 2026-11-06

- **Pregunta:** ¿Qué hacer con `/api/v1/users` del TRD?
- **Opciones:** (a) quitarlo del diagrama, el perfil vive en `/auth/me`; (b) crear un router `/users`.
- **Decisión:** (a) por defecto: no hay requisito que pida `/users`.
- **Fecha:** 2026-11-06

- **Pregunta:** ¿Qué ADRs del motor se copian?
- **Opciones:** (a) 002–008 completos; (b) solo los citados (004, 005, 007, 008).
- **Decisión:** (a) por defecto: los citados remiten a otros (p. ej. 006 flujo de entrega).
- **Fecha:** 2026-11-06

- **Pregunta (D1):** ¿Cómo se implementa el auto-submit de CA-4?
- **Opciones:** (a) perezoso: al leer la entrega o el podio tras el deadline, los `draft` pasan a `submitted` (sin infraestructura nueva, recomendado); (b) tarea programada (scheduler/cron, requiere proceso adicional); (c) reformular CA-4 en el PRD para aceptar "bloqueo tras deadline".
- **Decisión:**
- **Fecha:**

- **Pregunta (D2):** ¿Quién puede ver `/evaluations/podium` y `/evaluations/stats`?
- **Opciones:** (a) solo `judge`/`organizer` (recomendado; Stage Mode lo opera un organizador); (b) dejar abierto a cualquier autenticado.
- **Decisión:**
- **Fecha:**

- **Pregunta (D3):** ¿Entra la vista por jurado (PRD §5) antes del 23 de enero?
- **Opciones:** (a) sí, endpoint + vista mínima en Fase 4; (b) diferir y mover el riesgo del PRD a "aceptado".
- **Decisión:**
- **Fecha:**

## Registro de Bloqueos
- Fase 4 bloqueada hasta decidir D1–D3 (estado `Needs decision`).
- CA-1 con Google real requiere un proyecto Firebase configurado; sin credenciales se verifica solo con token dev y queda anotado.
