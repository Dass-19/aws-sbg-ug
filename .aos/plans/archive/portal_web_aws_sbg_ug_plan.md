# Plan de Implementación: Portal Web Oficial AWS SBG at UG

## [Goal Description]
Evolucionar la aplicación actual hacia el **Portal Web Oficial del AWS Student Builder Group at Universidad de Guayaquil (AWS SBG at UG)**. 
El portal adoptará una **paleta de colores moderna y distintiva basada en Cyan/Sky Blue (`#42b4ff`) y Azul Violáceo / Indigo Eléctrico (`#6366f1`, `#818cf8`, `#7c3aed`)** sobre fondo **Deep Navy Cyber (`#0b0f15`, `#0f141c`)**, sustituyendo los acentos naranjas por este tono azul-morado tecnológico. Se adoptará **únicamente la mecánica y comportamiento del Sidebar interactivo** (colapsable a 74px con popovers flyout flotantes, expandible a 272px con acordeones, y drawer en móviles).

La arquitectura se divide en dos módulos principales accesibles desde el Sidebar:
1. **Portal de la Comunidad:**
   - **Hero Oficial de la Comunidad:** Titular institucional, métricas en vivo y CTAs duales (Comunidad / Beneficios).
   - **Sobre Nosotros & 4 Pilares:** Misión institucional y tarjetas interactivas de pilares.
   - **Línea de Tiempo: Origen & Legado Cloud Clubs:** Historia del paso de posta del Capitán Fundador y evolución a SBG con nodos iluminados en Cyan e Indigo.
   - **Eventos:** Dos bloques visuales separados (*Nuestros Talleres & Workshops* vs. *Apoyo Logístico & AWS Community Day*).
   - **Galería de Fotos:** Grid Bento/Masonry interactivo con filtros por categoría y visualizador Lightbox con zoom.
   - **Badges & Insignias:** Showcase oficial de insignias y formulario de subida con persistencia local.
   - **Canales Oficiales:** Enlaces a WhatsApp, Meetup, LinkedIn, Instagram, TikTok y YouTube.
2. **Módulo de Student Rewards & Verificación:**
   - Todo el flujo actual de beneficios ($30 créditos + 12 meses Skill Builder), pasos con SheerID, guía de canje con capturas, checklist interactiva con confeti, cursos recomendados y FAQ.

---

## User Review Required

> [!IMPORTANT]
> **Paleta de Colores Renovada (Sky Blue + Indigo/Violáceo)**:
> - **Acento Primario**: Sky Blue (`#42b4ff`, `#38bdf8`) para enlaces, bordes iluminados y badges principales.
> - **Acento Secundario**: Azul Violáceo / Indigo (`#6366f1`, `#818cf8`, `#7c3aed`) en reemplazo del naranja, aportando un look cyber-tech prémium.
> - **Fondos & Superficies**: Deep Navy (`#0b0f15`), Dark Surface (`#161d26`, `#1c2430`) con bordes en `#253241`.
> - **Texturas**: Malla de fondo `bg-grid-pattern` y `bg-pixel-dots` con resplandores degradados azul-morados.
> - **Branding**: Logo chip oficial de AWS SBG UG adaptado con resplandor cyan/indigo.

> [!NOTE]
> **Navegación Fluida SPA**: Cambio de vistas instantáneo entre la vista de Comunidad y la de Student Rewards sin recargas de página, preservando el progreso de la checklist en `localStorage`.

> [!IMPORTANT]
> **Modularización Estricta y Uso Riguroso de Path Aliases**:
> - **Modularidad Absoluta (Barrel Pattern)**: Cada subdominio (`Sidebar`, `Events`, `Gallery`, `Badges`, `About`, `CloudClubsLegacy`, `RewardsModule`) tendrá su propio directorio encapsulado con su respectivo `index.js` de exportación.
> - **Cero Rutas Relativas Profundas (`../../`)**: Todos los imports deben utilizar exclusivamente los alias configurados:
>   - `@/` ➔ `src/`
>   - `@components/` (o `@components`) ➔ `src/components/`
>   - `@data/` (o `@data`) ➔ `src/data/`
>   - `@hooks/` (o `@hooks`) ➔ `src/hooks/`
>   - `@icons/` (o `@icons`) ➔ `src/components/icons/`
> - **Separación de Responsabilidades**: Cero datos quemados en los componentes JSX. Todo texto, catálogo, hito histórico o badge debe provenir de `@data`.

---

## Proposed Changes

### 1. Capa de Datos (`frontend/src/data/`)
- [x] `communityData.js` (Misión, visión, estadísticas de impacto, 4 pilares).
- [x] `cloudClubsData.js` (Línea de tiempo histórica y traspaso de la posta).
- [x] `eventsData.js` (Dos bloques: eventos organizados vs apoyo logístico).
- [x] `galleryData.js` (Fotos categorizadas con metadatos).
- [x] `badgesData.js` (Catálogo de insignias de Cloud Club, SBG y certificaciones).
- [x] `navigationData.js` (Navegación modular y standalone items).
- [x] `index.js` (Barril central de datos).

### 2. Layout y Sidebar (`frontend/src/components/layout/`)
- [x] `Sidebar/SidebarBrand.jsx`
- [x] `Sidebar/SidebarNavItems.jsx`
- [x] `Sidebar/SidebarFlyout.jsx`
- [x] `Sidebar/SidebarFooter.jsx`
- [x] `Sidebar/Sidebar.jsx`
- [x] `Sidebar/MobileHeader.jsx`
- [x] `AppLayout.jsx`

### 3. Secciones de la Comunidad (`frontend/src/components/sections/`)
- [x] `CommunityHero/CommunityHero.jsx`
- [x] `About/AboutSection.jsx`
- [x] `CloudClubsLegacy/CloudClubsLegacy.jsx`
- [x] `Events/EventsSection.jsx`
- [x] `Gallery/GallerySection.jsx`
- [x] `Badges/BadgesSection.jsx`
- [x] `RewardsModule/RewardsModuleView.jsx`

### 4. Ensamblaje y Configuración (`frontend/src/App.jsx` & `tailwind.config.js`)
- [x] `App.jsx` con soporte de vistas (`community` y `rewards`), scroll suave y deep links por hash.
- [x] Tokens de Tailwind (`sbg-indigo`, `glow-indigo`).

---

## Verification Plan

### Automated Verification
```bash
cd frontend
npm run build
```
- [x] Compilación exitosa en 9.68s con 1698 módulos transformados sin advertencias ni errores.
