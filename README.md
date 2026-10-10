<div align="center">

# ☁️ AWS Student Builder Group — Universidad de Guayaquil

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![React Router](https://img.shields.io/badge/React_Router-7.18.4-CA4245?style=flat-square&logo=react-router&logoColor=white)](https://reactrouter.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4.11-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployed-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)

</div>

Portal web oficial del **AWS Student Builder Group at Universidad de Guayaquil** (Facultad de Ciencias Matemáticas y Físicas). Esta plataforma centraliza la presencia de nuestra comunidad universitaria con el propósito de impulsar y democratizar el aprendizaje en tecnologías Cloud e IA, conectar a estudiantes con eventos y talleres prácticos de la industria, y brindar orientación paso a paso para acceder a beneficios educativos y rutas de certificación de AWS.

---

## Stack Tecnológico

| Capa | Tecnologías | Rol |
| :--- | :--- | :--- |
| **Core UI** | React 18, React Router DOM 7 | Arquitectura de componentes atómicos y enrutamiento SPA |
| **Estilos** | Tailwind CSS 3, PostCSS, Autoprefixer | Diseño dark/cyber responsivo (`sbg-*`, `brand-*`) |
| **Bundler & Build** | Vite 5, `vite-plugin-compression` | HMR, code splitting, compresión dual Gzip y Brotli (.br) |
| **Tipografía & Assets** | Inter, JetBrains Mono, Lucide React | Fuentes variables locales y set de iconos SVG |
| **Interactividad** | `canvas-confetti` | Feedback visual al completar metas en la checklist |
| **Infraestructura** | Docker, Docker Compose, Vercel | Despliegue estático con headers de caché inmutable |

---

## Inicio Rápido

### Local (Node.js)

```bash
cd frontend
npm install
npm run dev        # Dev server: http://localhost:5173
npm run build      # Build de producción en /dist
npm run preview    # Previsualizar build
```

### Docker

```bash
# Desde la raíz del repositorio
docker compose -f docker/docker-compose.yml up --build -d
docker compose -f docker/docker-compose.yml down
```

---

## Comunidad y Enlaces

- 💬 **WhatsApp**: [Comunidad Oficial AWS SBG UG](https://chat.whatsapp.com/G4YlE4Y7O7A9Zg8m0v1r2s)
- 📅 **Meetup**: [AWS User Group Ecuador](https://www.meetup.com/aws-user-group-guayaquil/)
- 💼 **LinkedIn**: [AWS Student Builder Group UG](https://www.linkedin.com/company/aws-sbg-ug/)
- 📸 **Instagram / TikTok**: `@aws.sbg.ug`
