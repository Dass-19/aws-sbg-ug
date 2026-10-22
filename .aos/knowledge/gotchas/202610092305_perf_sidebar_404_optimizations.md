---
id: 202610092305
title: Optimización de Core Web Vitals, Sidebar Sticky Viewport y Aislamiento 404
severity: medium
tags: [perf, lighthouse, sidebar, react-router, 404, floating-icons]
---

# Síntoma
1. En móvil, al abrir el cajón (drawer) del sidebar, los submódulos previamente colapsados parpadeaban desplegándose y replegándose bruscamente.
2. Al scrollear verticalmente páginas largas (como `/legacy`), el sidebar de escritorio scrolleaba junto con el contenido general en lugar de quedarse estático en la pantalla.
3. En la auditoría de Lighthouse, Speed Index y LCP se degradaban por doble viaje de red en la carga inicial y animaciones de opacidad diferidas.
4. Salían advertencias en la consola sobre `fetchPriority` en React y `link rel="preload"` no utilizado.
5. La página 404 contenía el sidebar general y mostraba una barra de scroll vertical innecesaria.
6. Algunos iconos flotantes de fondo AWS quedaban inmóviles o aparecían fuera del viewport.

# Causa Raíz
- **Sidebar Mobile Flash**: `useEffect` escuchaba `currentPath` y sobreescribía síncronamente el estado colapsado guardado en el montaje inicial.
- **Sidebar Desktop Scroll**: El contenedor exterior en `AppLayout` no tenía `sticky top-0 h-screen`, perdiendo el anclaje al viewport.
- **LCP / Speed Index**: `HomePage` estaba envuelto en `lazy()` y `<Suspense fallback={<PageLoader />}>`, obligando al navegador a mostrar un spinner y hacer una segunda petición de red. Además, el contenedor raíz tenía `animate-in fade-in` que retrasaba el render.
- **Console Warning**: React 18 no reconoce `fetchPriority` en camelCase (requiere `fetchpriority` en minúscula). El `<link rel="preload">` estático en `index.html` generaba advertencias cuando el usuario ingresaba a rutas secundarias.
- **404 Page**: Estaba envuelta por `AppLayout` y su espaciado vertical (`py-12`, `space-y-8`, `text-9xl`) excedía los 100vh.
- **Iconos Inmóviles**: Las variables CSS de desplazamiento en `index.css` para la animación horizontal no coincidían con las inyectadas por el SVG.

# Resolución
1. Restringir la autoexpansión del sidebar para ejecutarse exclusivamente cuando el usuario navega entre rutas (`prevPathRef.current !== currentPath`).
2. Fijar el contenedor del sidebar desktop con `sticky top-0 h-screen z-40` y su `<aside>` con `h-screen`.
3. Cargar `HomePage` de manera síncrona (`eager`) en `App.jsx`, retirando la animación de opacidad inicial en su contenedor raíz.
4. Corregir `fetchpriority="high"`, retirar el preload global de `index.html`, y añadir compresión dual Gzip + Brotli con cabeceras `Cache-Control: public, max-age=31536000, immutable`.
5. Extraer la ruta `/404` fuera de `AppLayout`, formatear el badge de error en sintaxis Python (`raise Http404(...)`), y reducir espaciados para ajuste perfecto sin scroll.
6. Añadir botón flotante `ScrollToTopButton` en la esquina inferior derecha activado pasivamente tras 380px de scroll.
7. Implementar animación multi-direccional en [FloatingAwsIcons.jsx](file:///c:/Users/H%20P/Desktop/Dass/projects/builderCenterAWS/frontend/src/components/ui/FloatingAwsIcons.jsx) (diagonal, vertical y horizontal) acotada estrictamente a los límites del viewport visible.

# Prevención
- No usar `lazy()` en la página de aterrizaje principal si se busca un FCP/LCP instantáneo.
- No precargar estáticamente imágenes con `<link rel="preload">` en el HTML de SPAs multi-ruta; usar `fetchpriority="high"` en la etiqueta `<img>` del componente correspondiente.
- Aislar vistas de error como `/404` fuera de los layouts estructurales para evitar menús rotos o barras de scroll artificiales.
