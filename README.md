# Builder Center AWS UG

Plataforma web informativa e interactiva orientada a la comunidad AWS User Group (Universidad de Guayaquil). Proporciona flujos guiados para la verificación académica, obtención de beneficios estudiantiles (GitHub Student Developer Pack, AWS Educate, AWS Builder Center), catálogo de cursos y seguimiento de progreso mediante checklist interactiva.

---

## Arquitectura del Repositorio

El repositorio implementa una estructura desacoplada con separación clara entre código cliente, contenedores y directivas operativas:

```text
builderCenterAWS/
├── .aos/                       # Configuración, contratos y memoria de DASS-AOS
├── docker/                     # Infraestructura de containerización
│   ├── .dockerignore           # Exclusiones de contexto para el build de Docker
│   ├── Dockerfile              # Imagen basada en node:20-alpine
│   └── docker-compose.yml      # Definición de servicios locales y mapeo de volúmenes
├── frontend/                   # Aplicación Single Page Application (SPA)
│   ├── public/                 # Activos estáticos públicos (imágenes, favicons, manifest)
│   ├── src/
│   │   ├── components/         # Componentes organizados por dominio
│   │   │   ├── icons/          # Iconografía SVG personalizada
│   │   │   ├── layout/         # Componentes estructurales (Navbar, Footer, SkipLink)
│   │   │   ├── sections/       # Secciones modulares de la interfaz
│   │   │   │   ├── Benefits/
│   │   │   │   ├── Checklist/
│   │   │   │   ├── Courses/
│   │   │   │   ├── Faq/
│   │   │   │   ├── Hero/
│   │   │   │   ├── RedemptionGuide/
│   │   │   │   └── VerificationSteps/
│   │   │   ├── ui/             # Primitivas UI reutilizables
│   │   │   ├── ErrorBoundary.jsx # Límite de captura de errores de React
│   │   │   └── index.js        # Punto de exportación centralizado (barrel)
│   │   ├── data/               # Modelos de datos estáticos desacoplados de la vista
│   │   ├── hooks/              # Custom React hooks (useLocalStorage, useScrollThreshold)
│   │   ├── App.jsx             # Componente raíz ensamblador
│   │   ├── index.css           # Directivas Tailwind, patrones de fondo y animación de íconos flotantes
│   │   └── main.jsx            # Punto de entrada de la aplicación
│   ├── index.html              # Entry point HTML para Vite
│   ├── jsconfig.json           # Definición de path aliases
│   ├── package.json            # Manifiesto de dependencias y scripts
│   ├── postcss.config.js       # Configuración de PostCSS
│   ├── tailwind.config.js      # Configuración de tokens de diseño y tema
│   ├── vercel.json             # Reglas de enrutamiento y seguridad para despliegues
│   └── vite.config.js          # Configuración del bundler Vite y resolución de rutas
├── vercel.json                 # Configuración raíz de build y salida para Vercel
├── AGENTS.md                   # Directivas para agentes de IA
├── CLAUDE.md                   # Instrucciones específicas para Claude Code
└── GEMINI.md                   # Instrucciones específicas para Gemini / Antigravity
```

---

## Stack Tecnológico

| Componente | Tecnología | Versión | Rol en el Sistema |
| :--- | :--- | :--- | :--- |
| **Core UI** | React | 18.3.1 | Renderizado declarativo y gestión de estado |
| **Tooling & Bundler** | Vite | 5.4.11 | Dev server HMR y empaquetado para producción |
| **Estilos** | Tailwind CSS | 3.4.17 | Sistema de diseño basado en clases utilitarias |
| **Procesamiento CSS** | PostCSS / Autoprefixer | 8.4.49 / 10.4.20 | Prefijado y optimización de hojas de estilo |
| **Iconografía** | Lucide React | 0.475.0 | Biblioteca de iconos vectoriales |
| **Animación** | Canvas Confetti | 1.9.4 | Efectos visuales de completitud de tareas |
| **Contenedores** | Docker / Compose | - | Entorno de ejecución reproducible |

---

## Configuración y Ejecución

### Prerrequisitos
- Node.js >= 20.x
- npm >= 10.x
- (Opcional) Docker y Docker Compose

### Entorno Local (Node.js)

1. Ingresar al directorio del frontend:
   ```bash
   cd frontend
   ```

2. Instalar dependencias:
   ```bash
   npm install
   ```

3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   La aplicación se expondrá en `http://localhost:5173`.

4. Generar build de producción:
   ```bash
   npm run build
   ```
   Los artefactos estáticos compilados se ubicarán en `frontend/dist/`.

5. Previsualizar el build de producción:
   ```bash
   npm run preview
   ```

---

### Entorno Contenedorizado (Docker)

La configuración de Docker permite levantar el entorno local sin requerir Node.js instalado en el host:

- **Iniciar servicio con reconstrucción:**
  ```bash
  docker compose -f docker/docker-compose.yml up --build
  ```

- **Iniciar en segundo plano (detached):**
  ```bash
  docker compose -f docker/docker-compose.yml up -d
  ```

- **Detener servicios:**
  ```bash
  docker compose -f docker/docker-compose.yml down
  ```

---

## Path Aliases

El proyecto utiliza alias de importación definidos en `frontend/vite.config.js` y `frontend/jsconfig.json`:

| Alias | Ruta Destino | Propósito |
| :--- | :--- | :--- |
| `@` | `src/` | Raíz del código fuente |
| `@components` | `src/components/` | Componentes de la interfaz |
| `@data` | `src/data/` | Datos estáticos y catálogos |
| `@hooks` | `src/hooks/` | Custom hooks reutilizables |
| `@icons` | `src/components/icons/` | Iconos SVG personalizados |

---

## Convenciones de Desarrollo

1. **Desacoplamiento Datos-Vista:**
   Todo contenido textual, enlaces externos, listados de cursos y pasos de guías deben residir exclusivamente en `frontend/src/data/`. Los componentes de `frontend/src/components/` deben ser estrictamente presentacionales o contener únicamente lógica de interacción UI.

2. **Estructura de Componentes en Barril (Barrel Pattern):**
   Cada módulo de sección o layout debe encapsular sus subcomponentes dentro de su respectivo directorio y exponerlos mediante un `index.js` para mantener importaciones limpias.

3. **Persistencia de Estado de Usuario:**
   El progreso de la checklist interactiva se almacena en el almacenamiento local del navegador mediante el hook `useLocalStorage`, garantizando persistencia entre sesiones sin depender de backend.

4. **Sistema Visual SBG:**
   El diseño sigue la skill `sbg-handbook-design` (`.aos/skills/specs/sbg-handbook-design.md`): paleta de marca `sbg-*` en `tailwind.config.js` (verde, azul, morado, rosa, naranja; texto oscuro `sbg-onAccent` sobre acentos sólidos), números de pasos en bloque sólido, sobretítulos como línea de código (`SectionHeader` acepta `code={{ lang, line }}`) e íconos de servicios AWS flotando en el fondo (`FloatingAwsIcons`, datos en `src/data/awsIconsData.js`, Simple Icons CC0).

5. **Accesibilidad y Estándares Web:**
   Se implementa el componente `SkipLink` para navegación rápida por teclado, directivas `aria-*` en modales y menús interactivos, y encabezados de seguridad HTTP configurados en `vercel.json`.

---

## Despliegue en Producción

El proyecto está preparado para despliegue en plataformas estáticas (Vercel, AWS Amplify, CloudFront/S3):

- **Build Command:** `cd frontend && npm run build`
- **Output Directory:** `frontend/dist`
- **Single Page App Routing:** Redirección de todas las rutas no estáticas hacia `/index.html` definida en `vercel.json`.
