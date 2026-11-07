---
id: 202611021727
type: trd
status: approved
tags: [spec/trd, hackathon]
created: 2026-11-02
prd: 001-hackathon-management-platform.prd.md
---

# TRD: Hackathon Management Platform (FastAPI + React + PostgreSQL)

> Especificación técnica detallada de la arquitectura, modelo de datos relacional, capas de seguridad, integración con Firebase Auth y servicios de la plataforma de Hackathon de AWS SBG UG.

---

## 1. Contexto
- **PRD**: `.aos/specs/001-hackathon-management-platform.prd.md` — Cubre CA-1 hasta CA-8.
- **Componentes clave previstos**:
  - `backend/`: Servicio FastAPI en Python 3.10+ con SQLAlchemy 2.0 y Alembic.
  - `docker/docker-compose.yml`: Adición del servicio `postgres:16-alpine` y volumen persistente.
  - `frontend/src/pages/hackathon/`: Vistas de Dashboard, Registro, Reto, Entrega, Evaluación, Checkin y Stage.
  - `frontend/src/services/`: Clientes API tipados y adaptador de Firebase Auth (`@/services/auth.js`, `@/services/hackathonApi.js`).
  - `frontend/src/data/navigationData.js`: Incorporación del módulo de navegación dinámico con filtros de roles.

---

## 2. Arquitectura y Fronteras

```mermaid
flowchart TD
    subgraph Frontend [React 18 + Vite + Tailwind CSS]
        Nav[Sidebar Navigation & RBAC Guard]
        AuthContext[Auth Context - Firebase SDK]
        Views[Hackathon Views: Dashboard, Reto, Entrega, Eval, QR]
        QRScanner[HTML5 Camera QR Scanner]
        ConfettiStage[Stage Mode Canvas Confetti]
    end

    subgraph Backend [FastAPI Service en Python]
        AuthMiddleware[Bearer Token Verifier / Firebase Admin]
        RouterUser[/api/v1/users]
        RouterTeam[/api/v1/teams]
        RouterChallenge[/api/v1/challenge]
        RouterSubmission[/api/v1/submissions]
        RouterEval[/api/v1/evaluations]
        RouterCheckin[/api/v1/checkin]
    end

    subgraph Storage [Contenedores Docker & Cloud]
        PostgreSQL[(PostgreSQL 16 DB)]
        GCPFirebase[GCP / Firebase Auth Provider]
    end

    Views --> AuthContext
    AuthContext --> GCPFirebase
    Views --> RouterUser
    Views --> RouterTeam
    Views --> RouterChallenge
    Views --> RouterSubmission
    Views --> RouterEval
    Views --> RouterCheckin
    Backend --> PostgreSQL
```

### Fronteras Técnicas
- **Archivos pesados**: Ningún binario de video o PDF se almacena en PostgreSQL; únicamente cadenas URL validadas (GitHub, Figma, YouTube, Google Drive).
- **Control de Acceso (RBAC)**: El backend valida el token de Firebase en cada solicitud protegida. El rol (`participant`, `judge`, `organizer`) se almacena en la tabla `users` de PostgreSQL y se retorna en el perfil para hidratar el estado del frontend.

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
    role VARCHAR(32) NOT NULL DEFAULT 'participant', -- 'participant' | 'judge' | 'organizer'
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

-- 3. Membresía de Equipos (1-5 participantes)
CREATE TABLE team_members (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_user_team UNIQUE (user_id)
);

-- 4. Reto Único
CREATE TABLE challenges (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(128) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    rules TEXT,
    release_at TIMESTAMP WITH TIME ZONE NOT NULL,
    deadline_at TIMESTAMP WITH TIME ZONE NOT NULL,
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
    submitted_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Criterios de Evaluación
CREATE TABLE evaluation_criteria (
    id UUID PRIMARY KEY, -- Generado con UUIDv7
    name VARCHAR(120) NOT NULL,
    description TEXT,
    weight NUMERIC(3, 2) NOT NULL DEFAULT 1.0,
    max_score INT NOT NULL DEFAULT 10,
    display_order INT NOT NULL DEFAULT 0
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
- Especificación OpenAPI 3.1.0 formalizada en `.aos/contracts/http/hackathon.openapi.yaml`.
- Endpoints principales:
  - `POST /api/v1/auth/sync`: Registra o sincroniza el usuario de Firebase con la base de datos PostgreSQL y retorna el rol.
  - `GET /api/v1/teams/my`: Retorna el equipo del usuario autenticado, integrantes y estado de entrega.
  - `POST /api/v1/teams`: Crea un equipo nuevo (genera código de invitación de 6 caracteres).
  - `POST /api/v1/teams/join`: Se une a un equipo mediante código.
  - `GET /api/v1/challenge`: Retorna el reto si el tiempo ya venció la fecha de apertura o si el usuario es organizador.
  - `GET /api/v1/submissions/my` & `PUT /api/v1/submissions/my`: Guarda borrador o envía la entrega final.
  - `POST /api/v1/checkin/scan`: Valida el hash del QR y marca la asistencia del participante (solo organizadores).
  - `GET /api/v1/evaluations/criteria`: Lista los criterios de evaluación.
  - `POST /api/v1/evaluations/score`: Envía o actualiza las notas del jurado para un equipo.
  - `GET /api/v1/evaluations/podium`: Retorna el ranking consolidado con desglose de puntajes ponderados.

---

## 5. Plan de Verificación y Pruebas
1. **Unitarias & Integración**:
   - Tests en FastAPI con `pytest` y base de datos de prueba en memoria SQLite o PostgreSQL temporal.
2. **Contratos HTTP**:
   - `python -m dass_aos verify` valida que los esquemas respeten `.aos/contracts/http/`.
3. **Verificación en Vivo (`live-verify`)**:
   - Levantar frontend en `:5173`, backend FastAPI en `:8000` y PostgreSQL en `:5432`.
   - Probar flujo completo: Login con Google simulado/real ➔ Crear equipo ➔ Guardar borrador de entrega ➔ Escaneo QR con cámara ➔ Calificación de jurado ➔ Apertura del Stage Mode con confeti.

---

## 6. Referencias
- **PRD**: `.aos/specs/001-hackathon-management-platform.prd.md`
- **Plan Activo**: `.aos/plans/active/001-hackathon-management-platform.md`
