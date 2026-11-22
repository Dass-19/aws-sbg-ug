<div align="center">

# ☁️ AWS Student Builder Group — Universidad de Guayaquil
### Portal Comunitario & Plataforma de Hackathon

[![Producción](https://img.shields.io/badge/Producción-aws--sbg--ug.tech-FF9900?style=flat-square&logo=amazonaws&logoColor=white)](https://aws-sbg-ug.tech)
[![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![DASS-AOS](https://img.shields.io/badge/Desarrollado_con-DASS--AOS-537195?style=flat-square)](https://github.com/Dass-19/dass-aos)

</div>

Portal web oficial del **AWS Student Builder Group at Universidad de Guayaquil** (Facultad de Ciencias Matemáticas y Físicas), en producción en **[aws-sbg-ug.tech](https://aws-sbg-ug.tech)**.

Centraliza los recursos de la comunidad (beneficios estudiantiles de AWS Educate y GitHub Student Pack, eventos y ruta de certificaciones) e integra la plataforma de gestión para el **Hackathon de Data Science & IA en AWS**: inscripción de equipos, publicación del reto, entrega de proyectos, acreditación presencial con QR, evaluación por jurados y vista de premiación (*Stage Mode*).

---

## 🏛️ Estructura del Repositorio

```text
clubUG/
├── frontend/             # SPA en React 18 + Vite + Tailwind CSS
├── backend/              # API REST en FastAPI + SQLAlchemy + Alembic + pytest
├── infra/                # AWS CDK (Python) — stacks de OIDC y plataforma serverless
├── docker/               # Docker Compose y Dockerfile de desarrollo
├── docs/                 # Diagrama de arquitectura AWS (draw.io)
└── .github/workflows/    # Despliegue manual a AWS vía OIDC
```

---

## 🛠️ Stack Principal

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 18, React Router 7, Vite, Tailwind CSS |
| **Backend** | FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.0, Alembic |
| **Base de Datos** | PostgreSQL 16 (claves primarias UUIDv7) |
| **Autenticación** | Firebase Auth (Google, GitHub, Email/Password) + roles en BD (`participant`, `judge`, `organizer`, `admin`) |
| **Infraestructura** | AWS CDK, CloudFront, S3, HTTP API, Lambda, Aurora Serverless v2, Route 53, ACM |
| **Desarrollo** | Docker & Docker Compose |

---

## 🚀 Inicio Rápido

### Opción A: Docker Compose (todo en uno)

```bash
docker compose -f docker/docker-compose.yml up --build
```

Para detener los servicios: `docker compose -f docker/docker-compose.yml down`

### Opción B: Desarrollo local híbrido

```bash
# 1. Base de datos en Docker
docker compose -f docker/docker-compose.yml up -d db

# 2. Backend (terminal 1)
cd backend
python -m venv .venv && .venv\Scripts\activate   # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
$env:ENVIRONMENT="development"; uvicorn app.main:app --reload --port 8000  # Linux/macOS: ENVIRONMENT=development uvicorn ...

# 3. Frontend (terminal 2)
cd frontend
npm install && npm run dev
```

### Servicios locales

| Servicio | URL |
| :--- | :--- |
| **Frontend** | [http://localhost:5173](http://localhost:5173) |
| **API Docs (Swagger)** | [http://localhost:8000/docs](http://localhost:8000/docs) |
| **Healthcheck** | [http://localhost:8000/health](http://localhost:8000/health) |

> **Simulador de roles (solo desarrollo):** en `npm run dev`, el modal *"Iniciar Sesión"* permite entrar sin Firebase como **Participante**, **Jurado** u **Organizador**. Para que el backend acepte estas cuentas sandbox debes definir `ENVIRONMENT=development` (en `backend/.env` o en la terminal; `docker-compose.yml` ya lo incluye). Por defecto el backend arranca en modo `production` (fail-closed) y rechaza tokens `dev:`.

---

## ☁️ Despliegue en AWS

![Arquitectura AWS](docs/architecture.drawio.png)

- **Frontend (`/*`)**: S3 privado (OAC) detrás de CloudFront con reescritura SPA.
- **API (`/api/*`, `/health`)**: CloudFront → HTTP API → Lambda FastAPI en VPC privada → Aurora PostgreSQL Serverless v2 (escala a 0 ACU fuera del evento).
- **Dominio y CI/CD**: `https://aws-sbg-ug.tech` (Route 53 + ACM) con despliegue manual vía GitHub Actions OIDC.

Detalles operativos, migraciones en VPC y comandos de infraestructura en [`infra/README.md`](infra/README.md).

---

## 🧪 Verificación y Pruebas

```bash
python -m dass_aos verify      # Suite completa (tests backend + build frontend)
python -m pytest backend/tests # Solo tests de backend
cd frontend && npm run build   # Solo build de producción frontend
```

---

## 👥 Comunidad

- 💬 **WhatsApp**: [Comunidad Oficial AWS SBG UG](https://chat.whatsapp.com/GrMcGMJhDJcBSusbNg9PbF)
- 📅 **Meetup**: [AWS SBG at UG](https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/)
- 💼 **LinkedIn**: [AWS SBG at Universidad de Guayaquil](https://www.linkedin.com/company/aws-sbg-at-universidad-de-guayaquil)
- 📸 **Instagram**: [@aws_sbg_ug](https://www.instagram.com/aws_sbg_ug/)
- 🎵 **TikTok**: [@aws_sbg_ug](https://www.tiktok.com/@aws_sbg_ug)
- ▶️ **YouTube**: [Canal Oficial](https://www.youtube.com/channel/UCz-N7kMrHQcx3Wp7l5YMX2Q)

---

<div align="center">
  <a href="https://github.com/Dass-19/dass-aos">
    <img src="docs/assets/dass-aos-logo.svg" width="200" alt="DASS-AOS" />
  </a>
  <p>
    <sub>Diseñado, verificado y llevado a producción con <a href="https://github.com/Dass-19/dass-aos"><strong>DASS-AOS</strong></a>.</sub>
  </p>
</div>
