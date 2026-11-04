# Plan de Implementación: Rutas Dedicadas por Módulo y Optimización del Sidebar

## [Goal Description]
Refactorizar la arquitectura de navegación de la aplicación para que cada módulo y submódulo resida en su propia ruta real declarativa (`/`, `/nosotros`, `/legado`, `/eventos`, `/galeria`, `/badges`, `/rewards/*`) utilizando **React Router DOM**, y resolver el retraso (lag de reflow) que experimenta el contenido principal al plegar y desplegar el Sidebar.

---

## User Review Required

> [!IMPORTANT]
> **Adopción de React Router DOM (`react-router-dom`)**:
> - Instalación de `react-router-dom` como dependencia central de enrutamiento.
> - Sustitución del estado manual de vistas por componentes `<Routes>`, `<Route>`, `<NavLink>` y `<Outlet>`.
> - Enlaces limpios y directos compartibles para cada sección de la comunidad y del módulo de recompensas.

> [!NOTE]
> **Solución al Lag de Plegado del Sidebar**:
> - Se reemplaza la directiva global `transition-all duration-300` (que provocaba recálculos continuos de layout en todo el DOM) por una transición específica y acelerada por hardware: `transition-[width] duration-200 ease-in-out`.
> - El contenedor principal de contenido se optimiza con `min-w-0 flex-1 overflow-x-hidden` para que el ancho se ajuste instantáneamente y en perfecta sincronía con el Sidebar.

---

## Mapa de Rutas (Architecture Routing Tree)

```mermaid
flowchart TD
    App[BrowserRouter / AppLayout]
    
    subgraph RutasComunidad [Portal de la Comunidad]
        RHome["/ ➔ Inicio Comunidad (Hero + Métricas + Resumen)"]
        RAbout["/nosotros ➔ Sobre Nosotros & 4 Pilares"]
        RLegacy["/legado ➔ Origen Cloud Clubs & Traspaso de Posta"]
        REvents["/eventos ➔ Eventos (Organizados vs Apoyo Logístico)"]
        RGallery["/galeria ➔ Galería de Fotos (Bento/Masonry + Lightbox)"]
        RBadges["/badges ➔ Badges & Insignias (Showcase + Subida)"]
    end

    subgraph RutasRewards [Módulo Student Rewards]
        RRewards["/rewards ➔ Resumen Beneficios $30 + 12M"]
        RVerify["/rewards/verificacion ➔ Pasos SheerID"]
        RRedeem["/rewards/canje ➔ Guía de Canje (Capturas)"]
        RChecklist["/rewards/checklist ➔ Checklist Interactiva"]
        RCourses["/rewards/cursos ➔ Cursos Recomendados"]
        RFaq["/rewards/faq ➔ Preguntas Frecuentes"]
    end

    App --> RutasComunidad
    App --> RutasRewards
```

---

## Proposed Changes

### 1. Dependencias (`frontend/package.json`)
- [x] Instalar `react-router-dom` ejecutando `npm install react-router-dom`.

---

### 2. Capa de Navegación y Rutas (`frontend/src/data/navigationData.js`)
- [x] Actualizar `STANDALONE_NAV_ITEMS` y `NAV_MODULES` con `path` absolutos para cada módulo.

---

### 3. Optimización del Sidebar y Layout (`frontend/src/components/layout/`)
- [x] `Sidebar.jsx`: Transición específica `transition-[width] duration-200 ease-in-out` sin reflow lag.
- [x] `SidebarNavItems.jsx` & `SidebarFlyout.jsx`: Uso de `<NavLink to={path}>` con matching activo automático.
- [x] `AppLayout.jsx`: Integración de `<ScrollToTop>` y contenedor con ajuste instantáneo sin lag.
- [x] `ScrollToTop.jsx`: Utilidad de scroll reactivo al cambiar de ruta.

---

### 4. Vistas / Páginas Dedicadas (`frontend/src/pages/`)
- [x] `HomePage.jsx`
- [x] `AboutPage.jsx`
- [x] `LegacyPage.jsx`
- [x] `EventsPage.jsx`
- [x] `GalleryPage.jsx`
- [x] `BadgesPage.jsx`
- [x] `RewardsOverviewPage.jsx`
- [x] `VerificationPage.jsx`
- [x] `RedemptionPage.jsx`
- [x] `ChecklistPage.jsx`
- [x] `CoursesPage.jsx`
- [x] `FaqPage.jsx`
- [x] `NotFoundPage.jsx`
- [x] `index.js` (Barril de exportación)

---

### 5. Configuración de Enrutador Raíz (`frontend/src/App.jsx`)
- [x] Configuración de `<BrowserRouter>` y árbol completo de `<Routes>`.
- [x] Configuración de alias `@pages` en `vite.config.js` y `jsconfig.json`.

---

## Verification Plan

### Automated Verification
```bash
cd frontend
npm run build
```
- [x] Compilación exitosa en 17.77s con 1721 módulos transformados sin advertencias ni errores.
