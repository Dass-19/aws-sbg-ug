---
id: 202611210850
type: plan
status: completed
closed: 2026-11-22
priority: high
tags: [plan/feature, seo, aws, cloudfront, frontend]
created: 2026-11-21
---

# Plan: Optimización Integral de SEO en AWS (S3 + CloudFront + Vite SPA)

> **Objetivo (Definition of Done):**
> 1. Cualquier URL pública compartida en WhatsApp, LinkedIn, X/Twitter, Telegram o Discord muestra el `title`, `description`, `canonical` e imagen `og:image` (1200×630, <300 KB) propios de esa página sin depender de JS.
> 2. 100% de referencias SEO (HTML, OG, Twitter, `robots.txt`, `sitemap.xml`, `canonical`, `JSON-LD`) apuntan exclusivamente al dominio canónico `https://aws-sbg-ug.tech` (sin rastros de `cloud-community-ug.vercel.app` ni `vercel.json`).
> 3. CloudFront Function (`spa_rewrite.js`) sirve el HTML pre-generado de cada ruta pública, emite `301` real para alias en español y trailing slashes, y entrega `noindex, nofollow` en rutas privadas y `/404`.
> 4. Todas las páginas públicas tienen exactamente un `<h1>` semántico, datos estructurados JSON-LD válidos y `Cache-Control: no-cache` en todos los `*.html` tanto en CDK (`platform_stack.py`) como en GitHub Actions (`deploy-aws.yml`).

---

## Auditoría Completa (Estado Actual vs. Objetivo)

| Pilar SEO | Estado actual | Severidad | Corrección planificada |
| :--- | :--- | :---: | :--- |
| **Social previews / SPA** | `spa_rewrite.js` reescribe toda ruta a `/index.html`; bots sin JS siempre ven el mismo meta | Crítico | Pre-generar `dist/<ruta>/index.html` en build + ruteo en `spa_rewrite.js` |
| **Dominio canónico** | `index.html`, `robots.txt` y `sitemap.xml` apuntan a `cloud-community-ug.vercel.app` | Crítico | Migrar todo a `https://aws-sbg-ug.tech` y eliminar `vercel.json` |
| **Imagen Open Graph** | `aws_ug_banner.png` mide `1024×337` (ratio 3:1), pero `index.html` declara `1200×630` | Crítico | Crear `og-default.png` y `og-hackathon.png` reales de `1200×630` (<300 KB) |
| **`sitemap.xml`** | Solo 6 URLs, 5 son alias en español, `/cursos` da 404, faltan 10+ páginas públicas | Alto | Auto-generar `sitemap.xml` en build desde el catálogo único `seoData.js` |
| **`robots.txt` y `noindex`** | `Allow: /` sin excluir rutas autenticadas ni `/404` (riesgo de Soft 404) | Alto | Excluir rutas privadas en `robots.txt` + `noindex, nofollow` en HTML de privadas/404 |
| **Canonical & Redirects** | Sin `<link rel="canonical">`; alias en español usan redirect JS | Alto | `<link rel="canonical">` por ruta + HTTP `301` en CloudFront Edge |
| **Jerarquía `<h1>`** | 10 de 14 páginas públicas no tienen `<h1>` (`SectionHeader` usa `h2` por defecto) | Medio-Alto | Pasar `as="h1"` en el encabezado principal de cada página |
| **JSON-LD (Schema.org)** | 0% implementado | Medio-Alto | Inyectar `Organization`, `WebSite`, `Event` (`/hackathon`), `FAQPage` y `BreadcrumbList` |
| **PWA / `manifest.json`** | `theme_color` viejo `#070b14`; iconos 192/512 apuntan al mismo PNG `400×400` | Medio | Actualizar `theme_color` a `#08265E` y generar iconos `192×192` y `512×512` reales |
| **Caché S3/CloudFront** | Solo `index.html` raíz lleva `no-cache`; futuros `*/index.html` quedarían cacheados 1h | Alto | Aplicar `Cache-Control: no-cache` a `*.html` en `platform_stack.py` y `deploy-aws.yml` |

---

## Contexto y Archivos Afectados
- **Nuevos:**
  - `frontend/src/data/seoData.js` (fuente única de verdad: metadatos, rutas públicas, rutas privadas, alias 301, schemas JSON-LD)
  - `frontend/scripts/build-seo.mjs` (post-build: genera `dist/<ruta>/index.html`, `dist/404/index.html`, `dist/private/index.html` y `dist/sitemap.xml`)
  - `frontend/src/hooks/usePageSeo.js` (sincronización cliente de `title`, `description`, `canonical`, `robots`, `og:*`, `twitter:*`)
  - `frontend/public/images/og/og-default.png` (`1200×630`, <300 KB)
  - `frontend/public/images/og/og-hackathon.png` (`1200×630`, <300 KB)
- **Modificados:**
  - `frontend/index.html`
  - `frontend/package.json` (`build`: `"vite build && node scripts/build-seo.mjs"`)
  - `frontend/public/robots.txt`
  - `frontend/public/manifest.json`
  - `frontend/src/components/layout/AppLayout.jsx` (usar `usePageSeo`)
  - `frontend/src/hooks/index.js`
  - Páginas/secciones sin `<h1>` (`AboutSection`, `CoreTeamSection`, `CloudClubsLegacy`, `EventsSection`, `BadgesSection`, `ContactSection`, `Benefits`, `ChecklistHeader`, `RecommendedCourses`, `FaqSection`)
  - `infra/functions/spa_rewrite.js`
  - `infra/stacks/platform_stack.py`
  - `.github/workflows/deploy-aws.yml`
- **Eliminados (tras confirmación del usuario):**
  - `vercel.json`
  - `frontend/src/hooks/useDocumentTitle.js` (reemplazado por `usePageSeo.js`)

---

## Fases de Ejecución Atómica

### Fase 1: Assets OG (`1200×630`), Limpieza de Dominio y Base HTML/PWA
- [x] Generar/crear imagen OG real de `1200×630` WebP (<300 KB): `og-default.webp` (14.4 KB, usando `Aws_sbg_ug-Logo.png`).
- [x] Actualizar `frontend/index.html` con dominio `https://aws-sbg-ug.tech`, `og:locale="es_EC"`, `og:image:alt`, `twitter:image:alt`, `<link rel="canonical">`, `theme-color="#08265E"`, y copy general del portal.
- [x] Actualizar `frontend/public/robots.txt` (nuevo `Sitemap: https://aws-sbg-ug.tech/sitemap.xml` + `Disallow:` para rutas privadas del Hackathon y `/404`).
- [x] Actualizar `frontend/public/manifest.json` (`theme_color`, `background_color`, descripción general e iconos consistentes).
- [x] Eliminar `vercel.json` (confirmado por el usuario).
- **Gate Fase 1:** Verificación de dimensiones/peso de OG image (14.4 KB, 1200×630 WebP) y cero ocurrencias de `cloud-community-ug.vercel.app` en `frontend/`, `infra/` y `.github/`.

### Fase 2: Catálogo Único `seoData.js` + Hook Cliente `usePageSeo`
- [x] Crear `frontend/src/data/seoData.js` cubriendo las **14 rutas públicas canónicas**, las 6 rutas privadas del Hackathon y `/404`.
- [x] Implementar `frontend/src/hooks/usePageSeo.js` y conectarlo en `AppLayout.jsx`, `NotFoundPage.jsx` y `HackathonStagePage.jsx`; eliminar `useDocumentTitle.js`.
- **Gate Fase 2:** `npm run build` exitoso y sincronización cliente de `title`, `description`, `robots`, `canonical`, `og:*` y `twitter:*`.

### Fase 3: Pre-generación Estática en Build (`build-seo.mjs`) + `sitemap.xml` Automático
- [x] Crear `frontend/scripts/build-seo.mjs` (Node ESM puro) que genera `dist/<ruta>/index.html`, `dist/private/index.html`, `dist/404/index.html` y `sitemap.xml` con JSON-LD (`Organization`, `WebSite`, `Event`, `FAQPage`, `BreadcrumbList`).
- [x] Integrar en `frontend/package.json` (`"build": "vite build && node scripts/build-seo.mjs"`).
- **Gate Fase 3:** Verificados `dist/hackathon/index.html`, `dist/404/index.html` y `public/sitemap.xml` (16 HTMLs + 14 URLs públicas canónicas).

### Fase 4: Infraestructura AWS (CloudFront Function + S3 Cache-Control)
- [x] Actualizar `infra/functions/spa_rewrite.js` (JS 2.0, 3468 bytes < 10 KB): trailing slash 301, alias en español 301, rutas públicas `<ruta>/index.html`, privadas `/private/index.html`, 404 `/404/index.html`.
- [x] Actualizar `infra/stacks/platform_stack.py` (`SiteRootFiles` excluye `*.html`; `SiteIndex` incluye `*.html` con `Cache-Control: no-cache`).
- [x] Actualizar `.github/workflows/deploy-aws.yml` (paso 3 excluye `*.html`; paso 4 sube todos los `*.html` con `--cache-control "no-cache"`).
- **Gate Fase 4:** 11/11 tests unitarios de `spa_rewrite.js` en verde + `py_compile` de `platform_stack.py` OK.

### Fase 5: Semántica HTML (`<h1>` único por página) y Verificación Integral
- [x] Asegurar exactamente un `<h1>` semántico por página pasando `as="h1"` en las 10 vistas públicas que solo tenían `<h2>`.
- [x] Verificación local (`npm run build`, 11/11 tests de `spa_rewrite.js`, inspección de HTML y JSON-LD).
- [ ] Checklist post-despliegue en AWS:
  - Ejecutar el workflow `Deploy AWS (manual)` con `target=all` para actualizar `spa_rewrite.js`, subir los HTML por ruta e invalidar CloudFront `/*`.
  - Validar en producción: `curl -sI https://aws-sbg-ug.tech/eventos` (301 → `/events`), `curl -s https://aws-sbg-ug.tech/hackathon | grep og:title`, y vista previa en WhatsApp / LinkedIn / Google Search Console.

---

## Registro de Preguntas y Decisiones (Discovery Trail)
- **Pregunta:** ¿Se elimina `vercel.json`, se usa `https://aws-sbg-ug.tech` como único dominio canónico y qué imagen OG usar?
- **Decisión:** Eliminar `vercel.json`, fijar `https://aws-sbg-ug.tech` como único dominio canónico y generar `og-default.webp` (1200×630, 14.4 KB) a partir de `Aws_sbg_ug-Logo.png`.
- **Fecha:** 2026-11-21

## Registro de Bloqueos
- Ninguno.
