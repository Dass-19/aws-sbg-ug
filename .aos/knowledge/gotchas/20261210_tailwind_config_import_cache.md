---
title: "Tailwind no ve tokens nuevos de constants/colors.js con el dev server abierto"
severity: low
date: 2026-12-10
status: open
tags: [frontend, tailwind, vite, design-tokens]
---

# Problema
`tailwind.config.js` importa la paleta de `src/constants/colors.js` (Plan 006). Tailwind recarga el config al
cambiarlo, pero el módulo importado queda en la caché de Node: si se agregan colores en `colors.js`
(p. ej. `BUILDER.PAPER`), `vite` en marcha no genera las clases nuevas (`bg-builder-paper`, `bg-builder-green`)
y la página sale sin esos fondos. `npm run build` sí las genera.

# Resolución / Regla operativa
Después de tocar `src/constants/colors.js`, reiniciar `npm run dev`. Para comprobarlo:
`grep bg-builder-paper dist/assets/index-*.css` tras un build.
