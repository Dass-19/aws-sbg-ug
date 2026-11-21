<div align="center">

# ☁️ AWS Student Builder Group — Universidad de Guayaquil
### Portal Comunitario & Plataforma de Gestión de Hackathon

[![Live](https://img.shields.io/badge/Producción-aws--sbg--ug.tech-FF9900?style=flat-square&logo=amazonaws&logoColor=white)](https://aws-sbg-ug.tech)
[![DASS-AOS](https://img.shields.io/badge/Desarrollado_con-DASS--AOS-537195?style=flat-square)](https://github.com/Dass-19/dass-aos)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115.0-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16--Alpine-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![UUIDv7](https://img.shields.io/badge/UUIDv7-RFC_9562-orange?style=flat-square)](https://datatracker.ietf.org/doc/rfc9562/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4.11-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-Compose_Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

Portal web oficial y plataforma integral del **AWS Student Builder Group at Universidad de Guayaquil** (Facultad de Ciencias Matemáticas y Físicas) — en producción en **[aws-sbg-ug.tech](https://aws-sbg-ug.tech)**.

Esta plataforma centraliza la presencia comunitaria (beneficios estudiantiles de AWS Educate y GitHub Student Pack, eventos, certificaciones y badges) y provee el sistema integral de gestión para el **Hackathon de Data Science & IA en AWS 2027** (abierto a estudiantes y profesionales):
- **Cronograma**: inscripciones de equipos del **18 dic al 17 ene**, revelación del reto el **martes 19 ene**, **3 días de desarrollo virtual** en AWS hasta el **jueves 21 ene**, y jornada presencial el **sábado 23 ene** (`08:00 – 16:30 GMT-5`) en la FCMF · UG con check-in QR, inauguración, charlas simultáneas (2 tracks), ronda oficial de pitches y premiación.
- **Módulos**: registro individual/equipos (1 a 5 miembros con código de invitación único de 6 caracteres), reto técnico con desbloqueo sincronizado (enunciado secreto protegido en BD / Secrets Manager), entrega de proyectos AWS-only con 6 requisitos, solo lectura tras cierre/calificación y auto-submit, acreditación presencial por escáner de cámara QR + búsqueda manual + listado de registrados paginado, rúbrica ponderada de 4 criterios para jurados, panel de estado de jurados paginado y pantalla de proyección en auditorio (*Stage Mode*) con podio interactivo.

---

## 🏛️ Arquitectura del Sistema

```text
clubUG/
├── .github/workflows/         # deploy-aws.yml: despliegue manual a AWS (OIDC)
├── docs/                      # Diagrama de arquitectura AWS (draw.io)
├── infra/                     # AWS CDK (Python): stacks SbgUgGithubOidc y SbgUgPlatform
├── docker/
│   ├── docker-compose.yml     # Orquestación de Frontend, Backend y PostgreSQL 16
│   └── Dockerfile             # Imagen de desarrollo Node 20 para el frontend
├── backend/                   # API REST en FastAPI
│   ├── alembic/               # Migraciones de base de datos relacional
│   ├── app/
│   │   ├── api/v1/            # Enrutadores (auth, teams, challenge, submissions, checkin, evaluations)
│   │   ├── core/              # Configuración, Auth JWT/Firebase y engine SQLAlchemy
│   │   ├── models/            # Modelos ORM con claves primarias UUIDv7 (RFC 9562)
│   │   └── schemas/           # Esquemas de validación Pydantic v2
│   ├── tests/                 # Suite de pruebas unitarias e integración (pytest)
│   ├── Dockerfile             # Imagen Python 3.11-slim (desarrollo)
│   ├── Dockerfile.lambda      # Imagen Lambda (API con Mangum + migraciones Alembic)
│   └── requirements.txt       # Dependencias de Python
└── frontend/                  # SPA en React 18 + Vite 5 + Tailwind CSS
    ├── src/
    │   ├── components/        # Componentes UI semánticos (Sidebar acordeón, AuthModal, Layout)
    │   ├── context/           # AuthContext (Firebase + simulador Dev) y ToastContext (toasts globales)
    │   ├── data/              # Datos estáticos, agenda, rúbrica y navegación filtrada por rol
    │   ├── pages/             # Vistas de Comunidad, Rewards y Hackathon (/hackathon/*)
    │   └── services/          # Cliente API (hackathonApi) y SDK Firebase
    └── package.json           # Dependencias frontend (lucide-react, html5-qrcode, canvas-confetti)
```

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías | Rol en el Proyecto |
| :--- | :--- | :--- |
| **Frontend UI** | React 18, React Router DOM 7 | Arquitectura de componentes modulares y rutas declarativas |
| **Estilos & Diseño** | Tailwind CSS 3, PostCSS | Sistema de diseño `page-aws-design` (lienzo blanco, `#08265E`, chips AWS `#161d26`) |
| **Backend API** | FastAPI, Uvicorn, Pydantic v2 | API REST de alto rendimiento con lifespan automático y documentación OpenAPI |
| **Persistencia** | PostgreSQL 16 Alpine, SQLAlchemy 2.0 | Base de datos relacional con claves primarias **UUIDv7** ordenables cronológicamente |
| **Migraciones** | Alembic | Versionamiento y control de cambios en el esquema de base de datos |
| **Autenticación** | Firebase Auth (Google, GitHub, Email/Password) + `google-auth` (backend) | Verificación de ID token con claves públicas de Google (`FIREBASE_PROJECT_ID`), allowlist fail-closed de proveedores, vinculación segura de GitHub y roles aislados en BD (`participant`, `judge`, `organizer`, `admin`) |
| **Cloud** | AWS CDK, Lambda, Aurora Serverless v2, CloudFront, S3, Route 53, ACM | Despliegue serverless en `us-east-1` bajo dominio propio `aws-sbg-ug.tech` (ver *Despliegue en AWS*) |
| **Hardware & Cámara** | `html5-qrcode` | Escáner de gafetes digitales QR para acreditación presencial por parte del staff |
| **Interactividad** | `canvas-confetti` | Efectos visuales de podio olímpico y feedback al completar metas |
| **Contenedores** | Docker & Docker Compose | Entorno de ejecución reproducible con healthcheck de servicios |

---

## 🚀 Formas de Levantar el Proyecto

### 🐳 Opción A: Stack Completo con Docker Compose (Recomendada)

Levanta PostgreSQL 16, la API de FastAPI y el cliente de Vite simultáneamente en contenedores aislados:

```bash
# 1. Clonar el repositorio y situarse en la raíz
git clone https://github.com/Dass-19/clubUG.git
cd clubUG

# 2. Construir e iniciar todos los servicios
docker compose -f docker/docker-compose.yml up --build
```

Para detener los contenedores:
```bash
docker compose -f docker/docker-compose.yml down
```

---

### 💻 Opción B: Desarrollo Local Híbrido (Más rápido para programar)

Ideal para trabajar con recarga en caliente (*Hot Module Replacement*) instantánea en frontend y backend:

#### Paso 1: Iniciar la Base de Datos PostgreSQL en Docker
```bash
docker compose -f docker/docker-compose.yml up -d db
```
> Credenciales por defecto: `postgresql://sbg_user:sbg_password@localhost:5432/sbg_hackathon`

#### Paso 2: Iniciar el Backend (Terminal 1)
```bash
cd backend

# Crear y activar entorno virtual (opcional pero recomendado)
python -m venv .venv
# En Windows: .venv\Scripts\activate
# En Linux/macOS: source .venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Iniciar servidor Uvicorn en modo desarrollo
uvicorn app.main:app --reload --port 8000
```
> *Nota: Al arrancar, el backend auto-crea las tablas e inicializa los criterios de evaluación automáticamente.*

#### Paso 3: Iniciar el Frontend (Terminal 2)
```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo Vite
npm run dev
```

---

## 🌐 URLs y Servicios Disponibles

| Servicio | URL Local | Descripción |
| :--- | :--- | :--- |
| **Portal Web Principal** | [http://localhost:5173](http://localhost:5173) | Portal de la comunidad y beneficios estudiantiles |
| **Dashboard del Hackathon** | [http://localhost:5173/hackathon](http://localhost:5173/hackathon) | Información del evento, cuenta regresiva y credencial QR |
| **Inscripción & Equipos** | [http://localhost:5173/hackathon/register](http://localhost:5173/hackathon/register) | Crear o unirse a un equipo con código de 6 caracteres |
| **Reto Oficial** | [http://localhost:5173/hackathon/challenge](http://localhost:5173/hackathon/challenge) | Enunciado técnico y catálogo de servicios cloud recomendados |
| **Entrega de Proyecto** | [http://localhost:5173/hackathon/submission](http://localhost:5173/hackathon/submission) | Enlaces de GitHub, Loom/YouTube, Figma/Drive y servicios AWS |
| **Panel de Jurados** | [http://localhost:5173/hackathon/evaluation](http://localhost:5173/hackathon/evaluation) | Rúbrica con sliders 1-10 por criterio ponderado y podio en vivo |
| **Estado de Jurados** | [http://localhost:5173/hackathon/judges](http://localhost:5173/hackathon/judges) | Monitoreo por organizadores en tabs (Avance por Jurado y Estado por Entrega paginado 10/pág) |
| **Acreditación Check-in QR** | [http://localhost:5173/hackathon/checkin](http://localhost:5173/hackathon/checkin) | 3 tabs: Escáner QR con cámara, Búsqueda Manual y Registrados (paginado 10/pág) |
| **Stage Podio Ceremonia** | [http://localhost:5173/hackathon/stage](http://localhost:5173/hackathon/stage) | Vista de auditorio a pantalla completa con revelación secuencial |
| **Documentación API (Swagger)** | [http://localhost:8000/docs](http://localhost:8000/docs) | Explorador interactivo OpenAPI de todos los endpoints |
| **Healthcheck Backend** | [http://localhost:8000/health](http://localhost:8000/health) | Estado del servicio y versión activa |

---

## 🎭 Simulador Rápido de Roles (Entorno de Desarrollo)

Para probar la plataforma sin necesidad de configurar credenciales de Google Cloud o Firebase en local. Solo aparece con `npm run dev` (`import.meta.env.DEV`); los builds de producción no lo incluyen y el backend rechaza los tokens `dev:` con `ENVIRONMENT=production`:
1. Abre el modal de inicio de sesión haciendo clic en **"Iniciar Sesión"** en la barra lateral o al acceder a una página restringida.
2. En la sección inferior **"Simulador Rápido (Entorno Local)"**, haz clic en cualquiera de los tres roles preconfigurados:
   - 💻 **Participante (Hacker)**: Acceso a equipos, borrador y entrega final.
   - ⚖️ **Jurado Calificador**: Acceso al panel de evaluación `/hackathon/evaluation` y calificación con rúbrica.
   - 🎟️ **Organizador / Staff**: Acceso a acreditación por cámara `/hackathon/checkin`, configuración y Stage Mode.

---

## ☁️ Despliegue en AWS

![Arquitectura AWS](docs/architecture.drawio.png)

| Ruta | Flujo |
| :--- | :--- |
| `/*` | CloudFront → S3 privado (OAC). Una CloudFront Function reescribe rutas sin extensión a `index.html` (SPA). |
| `/api/*`, `/health` | CloudFront → HTTP API (cabecera secreta `x-origin-verify`) → Lambda FastAPI en subred privada → Aurora PostgreSQL en subred aislada. |
| Auth | El navegador obtiene el ID token de Firebase; la Lambda lo verifica con los certificados de Google (salida por la NAT instance). |
| Secretos | Credenciales de Aurora en Secrets Manager, leídas por la Lambda al arrancar. |

- SPA y API comparten el dominio propio **`https://aws-sbg-ug.tech`** (Route 53 Alias `A`/`AAAA` → CloudFront con certificado ACM en `us-east-1`); el frontend llama a `/api/...` con rutas relativas.
- Aurora Serverless v2 escala a 0 ACU fuera del evento; *modo evento*: 0.5–4 ACU + WAF.
- Despliegue automatizado por GitHub Actions manual (`.github/workflows/deploy-aws.yml`) autenticado vía OIDC (`SbgUgGithubOidc`, compatible con el claim `sub` inmutable `repo:owner@id/repo@id:environment:aws-prod`).
- La Lambda `sbg-ug-migrate` ejecuta tareas dentro de la VPC aislada: migraciones Alembic (`upgrade`, `current`), carga del reto secreto (`load_challenge`) y gestión de roles/acceso (`set_role`, `set_disabled`). Comandos completos en [`infra/README.md`](infra/README.md).

---

## 🧪 Pruebas y Verificación de Calidad

El proyecto utiliza el arnés de verificación estandarizado con **DASS-AOS**:

```bash
# Ejecutar verificación completa (Build de Frontend + Tests de Backend)
python -m dass_aos verify

# Ejecutar únicamente las pruebas unitarias del backend
python -m pytest backend/tests

# Construir el frontend para producción (con compresión Gzip + Brotli)
cd frontend && npm run build
```

---

## 👥 Comunidad y Canales Oficiales

- 💬 **WhatsApp**: [Comunidad Oficial AWS SBG UG](https://chat.whatsapp.com/G4YlE4Y7O7A9Zg8m0v1r2s)
- 📅 **Meetup**: [AWS User Group Guayaquil](https://www.meetup.com/aws-user-group-guayaquil/)
- 💼 **LinkedIn**: [AWS Student Builder Group UG](https://www.linkedin.com/company/aws-sbg-ug/)
- 📸 **Instagram / TikTok**: `@aws.sbg.ug`

---

<div align="center">

<a href="https://github.com/Dass-19/dass-aos">
  <img src="docs/assets/dass-aos-logo.svg" width="340" alt="DASS-AOS — Agent Operating System" />
</a>

### Construido y llevado a producción con [DASS-AOS](https://github.com/Dass-19/dass-aos)

<p>
  Este portal completo —SPA en React, API FastAPI, autenticación Firebase/GitHub, infraestructura serverless en AWS CDK y despliegue OIDC— fue diseñado, implementado y auditado bajo <a href="https://github.com/Dass-19/dass-aos"><strong>DASS-AOS (Agent Operating System)</strong></a>: el sistema operativo que le da a los agentes de IA <strong>memoria persistente, contratos estrictos y verificación real</strong> para entregar software en producción sin perder el control.
</p>

<img src="docs/assets/dass-accent-bar.svg" width="480" alt="" />

<br /><br />

<table align="center">
  <tr>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/01-MEMORIA-b89146?style=flat-square" alt="Memoria"><br />
      <sub>Decisiones en <code>.aos/decisions/</code> (10 ADRs), trampas documentadas y <a href=".aos/knowledge/lessons/LEDGER.md"><code>LEDGER.md</code></a> con evidencia real entre sesiones.</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/02-CONTRATOS-537195?style=flat-square" alt="Contratos"><br />
      <sub>Flujo PRD → TRD → <a href=".aos/contracts/http/hackathon.openapi.yaml">OpenAPI verificado</a> contra el código (<code>test_contract_drift.py</code>): cero endpoints inventados.</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/03-AUDITORÍA_4R-844747?style=flat-square" alt="Auditoría 4R"><br />
      <sub>Revisión adversarial en 4 lentes + verificadores independientes que detectaron y cerraron fallos críticos antes de salir a producción.</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/04-VERIFICACIÓN-5b635d?style=flat-square" alt="Verificación"><br />
      <sub>Gates obligatorios con <code>aos verify</code> (118 tests + build), <code>aos scan</code> (Semgrep/Checkov) y evidencia visual en vivo.</sub>
    </td>
  </tr>
</table>

<p>
  <a href="https://github.com/Dass-19/dass-aos"><strong>Explorar DASS-AOS en GitHub →</strong></a>
</p>

</div>
