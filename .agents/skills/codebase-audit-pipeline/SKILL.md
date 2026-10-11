---
name: codebase-audit-pipeline
description: >-
  Pipeline especializado de auditoría para builderCenterAWS que evalúa tres dimensiones críticas del código:
  1) Consistencia y flujo de datos (src/data vs UI/páginas),
  2) Arquitectura de estilos, reducción de CSS hardcodeado y tokenización semántica Tailwind,
  3) Calidad de código, normalización de alias, modularización (SoC), accesibilidad (a11y) y eliminación de código muerto.
---

# Codebase Audit & Refactoring Pipeline

Esta skill define el procedimiento estandarizado para auditar, refactorizar y mantener la alta calidad de código en la plataforma **AWS Student Builder Group (UG)** (`builderCenterAWS`).

---

## 1. Dimensión 1: Auditoría de Flujo y Coherencia de Datos (`data-audit`)

### Objetivo
Garantizar que toda la información declarada en `frontend/src/data/` se consuma con exactitud y propósito en los componentes y páginas React, previniendo datos huérfanos, inconsistencias de contenido y propiedades ignoradas.

### Protocolo de Auditoría
1. **Inspección de Exportaciones**:
   - Verificar que todo archivo en `frontend/src/data/*.js` esté re-exportado en `frontend/src/data/index.js`.
   - Contrastar cada constante exportada (`CORE_TEAM_MEMBERS`, `INITIAL_BADGES`, `ORGANIZED_EVENTS`, etc.) contra las importaciones activas en `src/components/` y `src/pages/`.
   - Identificar constantes no consumidas (ej. filtros no vinculados a estado).
2. **Auditoría de Propiedades Objeto por Objeto**:
   - Comparar las llaves de cada elemento del array contra el desestructurado en JSX.
   - Detectar propiedades ricas silenciadas (ej. `skills` en insignias, `type`, `modality` y `tags` en eventos, `roleBadge` en equipo, `tip` y `subtitle` en líneas de tiempo).
   - Identificar valores placeholders visibles que degradan la experiencia (ej. `bio: 'None'`, roles no acordes, enlaces sin slug a homepages genéricas).
3. **Reglas de Corrección**:
   - Si un dato aporta valor educativo/visual al usuario, añadir el elemento UI correspondiente (badge, tag, subtítulo, tooltip).
   - Si un dato es obsoleto o residual de una versión previa, eliminarlo de la colección para mantener `src/data/` esbelto y veraz.

---

## 2. Dimensión 2: Arquitectura y Abstracción de Estilos (`styles-refactor`)

### Objetivo
Erradicar clases arbitrarias hardcodeadas (`[#0F47AD]`, `#08265E`, `#ff9900`), eliminar la duplicación de funciones de cálculo de color (`tint()`), y adoptar una **Estrategia Híbrida Inteligente** de estilos.

### Principios Arquitectónicos
1. **Completitud del Design System en `tailwind.config.js`**:
   - Todo color institucional debe registrarse en la paleta semántica (`colors.sbg` o `colors.aws`).
   - Evitar `text-[#0F47AD]` en JSX; usar `text-sbg-blue`.
   - Registrar keyframes y animaciones transversales en `theme.extend.keyframes` y `theme.extend.animation`.
2. **Abstracción en `src/index.css` (`@layer components`)**:
   - Identificar cadenas de Tailwind de más de 20 clases repetidas en múltiples archivos.
   - Abstraerlas en clases semánticas reutilizables con `@apply`:
     - `.sbg-btn-primary`, `.sbg-btn-secondary`, `.sbg-btn-outline`
     - `.sbg-card-base`, `.sbg-card-interactive`
     - `.sbg-modal-backdrop`, `.sbg-modal-panel`
     - `.sbg-badge-pill`, `.sbg-chip-badge`
3. **Centralización de Dinamismo Cromático (`src/utils/styleUtils.js`)**:
   - Prohibido duplicar `color-mix(in srgb, ...)` en componentes.
   - Centralizar en una utilidad única `getAccentVariables(accentHex)` que exponga `--card-accent` o `--accent-glow` consumible desde CSS.
4. **Preservación Utility-First en JSX**:
   - Mantener clases de espaciado y layout locales (`flex`, `grid`, `gap-*`, `p-*`, `m-*`, `max-w-*`) directamente en JSX para no perder la flexibilidad y agilidad de Tailwind.

---

## 3. Dimensión 3: Buenas Prácticas, Arquitectura y a11y (`architecture-review`)

### Objetivo
Mantener el código limpio, desacoplado, modular, accesible y consistente en toda la estructura del proyecto.

### Checklist de Calidad
1. **Normalización de Importaciones y Alias**:
   - Respetar los alias declarados en `vite.config.js` y `jsconfig.json`:
     - `@data` para datos estructurados (vía barril central).
     - `@hooks` para custom hooks (vía barril `src/hooks/index.js`).
     - `@icons` para iconografía SVG personalizada.
     - `@components` para componentes compartidos y de sección.
   - Prohibir rutas relativas profundas (`../../`) y bypasses largos (`@/components/icons/...`).
2. **Separación de Responsabilidades (SoC) y Custom Hooks**:
   - Extraer lógica de control de modales (`Escape`, scroll-lock) a `useModal()`.
   - Extraer lógica de carruseles, índices circulares y swipe táctil a `useCarousel()` y `useSwipe()`.
   - Extraer operaciones de clipboard y timers a `useClipboard()`.
3. **Modularización de Componentes Monolíticos**:
   - Todo componente que supere 150-200 líneas debe ser evaluado para división atómica:
     - `EventCard.jsx`: separar la tarjeta del modal/collage (`EventGalleryModal.jsx`).
     - `ContactSection.jsx`: separar en tarjetas por dominio (redes, campus FCMF, comunidad WhatsApp).
     - `Sidebar.jsx`: separar la navegación colapsada en un subcomponente dedicado.
4. **Accesibilidad (a11y) y Estándares Web**:
   - Todo elemento con `onClick` debe ser un `<button type="button">` o tener `role="button"` + `tabIndex={0}` + soporte para teclado (`Enter`/`Espacio`).
   - Disparadores de menú y desplegables deben contar con `aria-expanded`, `aria-controls` y `aria-haspopup`.
   - Los conjuntos de filtros deben estructurarse con `role="tablist"` y `role="tab"`.
   - Los enlaces que abran en nueva pestaña (`target="_blank"`) deben indicar su comportamiento de forma accesible.
5. **Eliminación Segura de Código Muerto (Dead Code)**:
   - Limpiar componentes y secciones que hayan quedado huérfanos tras refactorizaciones previas, verificando que ninguna ruta activa dependa de ellos.
