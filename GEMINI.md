# GEMINI.md — Instrucciones del Proyecto

<!-- DASS-AOS-MANAGED-START -->
# Instrucciones Gestionadas por DASS-AOS (v0.5.0 · generado 2026-10-08)

> **Raíz del Estado del Proyecto**: `.aos/`
> Todas las reglas, planes activos, contratos, decisiones y trampas (gotchas) se almacenan localmente en `.aos/`.

## Ciclo de Vida Obligatorio del Agente
1. **Inicio de Sesión (Session-Start)**: Ejecutar `aos refresh` (o `python -m dass_aos refresh`) para revisar gotchas recientes y el estado de memoria. Si tu herramienta tiene el hook nativo generado por `adapt-native`, ya se ejecuta solo.
2. **Pre-Tarea (Pre-Task)**: Consultar `.aos/plans/active/` para tomar la siguiente tarea atómica sin marcar. Revisar `.aos/contracts/` y consultar `codebase-memory` antes de modificar código.
3. **En Tarea (In-Task)**: Trabajar en fases atómicas. Nunca inventar endpoints ni esquemas de eventos que no estén formalmente declarados en `.aos/contracts/`.
4. **Post-Tarea (Post-Task)**: Ejecutar `aos verify` (linters/tests) y `aos scan` (Semgrep/Checkov). Marcar la tarea completada en el plan con `[x]`.

## Adaptación Nativa (ADR-004)
Si no existe `.aos/native/<tu-herramienta>.json` o `aos refresh` lo marca DESACTUALIZADO, ejecuta la skill `adapt-native` (`.aos/skills/specs/adapt-native.md`): genera tus subagentes, skills, hooks y MCP nativos desde `.aos/`.

## Roles Especializados Disponibles
`app-builder`, `architect`, `qa-tester`, `refactorer`, `reviewer`, `security-auditor`

## Skills y Comandos Principales Disponibles
`adapt-native`, `api-smoke-test`, `bootstrap-project`, `checkov-scan`, `generate-client`, `git-atomic-commit`, `init`, `memory-refresh`, `page-aws-design`, `plan`, `refresh`, `scan`, `semgrep-scan`, `sync`, `sync-agent-instructions`, `verify`

## Contratos y Codebase Memory
- **Contratos**: Consulta `.aos/contracts/http/`, `.aos/contracts/events/` y `.aos/contracts/schemas/`.
- **Codebase Memory**: Consulta el grafo estructural (`search_graph`/`query_graph`) antes de alterar arquitecturas cruzadas.
- **Trampas (Gotchas)**: Documenta nuevos aprendizajes y trampas en `.aos/knowledge/gotchas/<nombre>.md`.
- **Decisiones (ADRs)**: Cambios arquitectónicos transversales requieren un ADR bajo `.aos/decisions/`.
- **Roles de Agentes**: Consulta directivas y límites en `.aos/agents/<rol>.md`.
- **Ciclo de Vida (Hooks)**: Consulta especificaciones en `.aos/hooks/` (`session-start.md`, `pre-task.md`, `post-task.md`).
- **Skills y Herramientas**: Consulta especificaciones en `.aos/skills/specs/` y utilidades en `.aos/skills/bin/`.

## Directivas para Gemini / Antigravity
- Aprovecha activamente las herramientas MCP de codebase-memory.
- Sigue estrictamente las fases del plan activo sin saltar pasos de verificación.

## Aviso de Sincronización
No edites este bloque manualmente. Para resincronizar las instrucciones, ejecuta:
```bash
aos sync
```
<!-- DASS-AOS-MANAGED-END -->

## Notas personalizadas del proyecto

### 📌 Descripción General
**`builder-center-aws-ug`** es una aplicación web interactiva desarrollada para la comunidad **AWS User Group**. Su objetivo principal es guiar a estudiantes, desarrolladores y miembros de la comunidad en la obtención, verificación y canje de beneficios de AWS y programas asociados (GitHub Student Developer Pack, AWS Educate, AWS Builder Center, cursos recomendados y preparación para certificaciones).

---

### 🛠️ Stack Tecnológico

| Categoría | Tecnología / Librería | Propósito |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 (`react`, `react-dom`) | Arquitectura modular de componentes UI |
| **Build Tool & Dev Server** | Vite 5 (`@vitejs/plugin-react`) | Entorno de desarrollo rápido y bundling optimizado |
| **Estilos & Diseño** | Tailwind CSS 3, PostCSS, Autoprefixer | Diseño responsivo con paleta temática dark/cyber y efectos de glow (`sbg`, `brand`) |
| **Iconografía** | `lucide-react` & Custom SVG Icons | Iconos vectoriales consistentes y badges de redes sociales / AWS |
| **Interactividad** | `canvas-confetti` | Efectos visuales al completar metas en la checklist |
| **Contenedores & Despliegue** | Docker, Docker Compose, Vercel | Containerización local y despliegue estático |

---

### 📂 Arquitectura del Proyecto

```text
builderCenterAWS/
├── .aos/                       # Estado, contratos, roles, skills y hooks de DASS-AOS
├── docker/                     # Configuración y archivos de containerización
│   ├── .dockerignore           # Reglas de exclusión para el build de Docker
│   ├── Dockerfile              # Imagen Docker basada en node:20-alpine
│   └── docker-compose.yml      # Configuración de Docker Compose (context: ..)
├── frontend/                   # Aplicación Frontend React + Vite
│   ├── public/                 # Activos estáticos públicos (logos, capturas de guía, favicon)
│   ├── src/
│   │   ├── components/         # Componentes React organizados por dominio
│   │   │   ├── icons/          # Iconos SVG personalizados (AWS, Redes Sociales, etc.)
│   │   │   ├── layout/         # Componentes de estructura global (Navbar, Footer, SkipLink)
│   │   │   ├── sections/       # Secciones principales (Hero, Benefits, Checklist, Courses, Faq, etc.)
│   │   │   ├── ui/             # Componentes UI reutilizables (SectionHeader, etc.)
│   │   │   ├── ErrorBoundary.jsx
│   │   │   └── index.js        # Barril de exportación de componentes
│   │   ├── data/               # Separación de contenido y datos estáticos
│   │   ├── hooks/              # Custom Hooks reutilizables (useLocalStorage, useScrollThreshold)
│   │   ├── App.jsx             # Componente raíz ensamblador
│   │   ├── index.css           # Estilos globales y utilidades de patrones
│   │   └── main.jsx            # Punto de entrada de la aplicación
│   ├── index.html              # Punto de entrada de Vite
│   ├── jsconfig.json           # Configuración de alias de ruta (@, @components, etc.)
│   ├── package.json            # Dependencias y scripts del frontend
│   ├── postcss.config.js       # Configuración de PostCSS
│   ├── tailwind.config.js      # Configuración de temas y extensiones de Tailwind
│   └── vite.config.js          # Configuración de Vite y resolución de alias
└── vercel.json                 # Configuración de rutas y headers para Vercel
```

---

### ⚡ Alias de Importación Configurados (`frontend/vite.config.js` y `frontend/jsconfig.json`)

- `@` ➔ `./src`
- `@components` ➔ `./src/components`
- `@data` ➔ `./src/data`
- `@hooks` ➔ `./src/hooks`
- `@icons` ➔ `./src/components/icons`

---

### 🚀 Comandos Principales

#### Entorno Local Frontend
```bash
# Entrar a la carpeta frontend
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (con host 0.0.0.0)
npm run dev

# Construir para producción (genera carpeta frontend/dist/)
npm run build

# Previsualizar build de producción
npm run preview
```

#### Docker
```bash
# Construir e iniciar contenedor (desde la raíz)
docker compose -f docker/docker-compose.yml up --build

# Detener contenedores
docker compose -f docker/docker-compose.yml down
```

---

### 🎨 Convenciones y Buenas Prácticas

1. **Separación de Datos y Vista**: Mantener textos, enlaces y datos estructurados dentro del directorio `src/data/` para facilitar su actualización sin alterar la lógica de renderizado.
2. **Atomicidad y Barriles (`index.js`)**: Los componentes se estructuran en carpetas por módulo con su respectivo `index.js` para simplificar las importaciones.
3. **Persistencia Local y Sincronización Síncrona**: La checklist del usuario y el estado plegado/desplegado del sidebar persisten mediante `localStorage` de forma síncrona en el montaje inicial para evitar saltos o parpadeos de interfaz.
4. **Accesibilidad**: Utilizar `SkipLink` para navegación rápida por teclado, atributos `aria-*` adecuados y etiquetas semánticas (`<main>`, `<section>`, `<nav>`, `<footer>`).
5. **Estilos y Optimización de Carga**: 
   - Utilizar la paleta semántica (`sbg-*`, `brand-*`) definida en `tailwind.config.js`.
   - Compresión dual Gzip + Brotli con `vite-plugin-compression`.
   - Cabeceras de caché inmutable (`Cache-Control`) para assets y revalidación para imágenes en `vercel.json`.
   - Carga síncrona (`eager`) de la página de inicio `HomePage` para optimizar FCP y LCP sin esperas por chunks diferidos.
   - Botón flotante `ScrollToTopButton` en la esquina inferior derecha con umbral pasivo de scroll.
   - Página 404 aislada e inmersiva (`/404`) sin menús, con alias de rutas en español (`/equipo`, `/beneficios`, `/eventos`, `/contacto`).
   - Iconos flotantes de fondo multi-direccionales (`FloatingAwsIcons`) con desplazamiento diagonal, vertical y horizontal contenido dentro del viewport.
