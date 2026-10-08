---
id: 202610081800
type: skill-spec
status: evergreen
name: "sbg-handbook-design"
description: "Pule el diseño del frontend (React + Tailwind) tomando del Leader Handbook de AWS Student Builder Group solo los detalles que le faltan al sitio (paleta de marca, momentos de color sólido, tiles numerados, títulos mono, íconos pixel, menos brillo), sin copiar el handbook ni perder la identidad actual. Úsala siempre que se cree, rediseñe o ajuste una sección, card, página, botón o color del frontend, aunque el pedido solo diga 'mejora el diseño', 'ajustones al UI', 'que se vea más pro/oficial' o 'no me convence'."
runtime: agent
entrypoint: "instrucciones para el agente (sin comando)"
applies_when: ["frontend/tailwind.config.js"]
created: 2026-10-08
updated: 2026-10-08
---

# Skill: sbg-handbook-design

> El portal ya tiene identidad propia: base oscura azul marino, sidebar, cards, el azul `#42b4ff` y microetiquetas mono. **No se trata de copiar el handbook**, sino de usarlo como referencia para cerrar las brechas que hacen que el sitio se vea genérico ("plantilla SaaS") en vez de "comunidad AWS SBG". Aplica en cada cambio solo los detalles que ese componente necesita.

## 1. Qué se conserva

- Fondo `#0b0f15` / `#0f151e`, cards `#161d26` y bordes `#253241`: son la base del sitio y casan con el lienzo del handbook.
- El azul `#42b4ff` como color principal (es el mismo azul del handbook).
- Layout con sidebar, estructura de páginas y datos en `frontend/src/data/`.
- Microetiquetas en mono (`font-mono`, 10–11 px): ya son lenguaje SBG.
- Cards con esquinas suaves: se ajusta el radio, no se elimina.

## 2. Brechas y el detalle que las cierra

Ordenadas por impacto. Ante un pedido, revisa cuáles aplican al componente y aplica esas, no todas.

| # | Brecha en el sitio | Detalle del handbook | Cómo aplicarlo aquí |
|---|---|---|---|
| 1 | Acentos índigo (`#6366f1`, `#818cf8`) y degradados azul→índigo en títulos, botones y sidebar: no son colores de la marca. | Paleta de 5 acentos planos. | Reemplaza el índigo por un acento de la paleta (§3). Degradados de texto y botones → color sólido. |
| 2 | Todo es oscuro con tintes al 10 %: no hay ningún momento de color sólido, la página no tiene "golpe" visual. | Bloques sólidos de acento. | Uno o dos momentos sólidos por página: el número de un paso, una banda de CTA, el bloque detrás de una foto. Texto encima en `#161d26`. |
| 3 | Pasos, pilares y beneficios se ven como cards idénticas; el orden no se nota. | Tile numerado: cuadrado sólido de acento con `01`, `02`… en mono. | En cualquier secuencia, pon el número en un bloque sólido de 32–40 px arriba a la izquierda de la card. Mismo acento en todo el grupo. |
| 4 | Títulos `font-extrabold` sans con degradado: voz genérica. | Títulos en mono de peso regular. | Títulos de página (H1) y de sección (H2) en `font-mono font-medium`, sin degradado; el resto del texto sigue en sans. Un sobretítulo mono en acento (como `Core Team` en naranja) puede reemplazar al degradado. |
| 5 | Todas las cards repiten "ícono lucide en cuadro tintado + título + texto", así que nada destaca. | Íconos pixel grandes como ilustración, con mucho aire alrededor. | En encabezados de sección, estados vacíos y 404, usa un ícono pixel (SVG de `rect` con `shape-rendering="crispEdges"`) de un solo acento. Lucide queda para UI pequeña. |
| 6 | Orbes `blur-[130px]`, sombras de brillo y barridos animados en casi todas las secciones. | Cero brillo: la jerarquía la dan el color y la grilla. | Máximo un resplandor ambiental suave por página. Sin sombras de brillo en cards ni botones; el hover cambia borde o relleno. |
| 7 | Todas las secciones siguen el mismo patrón: encabezado centrado + grilla de cards. | Composición variada: título a la izquierda + contenido a la derecha, grilla de tiles, banda de color, cita con foto. | Alterna al menos dos composiciones por página. Partir en dos columnas (título y texto a la izquierda, tiles a la derecha) funciona bien en desktop. |
| 8 | `rounded-2xl`/`3xl` en todo, lo que se siente blando. | Esquinas rectas. | Baja a `rounded-lg`/`rounded-xl` en cards y a `rounded-md` en chips; los bloques sólidos de número y las bandas van rectos. |
| 9 | La grilla de fondo existe (`.bg-grid-pattern`, 32 px, casi invisible) pero no estructura nada. | Grilla de 40 px visible y con celdas vacías a propósito. | En heroes y bandas, sube la grilla a 40 px y a un trazo perceptible (`rgba(101,104,113,0.25)`), y alinea los bloques decorativos a ella. |
| 10 | Fotos de personas en cuadros redondeados con borde. | Retrato con un bloque de acento desplazado detrás. | Avatar o foto con un cuadrado sólido del acento de la persona desplazado 6–8 px detrás de una esquina. |

## 2b. Detalles propios ya implementados (reutilízalos, no los reinventes)

- **Paleta en Tailwind**: `sbg-green`, `sbg-blue`, `sbg-purple`, `sbg-pink`, `sbg-orange` y `sbg-onAccent` (`#161d26`, texto sobre acentos) en `frontend/tailwind.config.js`. El índigo ya no existe en el tema: no lo reintroduzcas.
- **Línea de código como sobretítulo**: en vez de chips/badges en mayúsculas con ícono de destellos encima de un título, usa una línea de código corta en mono: el lenguaje en gris (`text-slate-500`) y el código en el color del lenguaje. `SectionHeader` lo soporta con `code={{ lang: 'sql', line: 'SELECT * FROM eventos;' }}`. Colores: `python` naranja, `js` azul, `sql` verde, `bash` gris `#94a3b8`, `yaml` morado, `json` rosa. Para encabezados que no usan `SectionHeader` (hero, captions sobre fotos), replica el mismo marcado: `<p className="font-mono text-xs"><span className="text-slate-500 mr-2">yaml</span><span className="text-[#ad5cff]">campus: "…"</span></p>`. La línea debe tener sentido para la sección (consulta, comando, clave de config), ser corta y variar el lenguaje entre secciones vecinas.
- **Código solo en títulos y captions, nunca de fondo**: los fragmentos de código flotando detrás del contenido se descartaron; el fondo es solo para íconos.
- **Íconos de servicios AWS flotando**: `src/components/ui/FloatingAwsIcons.jsx` (montado en `AppLayout`) con datos en `src/data/awsIconsData.js` (Simple Icons, CC0; fuente anotada por ícono). Opacidad 0.06–0.08, movimiento lento (`.aws-float`), sin animación con `prefers-reduced-motion`, menos íconos bajo `md`. Al agregar íconos, sigue esas reglas y anota fuente y licencia; no inventes trazados. Las secciones deben tener fondo transparente o semitransparente para que se vean.
- **Números en bloque sólido**: ya aplicados en pilares (Nosotros), línea de tiempo (Legado), fases y pasos de la guía (`StepTimeline` acepta `accent`: blue | purple | orange), checklist y beneficios.

## 3. Paleta de acentos

| Acento | Hex | Sobre `#161d26` | Texto encima |
|---|---|---|---|
| Verde | `#00e582` | 10.1:1 | `#161d26` |
| Azul | `#42b4ff` | 7.4:1 | `#161d26` |
| Morado | `#ad5cff` | 4.7:1 (úsalo en texto ≥ 14 px o en bloques) | `#161d26` |
| Rosa | `#ff57e9` | 6.3:1 | `#161d26` |
| Naranja | `#ff9900` | 7.9:1 | `#161d26` |

- **Sobre un bloque sólido de acento el texto siempre va en `#161d26`**: el blanco no pasa contraste (1.7–3.6:1).
- Un acento protagonista por sección; rota entre secciones.
- Define estos colores una sola vez en `frontend/tailwind.config.js` (p. ej. `theme.extend.colors.sbg`) y reutilízalos; no esparzas hex nuevos por los componentes.

## 4. Límites

- **No conviertas el sitio en slides**: nada de esquinas 100 % rectas en todo, títulos mono en todas partes ni páginas enteras de color sólido.
- **No cambies contenido, datos ni enlaces** al pulir el diseño; conserva accesibilidad (`aria-*`, foco visible, `alt`).
- **Nada de controles de administración en el sitio público** (p. ej. "Registrar Nueva Badge"): el sitio no tiene autenticación; el contenido sale de `src/data/`.
- **El handbook es material interno y el repo es público**: no copies sus imágenes, textos, enlaces internos, correos ni contraseñas.

## 5. Marca

- Usa el logo oficial de Student Builder Group con el nombre de la universidad debajo; no inventes logotipos.
- Es una comunidad estudiantil: no la presentes como sitio de empleados de AWS ni como página oficial de AWS.
- No promociones nubes competidoras ni vendas productos.

## 6. Flujo

1. Lee el componente y sus datos. Elige las 1–3 brechas del §2 que más lo mejoran.
2. Si faltan tokens compartidos (paleta, grilla), agrégalos primero en un solo lugar: `tailwind.config.js` o `src/index.css`.
3. Aplica el cambio visual. Compila con `npx vite build` (en `frontend/`).
4. **Míralo**: levanta `npx vite preview --port 4317` y toma una captura con Chrome sin interfaz:
   ```bash
   "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --hide-scrollbars \
     --virtual-time-budget=4000 --window-size=1400,1000 --screenshot=<scratchpad>/shot.png http://localhost:4317/<ruta>
   ```
   Chrome sin interfaz no baja de unos 500 px de ancho: usa `--window-size=500,1000` para revisar móvil. Detén el servidor al terminar.
5. Compara con la captura anterior: ¿se siente más SBG sin dejar de ser nuestro sitio?, ¿el texto sobre acentos es `#161d26`?, ¿hay un solo acento protagonista?, ¿nada desborda a 500 px?

## 7. Receta: número en bloque sólido

```jsx
<article className="relative rounded-xl border border-[#253241] bg-[#161d26] p-5 pt-14">
  <span className="absolute top-0 left-0 w-10 h-10 rounded-tl-xl grid place-items-center bg-[#ff57e9] text-[#161d26] font-mono text-xs">
    {String(index + 1).padStart(2, '0')}
  </span>
  <h3 className="font-bold text-sm text-white">{title}</h3>
  <p className="mt-2 text-xs text-slate-300 leading-relaxed">{body}</p>
</article>
```
