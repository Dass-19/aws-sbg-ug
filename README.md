<div align="center">

<a href="https://aws-sbg-ug.tech">
  <img src="docs/assets/readme-hero.svg" alt="AWS Student Builder Group — Universidad de Guayaquil" width="100%" />
</a>

<br />

[![Producción](https://img.shields.io/badge/EN_VIVO-aws--sbg--ug.tech-6EE750?style=flat-square&logo=amazonaws&logoColor=000000&labelColor=000000)](https://aws-sbg-ug.tech)
[![React 18](https://img.shields.io/badge/REACT_18-0578FF?style=flat-square&logo=react&logoColor=FFFFFF&labelColor=000000)](https://react.dev/)
[![Vite](https://img.shields.io/badge/VITE-B052FF?style=flat-square&logo=vite&logoColor=FFFFFF&labelColor=000000)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TAILWIND-FF4D8B?style=flat-square&logo=tailwind-css&logoColor=FFFFFF&labelColor=000000)](https://tailwindcss.com/)
[![AWS CDK](https://img.shields.io/badge/AWS_CDK-FF6200?style=flat-square&logo=amazonaws&logoColor=FFFFFF&labelColor=000000)](https://aws.amazon.com/cdk/)
[![Licencia MIT](https://img.shields.io/badge/LICENCIA-MIT-6EE750?style=flat-square&labelColor=000000)](LICENSE)

<br />

Somos la comunidad estudiantil oficial de AWS en la **Universidad de Guayaquil** *(Facultad de Ciencias Matemáticas y Físicas)*. Nos juntamos para aprender cloud, ciencia de datos e IA en la práctica: armando talleres abiertos, compartiendo lo que aprendemos y ayudándonos entre estudiantes a pasar de la teoría a construir proyectos reales.

Creamos **[aws-sbg-ug.tech](https://aws-sbg-ug.tech)** para tener en un solo lugar todo lo que a nosotros mismos nos habría servido al empezar: guías claras para activar beneficios estudiantiles gratuitos de AWS y GitHub, nuestros workshops y grabaciones, rutas para sacar certificaciones oficiales y la plataforma con la que gestionamos nuestros hackathons.

</div>

<br />

<img src="docs/assets/headers/01-portal.svg" alt="01 // Módulos" width="100%" />

<br />

| Ruta | Módulo | Alcance |
| :--- | :--- | :--- |
| `/rewards/*` | **Student Rewards** | Verificación estudiantil, AWS Educate, GitHub Student Pack, checklist persistente y guías de canje. |
| `/aws/events` | **Eventos & Workshops** | Catálogo de talleres técnicos, grabaciones y galerías de sesiones. |
| `/rewards/certifications` · `/aws/badges` | **Certificaciones & Badges** | Rutas `CLF-C02`, `AIF-C01` y `MLA-C01`, microcredenciales e insignias Credly. |
| `/aws/team` · `/aws/legacy` | **Core Team & Legado** | Equipo organizador, mentoría académica e historial del grupo. |
| `/hackathon/*` | **Hackathon** *(opcional)* | Equipos, reto bloqueado por fecha, entregas, check-in QR, rúbrica de jurados y *Stage Mode*. |

<br />

<img src="docs/assets/headers/02-architecture.svg" alt="02 // Arquitectura" width="100%" />

<br />

<div align="center">
  <img src="docs/aws-architecture.drawio.png" alt="Arquitectura de despliegue en AWS" width="100%" />
</div>

<br />

- **Producción (`aws-sbg-ug.tech`)**: SPA en React 18 + 17 shells HTML SEO estáticos en **S3 privado (OAC)** detrás de **CloudFront** (Brotli/Gzip, security headers y *CF Function* de ruteo), con DNS en **Route 53**, **ACM TLS**, **AWS Budgets** y despliegue manual vía **GitHub Actions + OIDC**.
- **Modo evento (Hackathon)**: backend serverless (**HTTP API → Lambda FastAPI en VPC → Aurora PostgreSQL Serverless v2** a 0 ACU + **WAF** + **Firebase Auth**). Se mantiene apagado fuera de fechas de hackathon y se habilita por CDK cuando hay evento *(pestaña 2 en [`docs/architecture.drawio`](docs/architecture.drawio))*.
- **Solo frontend**: para alojar únicamente `frontend/` sin CDK, usa **AWS Amplify Gen 3**. Operación y variables de CDK en [`infra/README.md`](infra/README.md).

<br />

<img src="docs/assets/headers/03-structure.svg" alt="03 // Estructura" width="100%" />

<br />

```text
aws-sbg-ug/
├── frontend/             # React 18, Vite, Tailwind CSS y build-seo.mjs
├── backend/              # FastAPI, SQLAlchemy 2.0, Alembic y pytest (Hackathon)
├── infra/                # AWS CDK (Python) — stacks OIDC y plataforma
├── docker/               # Docker Compose de desarrollo
├── docs/                 # Diagrama Draw.io y assets SVG
├── .aos/                 # Specs (PRD/TRD), ADRs, OpenAPI y harness DASS-AOS
└── .github/workflows/    # Deploy manual a AWS por OIDC
```

<br />

<img src="docs/assets/headers/04-quickstart.svg" alt="04 // Desarrollo Local" width="100%" />

<br />

### Solo frontend

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`.

### Full-stack con Docker Compose

```bash
docker compose -f docker/docker-compose.yml up --build
```

Servicios locales: Frontend en `http://localhost:5173` · Swagger en `http://localhost:8000/docs` · Healthcheck en `http://localhost:8000/health`.

### Desarrollo local híbrido (sin Docker para app/frontend)

```bash
# 1. PostgreSQL en Docker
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

> Con `ENVIRONMENT=development` se habilita el selector de roles sandbox (`Participante`, `Jurado`, `Organizador`) sin Firebase. Por defecto el backend corre en `production` (fail-closed) y rechaza tokens `dev:`.

<br />

<img src="docs/assets/headers/05-verify.svg" alt="05 // Tests y Build" width="100%" />

<br />

```bash
cd frontend && npm run build    # Build de producción + shells SEO y sitemap.xml
python -m pytest backend/tests  # 122 tests de backend y contrato OpenAPI
python -m dass_aos verify       # Verificación completa del proyecto
```

<br />

<img src="docs/assets/headers/06-community.svg" alt="06 // Comunidad" width="100%" />

<br />

<div align="center">

[![Portal](https://img.shields.io/badge/PORTAL-aws--sbg--ug.tech-6EE750?style=flat-square&logo=amazonaws&logoColor=000000&labelColor=000000)](https://aws-sbg-ug.tech)
[![Meetup](https://img.shields.io/badge/MEETUP-AWS_SBG_UG-FF4D8B?style=flat-square&logo=meetup&logoColor=FFFFFF&labelColor=000000)](https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/)
[![LinkedIn](https://img.shields.io/badge/LINKEDIN-AWS_SBG_UG-0578FF?style=flat-square&logo=linkedin&logoColor=FFFFFF&labelColor=000000)](https://www.linkedin.com/company/aws-sbg-at-universidad-de-guayaquil)
[![Instagram](https://img.shields.io/badge/INSTAGRAM-@aws__sbg__ug-B052FF?style=flat-square&logo=instagram&logoColor=FFFFFF&labelColor=000000)](https://www.instagram.com/aws_sbg_ug/)
[![TikTok](https://img.shields.io/badge/TIKTOK-@aws__sbg__ug-FFFFFF?style=flat-square&logo=tiktok&logoColor=000000&labelColor=000000)](https://www.tiktok.com/@aws_sbg_ug)
[![YouTube](https://img.shields.io/badge/YOUTUBE-CANAL_OFICIAL-FF6200?style=flat-square&logo=youtube&logoColor=FFFFFF&labelColor=000000)](https://www.youtube.com/channel/UCz-N7kMrHQcx3Wp7l5YMX2Q)

</div>

<br />

<img src="docs/assets/headers/07-opensource.svg" alt="07 // Licencia y Contribución" width="100%" />

<br />

Código abierto bajo licencia **[MIT](LICENSE)**:

- [`CONTRIBUTING.md`](CONTRIBUTING.md) — flujo de PRs y adaptación para otros SBG (AWS Amplify Gen 3)
- [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) — código de conducta
- [`SECURITY.md`](SECURITY.md) — reporte privado de vulnerabilidades

<br />

<div align="center">
  <img src="docs/assets/dass-accent-bar.svg" width="100%" alt="" />
  <br /><br />
  <a href="https://github.com/Dass-19/dass-aos">
    <img src="docs/assets/dass-aos-logo.svg" width="190" alt="DASS-AOS" />
  </a>
  <p>
    <sub>Desarrollado y verificado con <a href="https://github.com/Dass-19/dass-aos"><strong>DASS-AOS</strong></a>.</sub>
  </p>
</div>
