---
id: 202612241330
type: skill-spec
status: evergreen
cost: on-demand
name: "clubug-conventions"
description: "Arquitectura, stack, alias, comandos Docker/Vite y convenciones UI/rendimiento de builder-center-aws-ug (clubUG). Cárgalo al editar frontend, rutas, estilos o deploy."
runtime: agent
entrypoint: "instrucciones de referencia (sin comando)"
created: 2026-12-24
---

# Convenciones de clubUG (`builder-center-aws-ug`)

Portal oficial del **AWS Student Builder Group at Universidad de Guayaquil (AWS SBG at UG)**. Guía a estudiantes y miembros en la obtención y canje de beneficios AWS (GitHub Student Pack, AWS Educate, Builder Center, cursos y certificaciones).

## Stack Tecnológico

| Categoría | Tecnología / Librería | Propósito |
| :--- | :--- | :--- |
| Frontend | React 18, React Router DOM 6/7 | Componentes UI y rutas declarativas |
| Bundler | Vite 5, `vite-plugin-compression` | Build rápido con Gzip + Brotli |
| Estilos | Tailwind CSS 3, PostCSS, Autoprefixer | Paleta dark/cyber (`sbg-*`, `brand-*`) |
| Iconos / FX | `lucide-react`, SVG propios, `canvas-confetti` | Iconografía y feedback en checklist |
| Infra | Docker, Docker Compose, Vercel | Contenedor `node:20-alpine` y hosting estático |

## Estructura

- `docker/`: `.dockerignore`, `Dockerfile` (`node:20-alpine`), `docker-compose.yml` (`context: ..`).
- `frontend/public/`: logos, capturas de guía, favicon.
- `frontend/src/components/`: `icons/`, `layout/` (`Navbar`, `Footer`, `SkipLink`), `sections/` (`Hero`, `Benefits`, `Checklist`, `Courses`, `Faq`), `ui/` (`SectionHeader`), `ErrorBoundary.jsx`, `index.js`.
- `frontend/src/data/`: contenido y datos estáticos separados de la vista.
- `frontend/src/hooks/`: `useLocalStorage`, `useScrollThreshold`.
- `vercel.json`: rutas y cabeceras `Cache-Control`.

## Alias (`frontend/vite.config.js` y `frontend/jsconfig.json`)
- `@` → `./src`
- `@components` → `./src/components`
- `@data` → `./src/data`
- `@hooks` → `./src/hooks`
- `@icons` → `./src/components/icons`

## Comandos

```bash
cd frontend && npm install && npm run dev   # Desarrollo (host 0.0.0.0)
npm --prefix frontend run build             # Producción (frontend/dist/)
npm --prefix frontend run preview           # Previsualización local
docker compose -f docker/docker-compose.yml up --build
docker compose -f docker/docker-compose.yml down
```

## Convenciones
1. **Datos separados de vista**: textos, enlaces y estructuras viven en `frontend/src/data/`.
2. **Barriles `index.js`**: componentes agrupados por módulo con export barril.
3. **Persistencia síncrona**: checklist y estado del sidebar leen `localStorage` en el montaje inicial para evitar parpadeos.
4. **Sidebar viewport lock**: en desktop permanece fijo (`sticky top-0 h-screen`) con scroll independiente.
5. **Accesibilidad**: `SkipLink`, atributos `aria-*` y etiquetas semánticas (`<main>`, `<section>`, `<nav>`, `<footer>`).
6. **Rendimiento y carga**:
   - Paleta semántica `sbg-*`, `brand-*`.
   - Compresión dual Gzip + Brotli (`vite-plugin-compression`).
   - Caché inmutable en `vercel.json` para assets y revalidación para imágenes.
   - `HomePage` con carga síncrona (`eager`) e imágenes principales con `fetchpriority="high"` (FCP/LCP).
   - `ScrollToTopButton` flotante con umbral pasivo de scroll.
   - Página `/404` aislada sin menús, con alias en español (`/equipo`, `/beneficios`, `/eventos`, `/contacto`).
   - `FloatingAwsIcons` multidireccionales contenidos en el viewport.
