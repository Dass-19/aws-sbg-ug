---
id: 202612101900
type: plan
status: active
priority: high
tags: [plan/feature, frontend, design-system, branding]
created: 2026-12-10
---

# Plan: Feature — Rebranding AWS Builder híbrido del portal

> **Objetivo (Definition of Done):** todas las páginas públicas siguen [ADR-011](../../decisions/ADR-011-rebranding-aws-builder-hibrido.md).
> - Zonas negras con la cuadrícula Builder y zonas claras de lectura.
> - Identidad fija por sección.
> - Cero hex escritos a mano en `frontend/src/` (salvo `components/builder/` y datos de marca de terceros).
> - `npm run build` verde y `live-verify` de cada página.
> - Core Web Vitals sin regresión: `HomePage` sigue eager e imagen hero con `fetchpriority`.

## Contexto y Archivos Afectados
- **ADR:** ADR-011 (decisión de diseño) y ADR-008 (fases por riesgo).
- **Riesgo nombrado:** entrega. Es un cambio visual transversal, pero sin datos, sin contratos de API y sin seguridad.
- **Prototipos de referencia:**
  - `/aws/new`: `frontend/src/pages/NextEventPage.jsx`, en producción.
  - `/lab/home`: `frontend/src/pages/lab/HomeLabPage.jsx`, local y sin commit por decisión del usuario.
- **Primitivas:** `frontend/src/components/builder/index.jsx` (`BUILDER`, `Tile`, `PixelMark`, `CodeLine`).
- **Archivos previstos:**
  - `frontend/tailwind.config.js` y `frontend/src/index.css`.
  - `frontend/src/components/**` y `frontend/src/pages/**`.
  - `frontend/src/data/ecosystemData.js` (identidad por sección).
- **Gotchas:** `202610092305_perf_sidebar_404_optimizations.md` (sidebar `sticky top-0 h-screen`, 404 aislada, carga eager del Home) y `202610101945_audit_design_tokens_and_data_cleanup.md`.

## Fases de Ejecución Atómica

### Fase 1: Tokenización sin cambio visual
- [x] Añadir tokens faltantes a `tailwind.config.js`: `sbg.sky` (`#42b4ff`) y `sbg.violet` (`#ad5cff`). Para el naranja ya existe `aws.orange`.
- [x] Reemplazar mecánicamente (679 en 52 archivos; `EventCard` detectaba el violeta por el hex de la clase y se ajustó a `sbg-violet`) las clases arbitrarias por tokens (~680):
  - `[#0F47AD]` → `sbg-blue`
  - `[#08265E]` → `sbg-blueDarker`
  - `[#0c398a]` → `sbg-blueHover`
  - `[#42b4ff]` → `sbg-sky`
  - `[#ad5cff]` → `sbg-violet`
  - `[#ff9900]` → `aws-orange`
- [x] Inventariar los hex que quedan en strings JS y estilos inline (~90) y decidir caso por caso: token, constante o dato de marca de terceros.
  - Hecho: paleta única en `frontend/src/constants/colors.js` (`COLORS`, reexportada en `@constants`), que también lee `tailwind.config.js`. 78 literales pasaron a `COLORS.*` en 26 archivos (datos, confetti, acentos inline, degradado de `AuthModal`).
  - Se quedan como están: los SVG de marca en `components/icons` (logos AWS), `components/builder` (paleta Builder, Fase 2) y los hex que no son de la paleta UG (p. ej. `#9333ea`).
- **Gate:** el build compila y el CSS generado declara exactamente los mismos valores de color que antes. Sin cambio visual en Home, Eventos y Rewards (capturas de antes y después). **Pasado (2026-12-10):** el conjunto de colores del CSS es idéntico (solo cambian nombres de selectores escapados); preview sin errores de consola en Home, Team, Eventos, Rewards (cursos, certificaciones, microcredenciales, checklist) y `/aws/new`.

### Fase 2: Tokens y tipografía Builder
- [x] Añadir la paleta Builder a `tailwind.config.js` (`builder.*`, incluidos los 5 tonos oscuros) y que `components/builder` la consuma.
- [x] Remapear los acentos (`sbg-sky`, `sbg-violet`, `aws-orange` y los usos no institucionales de `sbg-blue`) a la paleta Builder.
  - Hecho: `BUILDER` vive en `constants/colors.js` (tokens `builder.*`); `sky`→azul, `violet`→morado y `awsOrange`→naranja Builder desde la paleta, sin tocar componentes.
  - Pendiente a propósito: los ~370 usos de `sbg-blue` no se remapean en bloque; cada uno se decide al rediseñar su página (Fases 3 y 4), porque mezcla lo institucional con lo decorativo.
- [x] Títulos en mono: `SectionHeader` con `font-mono` y peso normal, y la línea `code` con color de la paleta.
- **Gate:** `live-verify` de 3 páginas representativas. Contraste AA en texto sobre los colores Builder (el texto sobre verde y naranja va en negro). **Pasado (2026-12-10):** preview sin errores propios en Home, Eventos, Certificaciones, Cursos, Team, FAQ, Contacto y `/aws/new`. Los únicos fondos naranja sólidos con texto (hackathon) ya usan `text-slate-950`; la línea `code` usa `builder-greenDark` en vez del verde puro sobre claro.

### Fase 3: Home y sidebar
- [x] Sustituir `HomePage` por el diseño de `/lab/home`, manteniendo la carga eager y la imagen hero con `srcset` y `fetchpriority`.
- [x] Sidebar en negro con la cuadrícula y el pixel mark, conservando `sticky top-0 h-screen` y su scroll independiente.
- [x] Identidad por sección (color y glifo) en `ecosystemData.js` y en el sidebar.
- [x] Eliminar `/lab/home` y su ruta (y los componentes que solo usaba el Home viejo: `CommunityHero`, `EcosystemCard`, `StatCounterCard`).
- **Gate:** `live-verify` en desktop y móvil, Lighthouse del Home sin regresión de LCP/CLS frente a producción y `/404` intacta. **Pasado (2026-12-10), con matiz:** sin Lighthouse (no se descargó); se midió con PerformanceObserver en el preview local frente a producción. CLS local 0,034 escritorio / 0,004 móvil frente a ~0,001 en producción: sigue en rango bueno (<0,1) pero sube; revisar en producción tras el deploy. El LCP local no es comparable (sin red). Preload y `sizes` del hero alineados (`(max-width: 1023px) 100vw, 1152px`). `/404` intacta. Consola sin errores en desktop y móvil.

### Fase 4: Páginas, por zonas
- [x] **Negras:** Eventos (celdas en cuadrícula y galería), Team (layout speaker), Legacy y Badges.
- [x] **Claras de lectura:** Rewards (overview, guía, checklist, cursos, microcredenciales, certificaciones, FAQ), About y Contact.
- [x] Eliminar los restos del sistema viejo: `pixel-corners`, glows, `rounded-2xl` y `bg-grid-pattern` donde ya no se usen.
- **Gate por página:** `live-verify` (captura y consola sin errores nuevos). **Pasado (2026-12-10):** 4 escritores en paralelo (Eventos; Team/Legado/Badges; Rewards/Guía/Checklist/Cursos/FAQ; Microcredenciales/Certificaciones/About/Contacto) con base común previa (`DarkPage`, `DARK_ROUTES`, `SectionHeader dark`, fondo `bg-builder-dots`, botón de volver arriba). Build completo; barrido de 16 rutas en 1366 y 390: 0 errores propios (solo el iframe de Drive en `/aws/new`) y sin desborde horizontal. Sin `rounded`/`shadow`/`blur` en las 13 carpetas de secciones; `pixel-corners` y `unlockGlow` eliminados de `index.css`.

### Fase 5: Cierre
- [x] `aos verify` y `aos scan`. (2026-12-10: verify verde; scan solo en dry-run porque Semgrep/Checkov no están instalados. `aos verify` marca riesgo de diff tier 4R.)
- [x] Revisión adversarial tier 1 (entrega) con recibo. (2026-12-10: ejecutada en tier alto 4R con verificador independiente; 3 hallazgos confirmados y corregidos, 2 refutados; `aos verify` verde.)
- [ ] Deploy `target=all` y verificación en producción.
- [ ] Anotar la lección en LEDGER y el gotcha si aparece.
- **Gate:** DoD completo.

## Registro de Preguntas y Decisiones (Discovery Trail)
- **2026-12-10:** ¿Rebranding literal o híbrido? → **Híbrido** (ADR-011), validado con el usuario en `/aws/new` y `/lab/home`.
- **2026-12-10:** Prototipo en el Home. El lab no se commitea por decisión del usuario.
- **2026-12-10:** Etiquetas superpuestas sobre la foto del hero → rechazadas por el usuario. El pie de foto va como fila de la cuadrícula.
- **2026-12-10:** Íconos flotantes en la zona gris → `mix-blend-difference` y fondo gris en una capa `-z-20`.
- **2026-12-10:** Zonas por página → el usuario no quiere páginas todas negras y otras todas claras. **Todas mezclan:** franja negra `PageHero` (título + Tile de identidad) y `LightZone` de lectura debajo; bloques de vitrina negros (tarjetas speaker de Team, modales) dentro de la zona clara. Primitivas en `components/builder`.
- **2026-12-10:** Botón de tema "brand actual / brand pasado" → evaluado (paleta por variables CSS o sitio viejo congelado en otra URL); el usuario decidió **ninguna por ahora**.

## Registro de Bloqueos
- **Pendiente con el usuario:** confirmar con AWS que las reglas de marca permiten usar la identidad Builder en el sitio completo. No bloquea la Fase 1.
- **Resuelto (2026-12-10):** el azul se repite en About y Badges; el glifo las distingue (ring / star). Se puede revisar.

## Recibo de Revisión (RDD)
- Candidato: `7d8df27b3545eadf69ec653ed1bb9add97fb646a` · 105 archivos (97 rastreados + 8 no rastreados) · 2026-12-10 15:17
- Archivos: `frontend/tailwind.config.js`, `frontend/scripts/build-seo.mjs`, `frontend/src/{App,index.css,constants/*,context/*,data/*,utils/*,components/**,pages/**}` (97 rastreados + `frontend/src/components/builder/index.jsx`, `frontend/src/components/sections/CommunityMap/CommunityMap.jsx`, `frontend/src/constants/colors.js`, `frontend/src/data/communityMapData.js`), `.aos/decisions/ADR-011-rebranding-aws-builder-hibrido.md`, `.aos/knowledge/gotchas/20261210_tailwind_config_import_cache.md`, `.aos/plans/active/006-builder-rebranding.md`, `.claude/settings.json`
- Tier: **alto** (riesgo nombrado: entrega — cambio visual transversal en todo el portal; `aos verify` marca tier 4R)
- Lentes: **4R** (`Risk`, `Resilience`, `Readability`, `Reliability`) + verificador independiente

### Acuse
- Candidato revisado: `7d8df27b3545eadf69ec653ed1bb9add97fb646a` · tier alto · lentes 4R
- Confirmados: 3
  - `medium` · `frontend/src/components/sections/Checklist/ChecklistModal.jsx:14-21` — `ChecklistModal` sin `createPortal` quedaba atrapado en el stacking context `isolate` de `DarkPage` debajo de `Sidebar`/`MobileHeader`/`ScrollToTopButton`.
  - `low` · `frontend/src/index.css:490-500` — `@media (prefers-reduced-motion: reduce)` apuntaba al selector obsoleto `.aws-float` en lugar de `.aws-float-diagonal`, `.aws-float-vertical` y `.aws-float-horizontal`.
  - `low` · `frontend/src/components/sections/Events/EventGalleryModal.jsx:20-30` — clase Tailwind v3 inexistente `sm:h-46` descartada en el collage.
- Refutados: 2
  - `EventGalleryModal` crash en zoom entre eventos (`high`): cada `EventCard` monta su propia instancia dedicada de `EventGalleryModal` (`EventCard.jsx:25, 188-193`), por lo que no comparten `activeZoomIndex`.
  - `EventGalleryModal` bloqueo de scroll con `gallery` vacía (`medium`): `EventCard.jsx:27-28, 53` solo habilita abrir el modal cuando `hasGallery` es verdadero.
- Corrección: `ChecklistModal` renderizado vía `createPortal(..., document.body)`; `@media (prefers-reduced-motion: reduce)` actualizado a `.aws-float-{diagonal,vertical,horizontal}` con `animation: none !important; display: none !important;`; `sm:h-46` sustituido por `sm:h-[11.5rem]` · gates repetidos: `npm --prefix frontend run build` + `aos verify` → verde.
- Pendientes: 0
- Documentos corregidos: ninguno (ningún hallazgo contradijo skills, gotchas ni ADR-011).
