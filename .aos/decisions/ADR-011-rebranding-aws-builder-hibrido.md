---
id: ADR-011
title: "Rebranding AWS Builder híbrido para el portal (zonas negras con cuadrícula + zonas claras de lectura)"
status: accepted
date: 2026-12-10
tags: [architecture, frontend, design-system, branding]
---

# ADR-011: Rebranding AWS Builder híbrido para el portal

## Contexto
AWS publicó una nueva identidad para la comunidad Builder (herramienta de assets en `awsbuildercommunitydesign.manyone.com`, 69 formatos y un Talk deck de 20 layouts). Sus rasgos generales:

- Cuadrícula de líneas finas de 1 px (encabezado, columna izquierda, pie, columna derecha de glifos).
- Encabezado con logo AWS + *pixel mark* 5×5 + tema en mono.
- Glifos negros sobre cuadros de color en escalera o columna.
- Paleta: verde `#6EE750`, azul `#0578FF`, morado `#B052FF`, rosa `#FF4D8B`, naranja `#FF6200` y cinco tonos oscuros del pixel mark.
- Títulos en mono grande (Ember Modern Mono, propietaria), etiquetas de color sólido y fondo negro en todas las plantillas.

El portal actual usa otra identidad: blanco, azul UG `#0F47AD`, tarjetas redondeadas, glows y acentos sin regla (`#42b4ff`, `#ad5cff`, `#ff9900`). Además, los colores están escritos a mano en ~680 clases arbitrarias de Tailwind (`[#0F47AD]` ×368, `[#08265E]` ×143, …) en lugar de usar los tokens de `tailwind.config.js`.

La dirección se validó con el usuario en dos prototipos: `/aws/new` (landing del evento, en producción) y `/lab/home` (Home de prueba, local, sin commit).

## Decisión
Adoptar un rebranding **híbrido**: tomar del kit lo general y conservar los detalles propios del portal.

1. **Zonas negras con la cuadrícula del kit:** sidebar, hero del Home, stats, franjas de evento y CTAs. Llevan líneas de 1 px, el pixel mark y la escalera de glifos.
2. **Zonas claras de lectura:** Rewards, guías, cursos y FAQ. Fondo `#EBEBF0` con puntos, celdas blancas separadas por líneas de 1 px, sin sombras ni esquinas redondeadas.
3. **Detalles propios que se conservan:**
   - `CodeLine` (línea de código sobre cada título).
   - Íconos de servicios AWS flotantes: blancos sobre negro, con `mix-blend-difference` para verse también sobre gris.
   - Títulos en JetBrains Mono, que sustituye a la Ember propietaria.
4. **Identidad fija por sección**, que el kit no tiene porque mezcla los glifos al azar:

   | Sección | Color | Glifo |
   |---|---|---|
   | About | azul | ring |
   | Legacy | naranja | bone |
   | Events | rosa | half |
   | Team | morado | trio |
   | Badges | azul | star |
   | Rewards | verde | arc |

5. **Primitivas compartidas** en `frontend/src/components/builder/`: `BUILDER`, `Tile`, `PixelMark` y `CodeLine`. Los glifos se dibujan como SVG propios y no se copian archivos del kit.
6. **El azul UG `#0F47AD`** queda solo para lo institucional (logo UG, enlaces a la universidad). Los acentos pasan a la paleta Builder.
7. **Tokenizar antes de aplicar:** ningún componente usa hex escritos a mano. Los colores salen de tokens de Tailwind o de `BUILDER`.

## Alternativas consideradas
- **Copia literal del kit, todo en negro:** cansa en páginas largas de lectura y pierde los detalles propios. Descartada.
- **Mantener la identidad actual:** queda desalineada con la marca vigente de la comunidad. Descartada.

## Consecuencias
- **A favor:**
  - Coherencia con los assets oficiales (posts, slides, afiches) que ya se producen con el kit.
  - Navegación por color y figura.
  - Menos deuda: colores centralizados en tokens.
- **En contra:**
  - Toca casi todo `frontend/src/` (67 archivos con hex escritos a mano).
  - Exige verificación visual página por página.
  - No se puede usar la tipografía Ember.
- **Riesgo abierto:** confirmar que las reglas de marca permiten aplicar la identidad Builder a un sitio completo de un Student Builder Group.

## Condiciones de Revocación
Se supersede con otro ADR si AWS restringe el uso de la identidad Builder en sitios comunitarios o si la marca vuelve a cambiar.
