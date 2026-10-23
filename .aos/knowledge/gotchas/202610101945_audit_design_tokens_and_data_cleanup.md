---
id: 202610101945
title: Tokenización Semántica, Clases Base de Tailwind y Depuración de Datos
severity: low
tags: [tailwind, css-architecture, data-cleanup, a11y, dead-code]
---

# Síntoma
1. Proliferación de más de 85 clases arbitrarias `text-[#0F47AD]`, `bg-[#0F47AD]/10`, etc. repartidas en los componentes.
2. Inconsistencias al intentar compilar clases de Tailwind v4 no soportadas en Tailwind CSS v3 (`shadow-2xs`, `animate-in`).
3. Campos del modelo de datos no deseados en la interfaz (`type`, `tags` en eventos, `subtitle`, `tip` en hitos del club, `badge` en miembros del equipo y beneficios).
4. Duplicación de lógica de modales, carruseles y copiado al portapapeles directamente en componentes de presentación.

# Causa Raíz
- **Clases arbitrarias vs Tokens**: No se habían registrado tokens para colores de contraste (`sbg.blueDarker`), marcas asociadas (`aws.orange`, `aws.dark`) ni redes sociales en `tailwind.config.js`.
- **Clases de plugins no instalados**: Utilidades como `animate-in` pertenecen a `tailwindcss-animate`, no presente en las dependencias. En su lugar se deben utilizar transiciones estándar (`transition-opacity`, `transition-all`).
- **Modelo de datos con campos obsoletos o sobrediseñados**: Se definían propiedades no utilizadas que ensuciaban los archivos de datos e inducían a error sobre qué se muestra en la interfaz.

# Resolución
1. Registrar tokens semánticos en `frontend/tailwind.config.js` (`aws`, `social`, `sbg.blueDarker`).
2. Abstraer clases compuestas en `frontend/src/index.css` bajo `@layer components` (`.sbg-card-accent`, `.sbg-btn-primary`, `.sbg-btn-honors`, `.sbg-modal-panel`).
3. Depurar campos huérfanos de `eventsData.js` (`type`, `tags`), `cloudClubsData.js` (`subtitle`, `tip`), `teamData.js` (`badge`) y `benefitsData.js` (`badge`).
4. Extraer custom hooks reutilizables (`useModal`, `useCarousel`, `useClipboard`) en `frontend/src/hooks/`.
5. Purgar definitivamente carpetas y componentes obsoletos (`Hero/`, `CommunityFooter.jsx`, `VerificationSteps/`, `RewardsModuleView.jsx`).

# Prevención
- Consultar siempre `tailwind.config.js` antes de escribir valores hexadecimales arbitrarios `[#...]`.
- No asumir utilidades de Tailwind v4 ni plugins externos (`tailwindcss-animate`) a menos que estén formalmente instalados en `package.json`.
- Si un dato no se renderiza intencionalmente en la interfaz, retirarlo del modelo en lugar de dejarlo huérfano.
