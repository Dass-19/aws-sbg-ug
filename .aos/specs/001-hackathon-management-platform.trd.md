---
id: 202611021727
type: trd
status: approved
amended: 2026-11-20
tags: [spec/trd, hackathon]
created: 2026-11-02
prd: 001-hackathon-management-platform.prd.md
---

# TRD: Hackathon Management Platform (FastAPI + React + PostgreSQL)

> Especificación técnica detallada de la arquitectura, modelo de datos relacional, capas de seguridad, integración con Firebase Auth y servicios de la plataforma de Hackathon de AWS SBG UG.

> **Enmienda 2026-11-20**: §7 define el diseño técnico de los CA enmendados y nuevos del PRD (§2.1, §2.2, CA-2..CA-7, CA-9..CA-11). Las secciones §2–§5 se actualizaron para reflejarlo. Donde §1–§6 y §7 difieran, **manda §7**.

---

## 1. Contexto
- **PRD**: `.aos/specs/001-hackathon-management-platform.prd.md` — Cubre CA-1 hasta CA-11.
- **Componentes clave**:
  - `backend/`: Servicio FastAPI en Python 3.10+ (Lambda: 3.12) con SQLAlchemy 2.0 y Alembic.
  - `docker/docker-compose.yml`: servicio `postgres:16-alpine` y volumen persistente (solo desarrollo).
  - `infra/`: AWS CDK (Lambda + API Gateway + Aurora Serverless v2 + CloudFront), ver ADR-009 y plan 003.
  - `frontend/src/pages/hackathon/`: Vistas de Dashboard, Registro, Reto, Entrega, Evaluación, Estado de Jurados, Checkin y Stage.
  - `frontend/src/services/`: Clientes API y adaptador de Firebase Auth (`@/services/firebase.js`, `@/services/hackathonApi.js`).
  - `frontend/src/data/navigationData.js`: navegación con filtros de roles (`roleRequired`).

---

## 2. Arquitectura y Fronteras

```mermaid
flowchart TD
    subgraph Frontend [React 18 + Vite + Tailwind CSS]
        Nav[Sidebar Navigation & RBAC Guard]
        RouteGuard[RoleRoute: guarda de ruta por rol]
        AuthContext[Auth Context - Firebase SDK]
        Views[Hackathon Views: Dashboard, Reto, Entrega, Eval, Estado Jurados, QR, Stage]
        QRScanner[HTML5 Camera QR Scanner]
        ConfettiStage[Stage Mode Canvas Confetti]
    end

    subgraph Backend [FastAPI Service en Python]
        AuthMiddleware[Bearer Token Verifier - Firebase]
        EventCore[core/event.py: calendario, slug, finalize_expired_drafts]
        RouterAuth[/api/v1/auth - sync, me/]
        RouterTeam[/api/v1/teams/]
        RouterChallenge[/api/v1/challenge/]
        RouterSubmission[/api/v1/submissions/]
        RouterEval[/api/v1/evaluations/]
        RouterCheckin[/api/v1/checkin/]
    end

    subgraph Storage [Contenedores Docker & Cloud]
        PostgreSQL[(PostgreSQL 16 / Aurora PostgreSQL)]
        GCPFirebase[GCP / Firebase Auth Provider]
    end

    Views --> AuthContext
    AuthContext --> GCPFirebase
    Views --> RouterAuth
    Views --> RouterTeam
    Views --> RouterChallenge
    Views --> RouterSubmission
    Views --> RouterEval
    Views --> RouterCheckin
    RouterSubmission --> EventCore
    RouterEval --> EventCore
    RouterChallenge --> EventCore
    Backend --> PostgreSQL
```

> El perfil de usuario vive en `/api/v1/auth/me` (no existe router `/users`; decisión del plan 002, Discovery Trail).

### Fronteras Técnicas
- **Archivos pesados**: Ningún binario de video o PDF se almacena en PostgreSQL; únicamente cadenas URL validadas (GitHub, Figma, YouTube, Google Drive).
- **Control de Acceso (RBAC)**: El backend valida el token de Firebase en cada solicitud protegida. El rol (`participant`, `judge`, `organizer`, `admin`) se almacena en la tabla `users` y se retorna en el perfil para hidratar el frontend. **La autorización la decide siempre el backend** (matriz en §7.4); las guardas del frontend son solo de UX.
- **Contenido del reto**: nunca en el código ni en el bundle (§7.2).
- **Hora del evento**: única fuente en el backend (§7.1).

---

## 3. Modelo de Datos Relacional (PostgreSQL)

> **Decisión de Clave Primaria (UUIDv7)**: Se adopta **UUIDv7** (RFC 9562) en todas las tablas mediante generación `default=uuid7` en SQLAlchemy (`uuid6`). Esto garantiza orden cronológico natural por timestamp (time-sortable), elimina la fragmentación de índices B-Tree en PostgreSQL y preserva la unicidad distribuida.

```sql
-- 1. Tabla de Usuarios
CREATE TABLE users (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    university VARCHAR(255),
    role VARCHAR(32) NOT NULL DEFAULT 'participant', -- 'participant' | 'judge' | 'organizer' | 'admin'
    qr_code_hash VARCHAR(64) UNIQUE NOT NULL,
    checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabla de Equipos
CREATE TABLE teams (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    name VARCHAR(120) NOT NULL UNIQUE,
    invite_code VARCHAR(8) NOT NULL UNIQUE,
    leader_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Membresía de Equipos (1-5 participantes; límite garantizado con bloqueo de fila, §7.10)
CREATE TABLE team_members (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_user_team UNIQUE (user_id)
);

-- 4. Reto Único (fila sembrada por migración con contenido público; contenido real cargado por organizador, §7.2)
CREATE TABLE challenges (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(128) UNIQUE NOT NULL,          -- 'hackathon-aws-ug-2027' (constante EVENT_SLUG)
    description TEXT NOT NULL,
    rules TEXT,
    release_at TIMESTAMP WITH TIME ZONE NOT NULL, -- 2027-01-23T14:00:00Z
    deadline_at TIMESTAMP WITH TIME ZONE NOT NULL,-- 2027-01-23T23:00:00Z
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 5. Entregas de Proyecto
CREATE TABLE submissions (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE UNIQUE,
    project_name VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    repo_url VARCHAR(512) NOT NULL,
    demo_url VARCHAR(512),
    cloud_services TEXT NOT NULL,
    architecture_url VARCHAR(512) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft', -- 'draft' | 'submitted'
    auto_submitted BOOLEAN NOT NULL DEFAULT FALSE, -- NUEVO (§7.3)
    submitted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_submission_status CHECK (status IN ('draft', 'submitted')) -- NUEVO
);

-- 6. Criterios de Evaluación (sembrados por migración, §7.5)
CREATE TABLE evaluation_criteria (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    name VARCHAR(120) NOT NULL,
    description TEXT,
    weight NUMERIC(3, 2) NOT NULL DEFAULT 1.0,
    max_score INT NOT NULL DEFAULT 10,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT uq_evaluation_criteria_name UNIQUE (name) -- NUEVO
);

-- 7. Calificaciones de Jurados
CREATE TABLE scores (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    judge_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    criterion_id UUID NOT NULL REFERENCES evaluation_criteria(id) ON DELETE CASCADE,
    score INT NOT NULL CHECK (score >= 1 AND score <= 10),
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_judge_criterion_submission UNIQUE (submission_id, judge_id, criterion_id)
);
```

---

## 4. Contratos HTTP Declarados
- Especificación OpenAPI 3.1.0 en `.aos/contracts/http/hackathon.openapi.yaml`. **Todo endpoint de esta tabla debe estar declarado ahí con su rol** (`x-roles`) antes de implementarse; un test de deriva compara `app.openapi()["paths"]` con el contrato en ambos sentidos (plan 002, Fase 3).

| Método y ruta | Rol mínimo | Propósito | Estado |
|---|---|---|---|
| `POST /api/v1/auth/sync` | autenticado | Registra/sincroniza el usuario de Firebase y retorna su perfil y rol | existente |
| `GET /api/v1/auth/me` | autenticado | Perfil propio (incluye `qr_code_hash` propio) | existente, sin declarar |
| `PATCH /api/v1/auth/me` | autenticado | Edita `full_name`, `university` | existente, sin declarar |
| `GET /api/v1/teams/my` | autenticado | Equipo propio con integrantes en forma pública (§7.9) | cambia esquema |
| `POST /api/v1/teams` | autenticado | Crea equipo (código de 6 caracteres) | existente |
| `POST /api/v1/teams/join` | autenticado | Une a equipo por código (límite 5 atómico, §7.10) | cambia comportamiento |
| `GET /api/v1/challenge` | público | Reto enmascarado antes de `release_at` (§7.2) | cambia comportamiento |
| `GET /api/v1/submissions/my` | autenticado | Entrega del equipo (dispara `finalize_expired_drafts`) | cambia comportamiento |
| `PUT /api/v1/submissions/my` | autenticado | Guarda borrador o envía (máquina de estados §7.3) | cambia comportamiento |
| `GET /api/v1/submissions/all` | judge | Entregas `submitted`, con `auto_submitted` | existente, sin declarar |
| `POST /api/v1/checkin/scan` | organizer | Marca asistencia idempotente (§7.10) | existente |
| `GET /api/v1/checkin/search` | organizer | Búsqueda manual de participantes | existente, sin declarar |
| `GET /api/v1/evaluations/criteria` | judge | Rúbrica (ya no siembra) | cambia rol y comportamiento |
| `PUT /api/v1/evaluations/submissions/{submission_id}/scores` | judge | Guarda la rúbrica completa de un jurado en una transacción (§7.6) | **nuevo**, reemplaza a `POST /score` |
| `POST /api/v1/evaluations/score` | judge | Nota por criterio | **se elimina** (§7.6) |
| `GET /api/v1/evaluations/stats` | judge | KPIs agregados | cambia rol |
| `GET /api/v1/evaluations/podium` | judge | Ranking consolidado (§7.7) | cambia rol y algoritmo |
| `GET /api/v1/evaluations/judges/status` | organizer | Estado por jurado (§7.8) | **nuevo** |

---

## 5. Plan de Verificación y Pruebas
1. **Unitarias & Integración** (`backend/tests/`, detalle en §7.12):
   - Cada test usa su propia base de datos mediante fixture; ningún módulo asigna `app.dependency_overrides` al importarse.
   - El reloj es inyectable: ningún test depende de la fecha real ni del reto sembrado por defecto.
   - SQLite en memoria para la suite rápida; modo opcional `TEST_DATABASE_URL=postgresql://…` (Postgres de `docker/docker-compose.yml`) para migraciones, concurrencia y zonas horarias.
2. **Contratos HTTP**:
   - Test de deriva contrato ↔ `app.openapi()` en ambos sentidos.
   - `aos verify` en verde.
3. **Verificación en Vivo (`live-verify`)**:
   - Frontend en `:5173`, backend FastAPI en `:8000` y PostgreSQL en `:5432` (publicados solo en `127.0.0.1`).
   - Flujo completo: Login (token dev y, si hay credenciales, Google real) ➔ Crear equipo ➔ Guardar borrador ➔ Enviar ➔ Intentar volver a borrador (rechazado) ➔ Simular cierre (auto-submit) ➔ Escaneo QR ➔ Calificación completa de 2 jurados ➔ Estado por jurado ➔ Stage Mode con confeti, con fallo de red simulado y con <3 equipos.
   - Comprobación de bundle: `grep` de palabras clave del reto real sobre `frontend/dist` sin coincidencias (PRD CA-3.2).

---

## 6. Referencias
- **PRD**: `.aos/specs/001-hackathon-management-platform.prd.md`
- **Plan de origen**: `.aos/plans/active/001-hackathon-management-platform.md`
- **Plan de remediación**: `.aos/plans/active/002-aos-consistency-remediation.md`
- **Despliegue**: `.aos/decisions/ADR-009-aws-deployment-architecture.md`, `.aos/plans/active/003-aws-deployment.md`

---

## 7. Enmienda 2026-11-20: Diseño Técnico

Origen: revisión 4R sobre `edcfcd4` (plan 002, "Recibo de Revisión" y "Acuse") y decisiones D1–D4. Cada subsección indica el PRD que cubre, el diseño, los archivos afectados y los tests que la demuestran. Los tests se escriben primero y se ven fallar contra el código actual (RED) antes de implementar.

### 7.1 Calendario del evento y fuente única de hora (PRD §2.1, CA-3, CA-4)
**Defecto que corrige**: `backend/app/api/v1/challenge.py:35-36` siembra 09:00/18:00 **UTC** (04:00/13:00 en Ecuador); el frontend escribe fechas a mano (`HackathonChallengePage.jsx:48,67,73`, `HackathonDashboardPage.jsx:33-34,123`).

**Diseño**:
- Nuevo módulo `backend/app/core/event.py`:
  ```python
  from datetime import datetime, timedelta, timezone
  EVENT_TZ = timezone(timedelta(hours=-5), name="ECT")   # Ecuador continental, sin DST
  EVENT_SLUG = "hackathon-aws-ug-2027"
  EVENT_RELEASE_AT = datetime(2027, 1, 23, 9, 0, tzinfo=EVENT_TZ)    # == 14:00Z
  EVENT_DEADLINE_AT = datetime(2027, 1, 23, 18, 0, tzinfo=EVENT_TZ)  # == 23:00Z
  PUBLIC_TITLE = "Hackathon de Data Science & IA en AWS"
  PUBLIC_TEASER = "No basta con entrenar un buen modelo en tu laptop… el verdadero reto es desplegarlo en la nube. 🔥 Muy pronto: Hackathon de Data Science & IA en AWS"
  def utcnow() -> datetime: return datetime.now(timezone.utc)        # único reloj del backend
  def get_event_challenge(db) -> Challenge | None: ...               # por slug, no por is_active.first()
  ```
- Se usa offset fijo y no `ZoneInfo("America/Guayaquil")`: Ecuador no tiene horario de verano y así se evita depender del paquete `tzdata` (ausente por defecto en Windows) y de `/usr/share/zoneinfo` en la imagen Lambda.
- **Todo** acceso a la hora actual en `app/` pasa por `core.event.utcnow()` (incluye `Challenge.is_unlocked`, `submissions.py`, `evaluations.py`); así los tests congelan el reloj con un solo `monkeypatch`.
- La fila del reto la crea la migración (§7.14) con `EVENT_RELEASE_AT`/`EVENT_DEADLINE_AT`; se elimina `seed_default_challenge_if_empty`.
- Selección del reto: `get_event_challenge(db)` filtra por `slug == EVENT_SLUG`. `is_active=false` significa "reto oculto" (también para preview), **no** "sin deadline": el cierre de entregas sigue aplicando sobre esa fila. Si la fila no existe → `PUT /submissions/my` responde **409** "El evento no está configurado" (fail-closed).
- Frontend: `HackathonChallengePage` y `HackathonDashboardPage` toman `release_at`/`deadline_at` de `GET /challenge`; se eliminan las fechas fijas y el texto "09:00 AM - 18:00 PM"; el horario se formatea con `Intl.DateTimeFormat('es-EC', { timeZone: 'America/Guayaquil', ... })` + sufijo "(GMT-5)". Sin respuesta de la API: "Horario no disponible", sin cuenta regresiva.

**Tests**: `test_event_calendar_constants` (`EVENT_RELEASE_AT == 2027-01-23T14:00Z`, `EVENT_DEADLINE_AT == 2027-01-23T23:00Z`); `test_challenge_locked_before_release_and_unlocked_after` con reloj congelado a 13:59Z y 14:00Z; `test_put_submission_without_event_challenge_returns_409`.

### 7.2 Contenido del reto: público, enmascarado, carga por CLI y botón de desarrollo (PRD §2.2, CA-3; D4, D6, D10)
**Defecto que corrige**: el enunciado detallado está escrito en `HackathonChallengePage.jsx` (≈ líneas 129–149, 212, 315–380, 436–460, 606–614, 688) y la temática en `HackathonDashboardPage.jsx:94,109,248`, `HackathonRegisterPage.jsx:137`, `HackathonSubmissionPage.jsx:276`, `HackathonEvaluationPage.jsx:176`, `HackathonStagePage.jsx:408`; el seed `challenge.py:19-34` contiene el enunciado completo; la API no enmascara `title` (`challenge.py:65`).

**Diseño**:
- Texto público único en `frontend/src/data/hackathonData.js` (convención "datos en `frontend/src/data/`") y en `backend/app/core/event.py` como `PUBLIC_TEASER` (literal del PRD §2.2) y `PUBLIC_TITLE = "Hackathon de Data Science & IA en AWS"`. El "🔥" se conserva en el dato; la vista puede renderizarlo con el icono `Flame` de `lucide-react` según la convención del proyecto de sustituir emojis por iconos.
- Fila sembrada por la migración: `title = PUBLIC_TITLE`, `description = PUBLIC_TEASER`, `rules = NULL`. El contenido real **no** se versiona: lo carga §7.2.1 (local) o §7.2.2 (producción).
- `GET /api/v1/challenge` (público), con `now = utcnow()`:
  - Si `now < release_at` o `is_active = false`, y el usuario no es `organizer`/`admin` → `ChallengeDetail{ id, slug, title: PUBLIC_TITLE, description: PUBLIC_TEASER, rules: null, release_at, deadline_at, is_unlocked: false }`. Nunca el título, descripción ni reglas almacenados.
  - En otro caso → contenido almacenado con `is_unlocked = (now >= release_at)`.
- **No hay endpoint HTTP para escribir el reto** (decisión D6 del plan 002). El contenido entra por CLI (§7.2.1) o, en producción, por la Lambda de migraciones (§7.2.2).
- Frontend `HackathonChallengePage`:
  - `is_unlocked=false` → solo `PUBLIC_TEASER`, cuenta regresiva a `release_at` y reglas generales del evento (PRD §2.2).
  - `is_unlocked=true` → `title`, `description` y `rules` de la API (texto plano con saltos de línea; **sin** `dangerouslySetInnerHTML`).
  - Organizador/admin en producción → el reto completo con la marca "Vista previa de organizador: los participantes aún no lo ven" mientras `now < release_at`.
- Resto de páginas: sustituir toda mención de la temática por `PUBLIC_TEASER` o por el nombre neutro `PUBLIC_TITLE` ("Hackathon de Data Science & IA en AWS").
- Palabras clave del reto real para verificar fugas: solo en `backend/content/challenge-keywords.local.txt` (fuera de git); ningún documento ni comando versionado las contiene.

**Tests**: `test_challenge_masked_for_anonymous_participant_and_judge_before_release` (title, description y rules ≠ los almacenados); `test_challenge_full_for_organizer_before_release`; `test_challenge_full_for_anonymous_after_release`; comprobación de bundle (PRD CA-3.2) en `live-verify`.

#### 7.2.1 Carga local por CLI (D6)
- Archivo de contenido: `backend/content/challenge.local.json`, **ignorado** por `.gitignore` (`backend/content/*.local.*`), por `backend/.dockerignore` y por el `exclude` del asset Docker en `infra/stacks/platform_stack.py:185`. Se versiona `backend/content/challenge.example.json` con valores neutros de ejemplo y un `README.md` de la carpeta.
- Esquema (Pydantic `ChallengeContent`): `{ "title": str (1..255), "description": str (min 1), "rules": str | null }`. Campos extra → error.
- Comando: `python -m app.cli load-challenge --file backend/content/challenge.local.json [--dry-run]`.
  - Hace upsert **solo** de `title`, `description`, `rules` sobre la fila `EVENT_SLUG` (la crea la migración); nunca cambia `slug`, `release_at`, `deadline_at` ni `is_active`.
  - Idempotente; transacción única.
  - La salida **nunca** imprime el contenido: solo longitudes de cada campo y un SHA-256 corto, para confirmar qué versión se cargó sin filtrarla en logs ni terminales compartidas.
  - `--dry-run` valida y muestra lo mismo sin escribir.
- Comando de desarrollo `python -m app.cli set-event-dates --release <ISO> --deadline <ISO>`: solo funciona con `ENVIRONMENT=development` (en otro caso termina con error sin tocar nada). Sirve para probar el desbloqueo y el cierre en local sin cambiar el reloj; en producción las fechas son las de §7.1.
- La lógica de carga vive en `app/services/challenge_content.py` y la comparten el CLI y la Lambda (§7.2.2).

**Tests**: `test_cli_load_challenge_upserts_only_content`, `test_cli_load_challenge_rejects_invalid_json`, `test_cli_dry_run_writes_nothing`, `test_cli_never_prints_content`, `test_cli_set_event_dates_refuses_outside_development`.

#### 7.2.2 Carga en producción (D6)
- Secreto `sbg-ug/challenge-content` en Secrets Manager con el mismo JSON. Lo crea el usuario fuera de CDK (`aws secretsmanager create-secret --name sbg-ug/challenge-content --secret-string file://backend/content/challenge.local.json`), así el contenido nunca aparece en la plantilla CloudFormation.
- CDK: `secretsmanager.Secret.from_secret_name_v2(self, "ChallengeContent", "sbg-ug/challenge-content")` y `grant_read` **solo** a la Lambda de migraciones (`migrate_fn`); variable `CHALLENGE_SECRET_NAME` solo en esa Lambda. La Lambda de la API no puede leerlo.
- `backend/app/lambda_migrate.py`: nueva acción `{"action": "load_challenge"}` que lee el secreto y llama a `app/services/challenge_content.py`; devuelve `{"status": "ok", "sha256": "<corto>", "lengths": {...}}`, sin contenido.
- Se ejecuta en el plan 003 (despliegue), con orden del usuario, **después** de `upgrade`.

**Test**: `test_lambda_migrate_load_challenge_reads_secret` (cliente de Secrets Manager simulado).

#### 7.2.3 Botón "Mostrar reto / Ocultar reto" en desarrollo (D10)
- Solo se renderiza si `import.meta.env.DEV === true` **y** el rol del usuario es `organizer` o `admin`. Vite elimina el bloque en el build de producción.
- Es estado local del componente (`useState`): alterna entre la vista bloqueada (la misma que ve un participante, construida con `PUBLIC_TITLE`/`PUBLIC_TEASER` sin pedir nada a la API) y la vista completa con los datos que la API ya devolvió al organizador.
- No llama a la API, no cambia `is_active` ni fechas y no afecta a otros usuarios.
- Para probar el flujo real de un participante (desbloqueo por hora) se usa `set-event-dates` (§7.2.1).

**Verificación**: `live-verify` en desarrollo (botón visible para organizador, invisible para participante) y `grep -r "Mostrar reto" frontend/dist` → 0 tras `npm run build`.

### 7.3 Máquina de estados de la entrega y auto-submit perezoso (PRD CA-4, D1)
**Defectos que corrige**: `submissions.py:88` permite `submitted → draft`; no existe auto-submit; el botón "Guardar como Borrador" sigue visible tras enviar (`HackathonSubmissionPage.jsx:661-669`).

**Transiciones de `PUT /api/v1/submissions/my`** (con `now = utcnow()`, `D = challenge.deadline_at`):

| Estado actual | Pedido | Condición | Resultado |
|---|---|---|---|
| (ninguna) | `draft` | `now ≤ D` | crea `draft` |
| (ninguna) / `draft` | `submitted` | `now ≤ D` | `submitted`, `submitted_at = now` |
| `draft` | `draft` | `now ≤ D` | actualiza contenido |
| `submitted` | `submitted` | `now ≤ D` y **sin** filas en `scores` | actualiza contenido; `submitted_at` no cambia |
| `submitted` | `submitted` | existe alguna fila en `scores` | **409** "La entrega ya fue calificada y no puede modificarse." |
| `submitted` | `draft` | siempre | **409** "Una entrega enviada no puede volver a borrador." |
| cualquiera | cualquiera | `now > D`, rol participante o judge | **403** "El tiempo límite para enviar o modificar entregas ha finalizado." |
| cualquiera | cualquiera | `now > D`, rol organizer/admin | igual que antes del cierre, pero nunca `submitted → draft` |

- Primer guardado concurrente de dos integrantes: `INSERT ... ON CONFLICT (team_id) DO UPDATE` (o captura de `IntegrityError` + reintento como actualización); nunca 500.

**Auto-submit perezoso** — `core/event.finalize_expired_drafts(db, now)`:
```sql
UPDATE submissions
   SET status = 'submitted', submitted_at = :deadline_at, auto_submitted = TRUE, updated_at = :now
 WHERE status = 'draft' AND :now > :deadline_at;
```
- Es una sola sentencia condicional: idempotente y segura con peticiones concurrentes (la segunda ejecución actualiza 0 filas). Se hace `commit` antes de leer.
- Se invoca al inicio de: `GET /submissions/my`, `PUT /submissions/my` (antes de evaluar el 403), `GET /submissions/all`, `GET /evaluations/stats`, `GET /evaluations/podium`, `GET /evaluations/judges/status`, `PUT /evaluations/submissions/{id}/scores`.
- Se promueve **todo** borrador, aunque esté incompleto (CA-4.3 no pone condiciones); `auto_submitted=true` permite a los jurados identificarlos (CA-4.5).
- `SubmissionDetail` incluye `auto_submitted: bool`.

**Frontend `HackathonSubmissionPage`**: con `status === 'submitted'` se oculta "Guardar como Borrador", se muestra el banner "Entrega enviada el <fecha local>" (con la marca "Autoentregada al cierre" si `auto_submitted`), y el formulario solo permite "Actualizar entrega" antes del cierre; después de `deadline_at` todo es de solo lectura. Un 409 se muestra junto al botón con el mensaje del backend.

**Tests**: `test_submitted_cannot_return_to_draft` (409); `test_submitted_edit_blocked_after_first_score` (409); `test_submitted_edit_allowed_before_scores_keeps_submitted_at`; `test_participant_put_after_deadline_403`; `test_drafts_auto_submitted_after_deadline` (reloj a D+1 s; `GET /submissions/all` como jurado lista el borrador con `status=submitted`, `submitted_at=D`, `auto_submitted=true`); `test_auto_submit_idempotent` (dos llamadas → mismo `submitted_at`, sin duplicados); `test_submitted_before_deadline_untouched_by_auto_submit` (`auto_submitted=false`, `submitted_at` original).

### 7.4 Matriz RBAC (PRD CA-10, D2)
| Recurso | anónimo | participant | judge | organizer / admin |
|---|---|---|---|---|
| `GET /challenge` | enmascarado* | enmascarado* | enmascarado* | completo |
| `GET /evaluations/criteria` | 401 | 403 | 200 | 200 |
| `PUT /evaluations/submissions/{id}/scores` | 401 | 403 | 200 | 200 |
| `GET /evaluations/stats` | 401 | 403 | 200 | 200 |
| `GET /evaluations/podium` | 401 | 403 | 200 | 200 |
| `GET /evaluations/judges/status` | 401 | 403 | 403 | 200 |
| `GET /submissions/all` | 401 | 403 | 200 | 200 |
| `POST /checkin/scan`, `GET /checkin/search` | 401 | 403 | 403 | 200 |

\* Enmascarado solo antes de `release_at` o con `is_active=false` (§7.2).

- Backend: `podium` y `stats` pasan de `get_current_user` a `require_judge` (`evaluations.py:43,129`); `criteria` pasa de público a `require_judge`; `judges/status` usa `require_organizer`. La escritura del reto no es HTTP (§7.2.1). `admin` hereda todo lo de `organizer`: `require_judge` y `require_organizer` ya lo incluyen (`core/auth.py:182-183`).
- Frontend: nuevo componente `RoleRoute` (`frontend/src/components/auth/RoleRoute.jsx`) que envuelve en `App.jsx` las rutas `/hackathon/evaluation` (judge), `/hackathon/checkin`, `/hackathon/stage` y `/hackathon/judges` (organizer); sin rol → redirige al dashboard del hackathon con aviso. El enlace al Stage en `HackathonDashboardPage.jsx:370` solo se muestra a organizer/admin. Esto es UX; la autorización la impone el backend.

**Tests**: un test parametrizado `test_rbac_matrix[endpoint, rol, código]` que recorre la tabla completa, incluido 401 sin cabecera `Authorization`.

### 7.5 Rúbrica sembrada por migración (PRD CA-6.5)
- Se elimina `seed_default_criteria_if_empty` (`evaluations.py:26-38`) y su llamada.
- La migración `0002` (§7.14) inserta los 4 criterios de `DEFAULT_CRITERIA` (`evaluations.py:18-23`; pesos 0.25/0.35/0.20/0.20, suma 1.00) con `op.bulk_insert` y crea `UNIQUE (name)`.
- `DEFAULT_CRITERIA` se mueve a `app/core/event.py` para que migración y tests compartan la fuente.

**Tests**: `test_criteria_seeded_once_and_weights_sum_to_one` (tras `alembic upgrade head`: 4 filas, `Σ weight == 1.00`); `test_criteria_name_unique` (insertar un duplicado lanza `IntegrityError`).

### 7.6 Calificación por lote (PRD CA-6.1)
**Defecto que corrige**: un POST por criterio con `Promise.all` (`HackathonEvaluationPage.jsx:118-131`), commit por criterio (`evaluations.py:123`) → evaluaciones parciales.

**Diseño**:
- **Nuevo** `PUT /api/v1/evaluations/submissions/{submission_id}/scores` (`require_judge`):
  ```json
  { "scores": [ { "criterion_id": "uuid", "score": 1-10, "feedback": "string|null" } ] }
  ```
- Validación: la entrega existe (404) y está `submitted` tras `finalize_expired_drafts` (400); los `criterion_id` son exactamente el conjunto de criterios existentes, sin repetidos ni faltantes (422 con la lista de faltantes/sobrantes); cada `score` en 1..10 (422).
- Upsert de las N filas `(submission_id, judge_id = usuario actual, criterion_id)` en **una transacción**; si algo falla, rollback total.
- Respuesta 200: `{ "submission_id", "judge_id", "judge_score": float, "scores": [...] }` con `judge_score` según §7.7.
- Se elimina `POST /evaluations/score` (contrato, router, cliente `hackathonApi.js`).
- Frontend: un solo `PUT` con la rúbrica completa; el botón "Guardar evaluación" queda deshabilitado mientras falte algún criterio.

**Tests**: `test_batch_scores_requires_all_criteria` (422 con 3 de 4); `test_batch_scores_atomic` (error en un criterio → 0 filas nuevas); `test_batch_scores_upsert_replaces_previous`; `test_batch_scores_rejects_draft` (400).

### 7.7 Algoritmo del podio (PRD CA-6.2–6.4, CA-7)
Para cada entrega `submitted` (tras `finalize_expired_drafts`), con `C` = criterios y `w_c` su peso:
1. Por jurado `j`, la evaluación es **completa** si tiene nota en todos los `c ∈ C`. Solo cuentan las completas.
2. `judge_score_j = Σ_c (score_{j,c} · w_c) / Σ_c w_c`.
3. `final_score_raw = promedio de judge_score_j` sobre jurados completos. Sin jurados completos → la entrega no entra al ranking.
4. Orden: `final_score_raw` desc → `judges_complete` desc → `submitted_at` asc → `team_name` asc (orden total y estable; consulta con `ORDER BY` explícito).
5. `rank` = posición 1..N en ese orden (único, lo necesita el Stage). `tied_with_previous = true` si `round(final_score_raw, 2)` es igual al del puesto anterior (para que el organizador lo sepa antes de la ceremonia).
6. `final_score` = `round(final_score_raw, 2)` solo en la salida.

`TeamRank` pasa a: `{ rank, team_id, team_name, project_name, final_score, judges_complete, judges_partial, auto_submitted, tied_with_previous }` (sustituye `scores_count`, que contaba notas y no jurados).

**Tests**: `test_podium_weighted_two_judges` (pesos 0.25/0.35/0.20/0.20; jurado A 10/6/8/4 → 7.0; jurado B 6/10/6/8 → 7.8; `final_score == 7.4`); `test_podium_ignores_partial_judges`; `test_podium_excludes_submission_without_complete_evaluations`; `test_podium_tie_break_deterministic` (empate exacto → orden por `judges_complete`, luego `submitted_at`; dos llamadas devuelven el mismo orden; `tied_with_previous=true`).

### 7.8 Estado de calificación por jurado (PRD CA-9, D3)
- **Nuevo** `GET /api/v1/evaluations/judges/status` (`require_organizer`), sin caché (`Cache-Control: no-store`).
- Respuesta:
  ```json
  {
    "generated_at": "2027-01-23T23:10:00Z",
    "deadline_at": "2027-01-23T23:00:00Z",
    "criteria_count": 4,
    "submissions_total": 12,
    "judges": [
      { "judge_id": "uuid", "full_name": "str", "completed": 5, "partial": 1, "pending": 6 }
    ],
    "submissions": [
      { "submission_id": "uuid", "team_name": "str", "project_name": "str",
        "auto_submitted": false, "judges_complete": 2, "judges_partial": 0 }
    ]
  }
  ```
- Jurados = usuarios con `role = 'judge'` (organizadores que califiquen aparecen solo si tienen notas). `completed + partial + pending = submissions_total` por jurado.
- Sin entregas: `submissions_total = 0`, cada jurado con 0/0/0, `submissions = []`. Sin jurados: `judges = []`.
- Implementación: una consulta agregada `GROUP BY submission_id, judge_id` con `COUNT(criterion_id)` comparado con `criteria_count` (sin N+1).
- Frontend: nueva página `frontend/src/pages/hackathon/HackathonJudgesStatusPage.jsx`, ruta `ROUTES.HACKATHON.JUDGES` = `/hackathon/judges`, entrada en `navigationData.js` con `roleRequired: 'organizer'`, estados vacíos con los textos del PRD CA-9.2, botón "Actualizar" (sin polling automático para no cargar Aurora/Lambda).

**Tests**: `test_judges_status_empty_day_one` (0 entregas, 2 jurados → ambos 0/0/0); `test_judges_status_counts` (1 completa, 1 parcial, 1 pendiente); `test_judges_status_requires_organizer` (judge 403).

### 7.9 Privacidad de datos de equipo (PRD CA-11)
**Defecto que corrige**: `TeamMemberDetail.user` es `UserProfile` completo (`schemas/team.py:19`) con `qr_code_hash` y `email`; el QR es estático y su contenido es ese hash (`UserQrModal.jsx:36`, `checkin.py:24-25`).
- Nuevo `TeamMemberPublic{ id, full_name, university, role, checked_in }` usado en `TeamMemberDetail.user` para `GET /teams/my`, `POST /teams` y `POST /teams/join`.
- `UserProfile` completo solo en `/auth/sync` y `/auth/me` (el propio usuario) y `CheckinResult`/`checkin/search` (organizador).
- El QR sigue siendo estático por usuario (el PRD enmendado ya no dice "dinámico"); rotarlo queda fuera de alcance.
- Frontend: `HackathonRegisterPage.jsx:286-291` deja de usar `member.user || member` y lee `member.user.full_name`.

**Tests**: `test_team_members_do_not_expose_qr_or_email` (la respuesta de `/teams/my` no contiene las claves `qr_code_hash` ni `email` de ningún integrante, tampoco del propio usuario).

### 7.10 Concurrencia (PRD CA-2, CA-5)
- **Unión a equipo** (`teams.py:91-103`): `SELECT ... FROM teams WHERE invite_code = :code FOR UPDATE` en la misma transacción antes de contar miembros; luego `count` e `insert`. En SQLite el `FOR UPDATE` se ignora (la prueba de carrera solo corre con `TEST_DATABASE_URL` Postgres).
- **Creación de equipo** (`teams.py:44-62`) y unión: `IntegrityError` (nombre duplicado, usuario ya en equipo, colisión de `invite_code`) → rollback y 409 con mensaje; colisión de `invite_code` → hasta 3 reintentos de generación.
- **Check-in** (`checkin.py:32-39`): `UPDATE users SET checked_in = TRUE, checked_in_at = :now WHERE id = :id AND checked_in = FALSE RETURNING checked_in_at`; 0 filas → `already_checked_in = true` con el `checked_in_at` existente.

**Tests**: `test_sixth_member_rejected` (secuencial, todas las BD); `test_concurrent_join_never_exceeds_five` (solo Postgres, 2 hilos con equipo de 4); `test_checkin_second_scan_keeps_first_timestamp`; `test_create_team_duplicate_name_409`.

### 7.11 Stage Mode (PRD CA-7)
**Defecto que corrige**: `HackathonStagePage.jsx:41-45,119-133` usa equipos de ejemplo si la API falla o hay <3 entregas.
- Eliminar todo dato de ejemplo (`'Escuadrón Alpha'`, `'Cloud Voyagers'`, `'Byte Builders'` y sus puntajes).
- Estados: `loading` (revelar deshabilitado) → `error` (mensaje + "Reintentar"; revelar deshabilitado) → `ready`.
- Con `ready` y `podium.length < 3`: los puestos sin entrega muestran "Puesto desierto", sin puntaje y sin confeti en ese paso.
- Si algún puesto del top 3 tiene `tied_with_previous`, se muestra un aviso discreto **solo antes** de iniciar la revelación (para el organizador), no durante la proyección.
- La etiqueta "Calificación Oficial del Jurado" solo aparece con datos reales.
- Ruta protegida por `RoleRoute` organizer (§7.4).

**Verificación**: `live-verify` con la API detenida (debe verse el error, no equipos), con 2 entregas (puesto 3 desierto) y con 3+ entregas (revelación 3º→2º→1º con confeti).

### 7.12 Infraestructura de tests (PRD transversal; hallazgos Reliability H1–H4)
- `backend/tests/conftest.py`:
  - fixture `db_engine` (por test): SQLite en memoria con `StaticPool` y `PRAGMA foreign_keys=ON`, o `TEST_DATABASE_URL` si existe (esquema por `alembic upgrade head` y limpieza al final);
  - fixture `client` que hace `monkeypatch.setitem(app.dependency_overrides, get_db, ...)` y lo restaura en el teardown;
  - fixture `frozen_now(dt)` que parchea `app.core.event.utcnow`;
  - fixture `event_challenge(release_at, deadline_at)` que crea la fila del reto en la BD del test;
  - helpers `auth_headers(role)` con tokens `dev:<uid>:<email>:<name>:<role>`.
- Se eliminan las asignaciones a `app.dependency_overrides` a nivel de módulo (`test_api_auth_and_teams.py:28`, `test_api_submissions_and_eval.py:30`).
- Ningún test depende de `EVENT_RELEASE_AT` real: la suite debe pasar con `frozen_now` en 2026-11-20, 2027-01-23T14:00Z y 2027-01-24 (test `test_suite_is_clock_independent` o ejecución de la suite con las tres fechas en CI).
- Test de deriva de contrato (plan 002, Fase 3).

### 7.13 Observabilidad, CI, repositorio y entorno de desarrollo
- Repositorio renombrado a `Dass-19/clubUG`: `infra/cdk.json` `sbg:githubRepo` debe ser `Dass-19/clubUG`; la condición `sub` de la confianza OIDC (`infra/stacks/github_oidc_stack.py:38-45`) queda `repo:Dass-19/clubUG:environment:aws-prod`. Con el nombre anterior el workflow no puede asumir el rol.
- Environment `aws-prod` limitado a la rama `main` (configurado por el usuario el 2026-11-20).
- `core/auth.py:57`: `logger.warning("Token de Firebase rechazado: %s", type(exc).__name__)` (sin `str(exc)`, que puede incluir el token malformado).
- `lambda_handler.py`: `logging.getLogger().setLevel(os.getenv("LOG_LEVEL", "INFO"))`.
- Logs de frontera (sin datos personales más allá de IDs): 403 por cierre (`team_id`, `now`, `deadline`), auto-submit (`rows_updated`), check-in (`organizer_id`, `user_id`, `already`).
- `.github/workflows/deploy-aws.yml`: job `backend-tests` (Python 3.12, `pip install -r backend/requirements.txt`, `pytest -q` en `backend/`) y `frontend-build`; el job de despliegue declara `needs: [backend-tests, frontend-build]`. Fijar `aws-cdk@2.1148.0`.
- `docker/docker-compose.yml`: publicar `127.0.0.1:8000:8000` y `127.0.0.1:5432:5432` (los tokens `dev:` solo se aceptan con `ENVIRONMENT=development`, `core/auth.py:20-34`).
- Registro con email/contraseña (`core/auth.py:124-131`): con `email_verified = false` no se crea la fila de usuario; `POST /auth/sync` responde 403 "Verifica tu correo para continuar" y el frontend llama a `sendEmailVerification` tras `createUserWithEmailAndPassword` (PRD §3.1 ya exige verificación de correo).

### 7.14 Migraciones
- No hay base desplegada: el stack del 2026-11-06 y todos los servicios se eliminaron (usuario, 2026-11-20, plan 002 D5); el próximo despliegue crea una Aurora vacía y ejecuta `0001` + `0002`. Aun así se añade una **revisión nueva** `backend/alembic/versions/20261120_0002_event_calendar_and_rubric.py` en lugar de editar `0001`, para no romper BDs locales existentes:
  1. `ALTER TABLE submissions ADD COLUMN auto_submitted BOOLEAN NOT NULL DEFAULT FALSE` + `CHECK (status IN ('draft','submitted'))`.
  2. `UNIQUE (name)` en `evaluation_criteria` + `bulk_insert` de los 4 criterios si la tabla está vacía.
  3. `INSERT` del reto `EVENT_SLUG` con `PUBLIC_TITLE`/`PUBLIC_TEASER` y `rules = NULL` (§7.2) y fechas de §7.1, solo si no existe ese slug; si existe (BD local de desarrollo creada con la siembra antigua), `UPDATE` de `release_at`/`deadline_at` y sustitución del contenido por el público. El contenido real se carga después con §7.2.1/§7.2.2.
  4. `downgrade()` revierte 1–2 y borra la fila del reto solo si conserva el contenido público.
- `backend/app/main.py` deja de ejecutar `Base.metadata.create_all` en desarrollo; el esquema siempre sale de `alembic upgrade head` (evita "relation already exists" al migrar una BD creada con `create_all`).
- Tests: `test_migration.py` cubre upgrade → downgrade → upgrade de `0002`, en SQLite y con `TEST_DATABASE_URL` Postgres.

### 7.15 Enmienda de Autenticación, Proveedores y GitHub (Plan 004 — A1–A8, G1–G4)
- **Lista permitida de proveedores (`S4`)**: En `backend/app/core/auth.py`, `ALLOWED_SIGN_IN_PROVIDERS = {"google.com", "password", "github.com"}`. Si el token verificado por Firebase no pertenece a la lista (p. ej. `anonymous` o desconocido), `get_current_user` responde `403`. En desarrollo con tokens `dev:` el proveedor sintético queda exento.
- **Fuente única de rol (`S5 / A3=a`)**: `get_current_user` ignora cualquier claim `role` proveniente de Firebase (al crear o vincular cuentas siempre queda `participant` o el rol ya guardado en `users`). Los roles (`participant`, `judge`, `organizer`, `admin`) se asignan exclusivamente desde `python -m app.cli set-role --email <email> --role <rol>` con log de auditoría.
- **Corte inmediato de acceso (`S9 / A4=a`)**: Nueva migración `20261120_0003_user_disabled_and_github_login.py` añade a `users`:
  - `disabled BOOLEAN NOT NULL DEFAULT FALSE`
  - `github_login VARCHAR(64) NULL` (`G4=a`)
  `get_current_user` rechaza cualquier usuario con `user.disabled is True` con HTTP `403` `"Tu cuenta ha sido deshabilitada por la organización."`. CLI `python -m app.cli set-disabled --email <email> --disabled true|false`.
- **Política GitHub (`G1–G4`)**:
  - Frontend usa `GithubAuthProvider` con scope `user:email`, soporta vinculación ante `auth/account-exists-with-different-credential` (`linkWithCredential`) y opción "Vincular GitHub" desde el perfil/QR modal (`linkWithPopup`), guardando `github_login` vía `PATCH /api/v1/auth/me`.
  - Backend aplica **G3=(c)**: `github.com` con `email_verified=false` y sin usuario existente por `firebase_uid` devuelve `403` `"Inicia sesión primero con Google o correo verificado y vincula tu cuenta de GitHub desde tu perfil."`; cuando la cuenta ya existe (por haber vinculado GitHub a un usuario Google/email verificado), el login con GitHub funciona normalmente.
- **Persistencia por rol (`S7 / A2=b`), UX de popup (`S10`) y CSP (`S6`)**:
  - `organizer`/`judge`/`admin` usan `browserSessionPersistence`; `participant` mantiene `browserLocalPersistence`.
  - `AuthModal.jsx` separa `googlePending`, `githubPending` y `emailPending`, ofrece botón `"Cancelar"` instantáneo durante la espera de OAuth y traduce códigos Firebase al español (`popup-closed-by-user` y `cancelled-popup-request` no muestran error).
  - CSP sin `'unsafe-inline'` en `script-src` en `infra/stacks/platform_stack.py` y `vercel.json` (verificado que `frontend/index.html` no tiene scripts inline).

