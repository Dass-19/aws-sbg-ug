# Plan de Implementación: Hackathon Management Platform (v1.0)

> **PRD**: `.aos/specs/001-hackathon-management-platform.prd.md`
> **TRD**: `.aos/specs/001-hackathon-management-platform.trd.md`
> **Contratos**: `.aos/contracts/http/hackathon.openapi.yaml`
> **Fecha Objetivo**: 23 de enero (Hackathon AWS SBG UG)

---

## 🎯 Objetivo
Desarrollar y desplegar el módulo integral de gestión de Hackathon para la comunidad AWS Student Builder Group (UG), abarcando backend en FastAPI + PostgreSQL, autenticación con Google/Firebase, registro individual/equipos, entrega de proyectos con guardado automático, acreditación presencial por QR, rúbrica de calificación para jurados y pantalla de proyección ("Stage Mode") con revelación secuencial del Top 3.

---

## 🎨 Directrices del Sistema de Diseño (`page-aws-design`)

> [!IMPORTANT]
> Todo el módulo del Hackathon mantiene **estricta paridad visual y de interfaz con el portal de la comunidad**, aplicando la skill del proyecto `page-aws-design`:

1. **Lienzo Claro y Fresco (Light Canvas)**:
   - Todas las vistas (`/hackathon/*`) utilizan fondo blanco limpio (`bg-white` / `#ffffff`), con texto principal en `text-slate-900` y cuerpo en `text-slate-600` / `text-slate-700`.
   - Cero fondos oscuros o layouts descontextualizados en la navegación estándar.
2. **Navegación e Integración en Sidebar**:
   - Módulo en cinta acordeón `Hackathon` con icono distintivo.
   - Estado activo en azul marino profundo `#08265E` (`bg-[#08265E] text-white`). En modo colapsado, sin fondos pesados.
3. **Identidad de Marca y Chips AWS**:
   - Chips y microbadges oficiales en fondo carbón `#161d26`, borde `#232f3e` y textos `#42b4ff` o `#ff9900`.
   - Paleta de acentos semántica de la comunidad: `sbg-blue` (`#0F47AD`), `sbg-orange` (`#FF9900`), `sbg-navy` (`#08265E`).
4. **Tipografía Semántica Dual**:
   - `font-sans` (Inter): Títulos, subtítulos, instrucciones, formularios y rúbricas.
   - `font-mono` (JetBrains Mono): Contadores de cuenta regresiva, código de equipo de 6 caracteres, hashes de QR y microbadges técnicos.
5. **Componentes y Botones Reutilizables**:
   - Empleo de `.sbg-btn-primary`, `.sbg-btn-secondary`, `.sbg-btn-outline` y `.sbg-card-interactive`.
   - Tiles numerados con sobretítulo técnico en mono para los pasos de inscripción y entrega.
6. **Excepción de Pantalla Completa**:
   - La vista `HackathonStagePage` (Stage Mode para proyección en proyector de auditorio) cuenta con un modo inmersivo de pantalla completa con soporte de fuegos artificiales y confeti interactivo (`canvas-confetti`).

---

## 🏗️ Fases de Entrega por Riesgo (Phased Delivery)

### 🔹 Fase 1: Infraestructura Backend & PostgreSQL en Docker
- [x] **1.1 Docker Compose**: Agregar servicio PostgreSQL 16 a `docker/docker-compose.yml` con volumen local persistente y healthcheck.
- [x] **1.2 Estructura Backend**: Inicializar `backend/` con `FastAPI`, `SQLAlchemy 2.0`, `Alembic`, `pydantic` y `requirements.txt`.
- [x] **1.3 Modelos de Base de Datos**: Crear modelos ORM para `User`, `Team`, `TeamMember`, `Challenge`, `Submission`, `EvaluationCriteria` y `Score` con claves primarias `UUIDv7`.
- [x] **1.4 Migración Inicial**: Generar y aplicar migración inicial de Alembic hacia PostgreSQL (`20261102_0001_initial_hackathon_models.py`).
- **Gate 1**: Contenedores configurados, migración inicial generada con UUIDv7 y suite de pruebas backend + frontend validada (`aos verify`).

---

### 🔹 Fase 2: Autenticación, RBAC & Endpoints Core
- [x] **2.1 Dependencia de Auth**: Crear middleware/dependencia de verificación de Firebase ID Token en FastAPI (`backend/app/core/auth.py`) con soporte para tokens simulados de desarrollo.
- [x] **2.2 Sincronización de Usuario**: Implementar endpoint `POST /api/v1/auth/sync` que registra o actualiza el usuario en la BD interna y asigna su rol.
- [x] **2.3 Gestión de Equipos**: Implementar `POST /api/v1/teams`, `POST /api/v1/teams/join` (código de 6 caracteres, límite 5 miembros) y `GET /api/v1/teams/my`.
- [x] **2.4 Reto & Entregas**: Implementar `GET /api/v1/challenge` (con cálculo de temporizador) y `GET`/`PUT /api/v1/submissions/my` con guardado en `draft` o `submitted`.
- **Gate 2**: Tests de integración de endpoints superados con `pytest` y validación de contrato OpenAPI.

---

### 🔹 Fase 3: Acreditación QR, Rúbrica de Jurados & Podio
- [x] **3.1 Hash de Check-in**: Generar hash único e inmutable por participante para su credencial QR.
- [x] **3.2 Endpoint de Check-in**: Implementar `POST /api/v1/checkin/scan` (restringido a organizadores) con marcado de timestamp y prevención de duplicados.
- [x] **3.3 Rúbrica & Calificación**: Implementar `GET /api/v1/evaluations/criteria` y `POST /api/v1/evaluations/score` (solo jurados).
- [x] **3.4 Cálculo de Podio**: Implementar `GET /api/v1/evaluations/podium` con agregación de promedios ponderados y ranking de equipos.
- **Gate 3**: Ejecución de suite de pruebas para cálculo de promedios y flujo de check-in.

---

### 🔹 Fase 4: Integración Frontend - Auth, Context & Menú SBG
- [x] **4.1 Firebase SDK**: Instalar e inicializar Firebase Client SDK en `frontend/src/services/firebase.js` y crear `AuthContext.jsx` con soporte para login dev.
- [x] **4.2 Modal/Página de Inicio de Sesión**: Crear componente `AuthModal.jsx` con botón Google y pestañas de Email/Contraseña con recuperación y roles demo.
- [x] **4.3 Nuevo Módulo en Navegación**: Actualizar `frontend/src/data/navigationData.js` con el bloque `Hackathon` y sus rutas hijas (`/hackathon/*`).
- [x] **4.4 Guards de Ruta (RBAC)**: Integrar estado de usuario y control de acceso en Sidebar y vistas del Hackathon.
- **Gate 4**: `npm run build` exitoso en frontend y verificación de inicio de sesión persistente.

---

### 🔹 Fase 5: Vistas de Participante & Jurado
- [x] **5.1 Dashboard del Hackathon (`HackathonDashboardPage.jsx`)**: Vista de bienvenida, cronómetro hacia el 23 de enero, estado del equipo y credencial QR personal.
- [x] **5.2 Inscripción & Equipos (`HackathonRegisterPage.jsx`)**: Formulario para crear un equipo o unirse mediante código de invitación de 6 caracteres.
- [x] **5.3 Reto Oficial (`HackathonChallengePage.jsx`)**: Desbloqueo por temporizador, lineamientos técnicos y recursos de apoyo AWS.
- [x] **5.4 Entrega del Reto (`HackathonSubmissionPage.jsx`)**: Formulario con guardado de borrador (`draft`), campos de repositorio, demo, arquitectura y servicios AWS.
- [x] **5.5 Panel de Evaluación (`HackathonEvaluationPage.jsx`)**: Interfaz para jurados con lista de proyectos asignados y rúbrica interactiva (1-10) por criterio ponderado.
- **Gate 5**: Compilación exitosa y navegación sin parpadeos siguiendo el sistema de diseño `page-aws-design`.

---

### 🔹 Fase 6: Check-in con Cámara & Ceremonia Stage Mode (Top 3)
- [x] **6.1 Escáner de Check-in (`HackathonCheckinPage.jsx`)**: Escáner con cámara mediante `html5-qrcode` y barra de búsqueda manual de respaldo con confirmación instantánea.
- [x] **6.2 Pantalla de Proyección / Stage (`HackathonStagePage.jsx`)**: Modo presentador para pantalla completa con animación progresiva del Top 3 (3º ➔ 2º ➔ 1º) y activación de `canvas-confetti`.
- [x] **6.3 Auto-submit al vencimiento**: Validaciones de deadline en backend y frontend para entregas oficiales.
- **Gate 6 (Live Verify & Cierre)**: Validación de suite completa (`aos verify` con 0 errores), build de producción con compresión dual gzip + brotli y suite pytest (11/11 tests pasando).
  - *Nota de auditoría (2026-11-20, plan 002 Fase 2.4)*: 21 tests al 2026-11-20 (no 11/11); CA-4 sin auto-submit hasta plan 002 Fase 4; ver `.aos/plans/active/002-aos-consistency-remediation.md` (111 tests en PostgreSQL 16 tras remediación).

---

## 🛡️ Verificación Continua
- **Linters & Tests**: `aos verify` (`npm --prefix frontend run build` + `pytest backend/tests`).
- **Auditoría de Harness**: `aos doctor` (0 errores).
