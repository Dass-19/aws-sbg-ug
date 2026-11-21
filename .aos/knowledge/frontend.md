# Frontend Standards — clubUG (AWS SBG UG Portal & Hackathon)

> Referencias: [TRD 001](.aos/specs/001-hackathon-management-platform.trd.md) y skill `page-aws-design`.

## Stack y estructura
- **Framework**: React 18 + React Router DOM 7 + Vite 5 + Tailwind CSS 3 (`frontend/`).
- **Separación de datos y vista**: Todo contenido estático, navegación, catálogos AWS/tecnologías y utilidades de formato de evento viven en `frontend/src/data/` (`navigationData.js`, `hackathonData.js`, etc.) y las rutas centralizadas en `frontend/src/constants/routes.js`.
- **Sistema visual (`page-aws-design`)**: Lienzo claro blanco, acento activo `#08265E`, azul primario `#0F47AD`, chip oficial AWS `#161d26` / `#42b4ff`, tipografía Inter + JetBrains Mono.

## Cliente HTTP, sesión y RBAC en UI
- **Cliente API**: `frontend/src/services/hackathonApi.js` usa `VITE_API_BASE_URL` en desarrollo y rutas relativas en build de producción (`CloudFront` enruta `/api/*` a Lambda). Resuelve el token fresco mediante `auth.currentUser.getIdToken()` y realiza un reintento único con `getIdToken(true)` ante HTTP `401`.
- **Contexto de autenticación**: `frontend/src/context/AuthContext.jsx` se suscribe a `onIdTokenChanged` (mantiene `tokenRef` actualizado en rotaciones de 60 min sin re-disparar `useEffect([token])` en formularios activos). Las sesiones Sandbox (`sbg_dev_session`) existen exclusivamente bajo `import.meta.env.DEV`.
- **Control de acceso visual**:
  - `frontend/src/components/auth/RoleRoute.jsx` protege rutas por rol (`organizer`/`admin`, `judge`/`organizer`/`admin`) y redirige a `/` con Toast global (`role="status" aria-live="polite"`) si el usuario no tiene permiso.
  - `Sidebar.jsx` filtra los módulos del Hackathon según el rol activo (visitantes y hackers no ven accesos de Jurado/Staff).

## Reglas de calidad, accesibilidad y entrega
- **Temática AWS-only**: Las entregas del Hackathon declaran únicamente servicios AWS y tecnologías utilizadas (`parseStackSelection` / `serializeStackSelection`); prohibido contenido multicloud o enunciados reales del reto en `frontend/src/` y `frontend/dist/`.
- **Sin datos mock en vistas operativas**: `HackathonStagePage.jsx`, `HackathonEvaluationPage.jsx` y `HackathonJudgesStatusPage.jsx` muestran estados reales de carga, error con botón *Reintentar* y estados vacíos (`Puesto desierto`, `Aún no hay entregas para calificar`).
- **A11y y UX**: Diálogos con `role="dialog"`, `aria-modal="true"`, `aria-labelledby` y cierre con `Escape`; tablas con `<caption>` y `scope="col"`; validación cliente previa a abrir modales de confirmación; limpieza de timers y `requestAnimationFrame` al desmontar.
- **Verificación**: `npm --prefix frontend run build` (`aos verify`) y `live-verify` con `playwright-cli` tras cambios de UI.
