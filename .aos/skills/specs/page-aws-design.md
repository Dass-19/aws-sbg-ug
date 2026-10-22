---
id: 202610091030
type: skill-spec
status: evergreen
name: "page-aws-design"
description: "Guía integral del sistema de diseño para el portal web de la comunidad AWS Student Builder Group (Universidad de Guayaquil). Define el lienzo visual claro (fondo blanco, modo light), la arquitectura de navegación y sidebar (cintas acordeón, página activa en azul marino profundo #08265E, modo colapsado sin fondos), la iconografía oficial intocable (chip AWS #161d26 / #42b4ff), la paleta de acentos de comunidad, tiles numerados, sobretítulos en mono/código y componentes UI en React + Tailwind CSS. Úsala siempre que se cree, rediseñe o ajuste cualquier página, sección, card, botón o estilo del portal."
runtime: agent
entrypoint: "instrucciones para el agente (sin comando)"
applies_when: ["frontend/tailwind.config.js", "frontend/src/components/**/*.{jsx,js}", "frontend/src/pages/**/*.{jsx,js}"]
created: 2026-10-08
updated: 2026-10-09
---

# Skill: page-aws-design

> Guía general del sistema visual y de interfaz para el portal web **AWS Student Builder Group — Universidad de Guayaquil (`builder-center-aws-ug`)**. Proporciona las directivas de estilo, layout, paleta de colores, componentes y patrones interactivos para mantener una experiencia visual profesional, moderna y coherente con la identidad cloud de la comunidad.

---

## 1. Fundamentos Visuales y Lienzo

- **Fondo Global (Light Canvas)**: Todo el portal utiliza fondo blanco limpio (`#ffffff` / `bg-white`), proporcionando máxima legibilidad y frescura.
- **Tipografía Base**:
  - **Sans (Lectura & UI)**: Inter Variable (`font-sans`), texto principal en `text-slate-900` (títulos) y `text-slate-600` / `text-slate-700` (cuerpo/descripciones).
  - **Mono (Técnico & Badges)**: JetBrains Mono Variable (`font-mono`), empleado para líneas de comando, etiquetas de código, contadores de pasos y microbadges.
- **Texturas de Fondo Técnicas**:
  - Malla de cuadrícula `.bg-grid-pattern` (32px) y matriz de puntos `.bg-pixel-dots` en opacidades tenues sobre el fondo blanco.
  - Íconos de servicios AWS flotantes (`FloatingAwsIcons`) distribuidos con animación lenta (`.aws-float`) y baja opacidad.

---

## 2. Arquitectura de Navegación y Sidebar

El sidebar es el eje central de navegación del portal, diseñado para soportar múltiples módulos y subpáginas tanto en modo expandido como colapsado:

### A. Cabecera de Marca (`SidebarBrand`)
- Fondo en azul institucional UG (`bg-[#0F47AD]`, borde inferior `#0b3687`).
- Contenedor del logotipo en caja blanca redondeada (`bg-white border border-white/40 shadow-md`).
- Botón de plegado/desplegado responsivo.

### B. Modo Expandido (`SidebarNavItems`)
- **Módulos Temáticos**: Cintas disparadoras tipo acordeón en azul institucional (`bg-[#0F47AD] text-white font-bold`, borde `#0b3687`), con chevron rotatorio.
- **Contenedores de Subítems**: Cajas contenidas con fondo suave (`bg-slate-50 border border-slate-200/90 rounded-xl`).
- **Estado de Página Seleccionada / Activa (`isActive`)**:
  - Bloque sólido en **azul marino profundo** (`bg-[#08265E] text-white font-bold`), con sombra suave `shadow-md shadow-[#08265E]/20` y hover refinado `hover:bg-[#051a42]`.
  - Proporciona contraste accesible grado AAA sobre fondo blanco y destaca con sobriedad la ubicación del usuario.
- **Estados Inactivos y Hover**:
  - Ítems inactivos en `text-slate-700`.
  - Hover definido y visible: `hover:bg-slate-100 hover:text-[#08265E] hover:border-slate-300` en ítems principales, y `hover:bg-slate-200/60 hover:text-[#08265E]` en subítems (evitando tonos lavados o imperceptibles).

### C. Modo Plegado / Colapsado (`Sidebar` colapsado)
- **Cero fondos en iconos**: Cuando la barra está colapsada, los iconos flotan de manera limpia directamente sobre el lienzo (`bg-transparent`, sin cajas cuadradas azules, sin bordes y sin sombras pesadas).
- **Interacción**:
  - Activo / Módulo abierto: `text-[#08265E] font-bold`.
  - Inactivo / Hover: `text-slate-500 hover:text-[#08265E]`.
- Al hacer clic en un módulo colapsado se despliega la ventana flotante (`SidebarFlyout`), con fondo blanco y sombra flotante `shadow-[0_12px_40px_rgba(0,0,0,0.12)]`.

---

## 3. Iconografía Oficial Intocable

El icono del microchip AWS SBG (`AwsChipIcon` y `AwsBannerIcon`) es el sello de identidad oficial de la comunidad:
- **Cuerpo del Microchip (`<rect>`)**: Siempre con relleno oscuro `#161d26`.
- **Circuitos y Pines (`<g>`)**: Siempre con relleno cyan brillante `#42b4ff`.
- **Regla Estricta**: Nunca reemplazar sus colores SVG internos por `currentColor` ni clases utilitarias que lo conviertan en un ícono monocromático plano. Debe montarse dentro de contenedores blancos cuando se coloque sobre fondos oscuros o azules.

---

## 4. Paleta de Acentos de la Comunidad

Para secciones específicas, tarjetas, insignias y categorías temáticas, se emplea una paleta de acentos balanceada para fondos claros:

| Acento | Hex Primario | Hex Claro (Badge/Fondo) | Semántica / Dominio |
|---|---|---|---|
| **Azul Institucional** | `#0F47AD` / `#08265E` | `bg-blue-50 border-blue-200 text-[#08265E]` | Core institucional UG, navegación, botones primarios |
| **Cyan Cloud** | `#0284c7` / `#42b4ff` | `bg-sky-50 border-sky-200 text-sky-700` | Arquitectura AWS, retos técnicos, enlaces cloud |
| **Morado Legado** | `#9333ea` / `#7e22ce` | `bg-purple-50 border-purple-200 text-purple-700` | Historia Cloud Clubs, entrega de posta, certificaciones |
| **Verde Éxito** | `#16a34a` / `#15803d` | `bg-emerald-50 border-emerald-200 text-emerald-700` | Checklist completada, verificación SheerID, requisitos |
| **Naranja Builders** | `#ea580c` / `#c2410c` | `bg-amber-50 border-amber-200 text-amber-800` | Talleres prácticos, Builders Center, créditos |
| **Rosa Destacado** | `#db2777` / `#be185d` | `bg-pink-50 border-pink-200 text-pink-700` | Beneficios exclusivos, eventos especiales |

- **Regla**: Un acento protagonista por sección o tarjeta; evitar saturar la vista con múltiples acentos en el mismo bloque.

---

## 5. Patrones de Componentes UI

### A. Sobretítulos Técnicos como Línea de Código
En lugar de badges genéricos con emojis o destellos, los encabezados usan una línea de comando o código en mono:
```jsx
<p className="font-mono text-xs tracking-tight mb-2">
  <span className="text-slate-500 mr-2">bash</span>
  <span className="text-slate-600">$ ls ~/portal-sbg-ug</span>
</p>
```
Soportado de forma nativa en `SectionHeader` mediante la prop `code={{ lang: 'bash', line: 'aws s3 ls sbg-ug' }}`.

### B. Cards y Contenedores Modulares
- Fondo blanco (`bg-white`), borde sutil (`border border-slate-200`), esquinas redondeadas (`rounded-2xl` o `rounded-xl`).
- Elevación mediante sombras suaves: `shadow-sm hover:shadow-md transition-all duration-200`.
- Hover interactivo con cambio de borde al acento correspondiente (`hover:border-[#0F47AD]/60` o `hover:border-[#9333ea]/60`).

### C. Tiles Numerados de Pasos y Fases
Para guías paso a paso (como la verificación de SheerID o línea de tiempo):
```jsx
<article className="relative rounded-2xl border border-slate-200 bg-white p-6 pt-12 shadow-sm">
  <span className="absolute top-0 left-0 w-10 h-10 rounded-tl-2xl rounded-br-xl grid place-items-center bg-[#08265E] text-white font-mono text-xs font-bold">
    {String(index + 1).padStart(2, '0')}
  </span>
  <h3 className="font-bold text-base text-slate-900">{title}</h3>
  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
</article>
```

### D. Botones de Acción (CTAs)
- **Primario**: `bg-[#0F47AD] hover:bg-[#08265E] text-white font-extrabold px-6 py-3 rounded-xl shadow-lg shadow-[#0F47AD]/25 transition-all active:scale-[0.98]`.
- **Secundario / Outline**: `bg-white border border-slate-300 hover:border-[#0F47AD] text-slate-800 font-semibold px-6 py-3 rounded-xl hover:bg-slate-50 shadow-sm transition-all active:scale-[0.98]`.

---

## 6. Convenciones y Reglas de Calidad

1. **Separación de Datos y Vista**: Todo texto, enlace externo, catálogo o contenido estático debe almacenarse en `frontend/src/data/` y ser consumido por los componentes.
2. **Accesibilidad**: Atributos `aria-*` adecuados, foco visible mediante `focus-visible`, textos con contraste mínimo WCAG AA / AAA.
3. **Cero Funcionalidades Fantasma**: No añadir paneles administrativos ni botones sin backend en la web pública.
4. **Validación de Build**: Tras cualquier ajuste visual, ejecutar `npm --prefix frontend run build` para asegurar 0 errores de compilación y bundling.
