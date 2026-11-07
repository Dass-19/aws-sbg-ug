---
id: 202610091030
cost: on-demand
type: skill-spec
status: evergreen
name: "page-aws-design"
description: "Guía integral del sistema de diseño para el portal web de la comunidad AWS Student Builder Group (Universidad de Guayaquil). Define el lienzo visual claro (fondo blanco, modo light), la arquitectura de navegación y sidebar (cintas acordeón, página activa en azul marino profundo #08265E, modo colapsado sin fondos), la iconografía oficial intocable (chip AWS #161d26 / #42b4ff), la paleta de acentos de comunidad, tiles numerados, sobretítulos en mono/código y componentes UI en React + Tailwind CSS. Úsala siempre que se cree, rediseñe o ajuste cualquier página, sección, card, botón o estilo del portal."
runtime: agent
entrypoint: "instrucciones para el agente (sin comando)"
applies_when: ["frontend/tailwind.config.js", "frontend/src/components/**/*.{jsx,js}", "frontend/src/pages/**/*.{jsx,js}"]
created: 2026-10-08
updated: 2026-11-02
---

# Skill: page-aws-design

> Guía general del sistema visual y de interfaz para el portal web **AWS Student Builder Group — Universidad de Guayaquil (`builder-center-aws-ug`)**. Proporciona las directivas de estilo, layout, paleta de colores, componentes y patrones interactivos para mantener una experiencia visual profesional, moderna y coherente con la identidad cloud de la comunidad.

---

## 1. Fundamentos Visuales, Fondo y Atmósfera Ambiental

### A. Lienzo Global y Malla Cyber
- **Lienzo Base (Light Canvas)**: Todo el portal está montado en `bg-white` (`#ffffff`) con tipografía `text-slate-800` / `text-slate-900`.
- **Texturas Globales en Capa de Fondo (`-z-10`)**: Montadas en `AppLayout.jsx` de forma fija:
  ```jsx
  {/* Malla de cuadrícula técnica (32px, líneas sutiles en azul UG con 5% de opacidad) */}
  <div className="fixed inset-0 bg-grid-pattern opacity-60 pointer-events-none -z-10" />
  {/* Matriz de puntos de microcircuito (24px, 10% opacidad) */}
  <div className="fixed inset-0 bg-pixel-dots opacity-20 pointer-events-none -z-10" />
  {/* Servicios AWS flotantes multi-direccionales */}
  <FloatingAwsIcons />
  ```
- **Regla Estricta de Transparencia en Vistas y Secciones**:
  - Las páginas y contenedores de sección `<section>` deben usar `bg-transparent` o `relative overflow-hidden`, **nunca** fondos sólidos `bg-white` ni degradados opacos en su contenedor raíz exterior que tapen o bloqueen la cuadrícula y las partículas globales.
  - El fondo blanco (`bg-white`) se reserva **exclusivamente para tarjetas, paneles, modales y widgets modulares**, asegurando máxima legibilidad sobre la atmósfera técnica.

### B. Esferas de Brillo Ambiental Difuso (Ambient Accent Glow Spheres)
Cada vista o sección principal debe incluir una o dos esferas de luz ambiental desenfocada (`blur-[130px]` a `blur-[140px]`) en capa `-z-10`, colocadas en posiciones estratégicas (arriba, esquina opuesta, o centro) para crear profundidad tridimensional sin sobrecargar el contraste:
```jsx
{/* Brillo ambiental Cyan Cloud */}
<div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[360px] bg-[#42b4ff]/15 rounded-full blur-[140px] pointer-events-none -z-10" />

{/* Brillo ambiental AWS Orange */}
<div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-[#ff9900]/8 blur-[130px] rounded-full pointer-events-none -z-10" />
```

---

## 2. Servicios AWS Flotantes (`FloatingAwsIcons`)

El portal cuenta con un sistema de partículas flotantes compuesto por los 29 iconos oficiales de servicios AWS (`lambda`, `s3`, `dynamodb`, `bedrock`, `cognito`, `rds`, `apigateway`, etc.):
- **12 Corrientes Activas (`STREAM_DEFINITIONS`)** divididas en 3 arquetipos de movimiento cinemático:
  1. **Diagonal (4 streams)**: Ascenso en ángulo con desplazamiento lateral suave (`driftX`).
  2. **Vertical (4 streams)**: Ascenso recto desde el borde inferior al superior.
  3. **Horizontal (4 streams)**: Cruce lateral tenue de izquierda a derecha.
- **Opacidad y Sutileza**: Se renderizan con opacidad calculada baja (`--icon-opacity: 0.08` a `0.14`) para flotar como filigrana detrás del texto sin interferir en la lectura.
- **Regla para Vistas**: Mantener las capas intermedias con `relative` y fondo transparente para permitir que las corrientes floten naturalmente en segundo plano en toda la aplicación.

---

## 3. Líneas de Código sobre los Títulos (`SectionHeader`)

En lugar de badges genéricos con emojis o chips oscuros desalineados, todos los encabezados de página y sección deben utilizar el componente estandarizado `<SectionHeader />` con sobretítulo de código (`code={{ lang, line }}`):

```jsx
import { SectionHeader } from '@/components/ui';

<SectionHeader
  code={{ lang: 'bash', line: '$ aws hackathon describe-event --id sbg-2027' }}
  title="AWS Student Builder Hackathon"
  subtitle="Construye soluciones innovadoras con servicios serverless e IA generativa en la Universidad de Guayaquil."
  align="center"
/>
```

### Mapeo de Sintaxis y Colores por Lenguaje (`CODE_CLASS_MAP`):
- `bash`: `text-slate-500` (el prefijo `$ ` se resalta automáticamente en negrita con `text-sbg-blue`).
- `python`: `text-blue-500` (ej. `from aws_cdk import aws_lambda, aws_bedrock`).
- `js` / `ts`: `text-amber-500` / `text-sky-600`.
- `yaml`: `text-sbg-purple` (`#9333ea`) (ej. `campus: "Ciudadela Universitaria UG"`).
- `sql` / `nosql`: `text-emerald-500` / `text-emerald-600`.
- `json`: `text-pink-500`.

### Directrices de Comandos por Módulo de Hackathon:
| Módulo | Lenguaje | Comando Sugerido |
|---|---|---|
| **Dashboard / Info** | `bash` | `$ aws hackathon describe-event --id sbg-2027` |
| **Inscripción / Equipos** | `bash` | `$ aws teams register --max-members 5` |
| **Reto / Challenge** | `python` | `from aws_cdk import aws_bedrock, aws_lambda` |
| **Entrega / Submissions** | `bash` | `$ git push origin main && aws deploy --prod` |
| **Evaluación Jurados** | `python` | `def evaluate_rubric(project: Submission) -> Score:` |
| **Check-in / Escaneo QR** | `bash` | `$ sbg-gate scan --mode qr-camera` |
| **Podio / En Vivo** | `bash` | `$ aws hackathon stream-podium --live` |

---

## 4. Animaciones, Scroll Reveals y Transiciones

### A. Revelación al Scroll con `useInView`
Los encabezados y bloques de tarjetas deben animarse suavemente al entrar en el viewport:
```jsx
import { useInView } from '@/hooks/useInView';

const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });

<div
  ref={headerRef}
  className={`transition-all duration-700 ease-out ${
    headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
  }`}
>
  <SectionHeader ... />
</div>
```

### B. Retraso Escalonado en Grids (Staggered Delays)
En rejillas de tarjetas, agregar un retraso incremental para una entrada fluida:
```jsx
<div
  style={{ transitionDelay: `${index * 100}ms` }}
  className={`transition-all duration-700 ease-out ${
    cardsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
  }`}
>
  <CardItem ... />
</div>
```

### C. Elevación e Interacción en Tarjetas
- **Elevación Hover**: `hover:-translate-y-1 hover:shadow-md transition-all duration-200`.
- **Tira de Acento Superior (Top Accent Strip)**: Toda tarjeta destacada o modular lleva una franja de color en el borde superior:
  ```jsx
  <div className="relative rounded-2xl bg-white border border-slate-200 p-6 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
    {/* Tira superior de acento temático */}
    <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
    ...
  </div>
  ```

### D. Keyframes Específicos del Proyecto (`frontend/src/index.css`)
- `.animate-unlock`: Desbloqueo triunfal con pulso cyan (`@keyframes unlockGlow 1.2s ease-out`). Úsalo para el reto desbloqueado o confirmación de entrega.
- `.animate-shake`: Sacudida sutil de candado (`@keyframes lockShake 0.4s ease-in-out`). Úsalo para indicar módulos pendientes de desbloqueo o inputs inválidos.

---

## 5. Tokenización Semántica y Paleta de Colores

Utilizar las clases semánticas configuradas en `frontend/tailwind.config.js`:

| Dominio Semántico | Token Tailwind / Hex | Propósito en la UI |
|---|---|---|
| **Azul UG Oficial** | `sbg-blue` (`#0F47AD`) | Botones primarios, enlaces activos, branding universitario |
| **Azul Hover** | `sbg-blueHover` (`#0c398a`) | Estado hover de botones primarios |
| **Azul Profundo** | `sbg-blueDarker` (`#08265E`) | Sidebar activo, títulos de alto impacto, pie institucional |
| **AWS Orange** | `aws-orange` (`#ff9900`) | Acentos AWS oficiales, badges de eventos, contadores destacados |
| **AWS Dark** | `aws-dark` (`#232f3e`) | Badges técnicos estilo consola AWS |
| **Cyan Cloud** | `#42b4ff` / `border-sky-200` | Circuitos, brillo de halo ambiental, insignias cloud |
| **Verde Éxito** | `sbg-green` (`#16a34a`) | Estados completados, check-in verificado, puntajes aprobatorios |
| **Morado Builders** | `sbg-purple` (`#9333ea`) | Código YAML, rúbricas de jurados, roles especiales |
| **Rojo / Alerta** | `#ef4444` / `bg-red-50` | Alertas de errores, penalizaciones, cuenta regresiva crítica |

---

## 6. Arquitectura de Navegación y Sidebar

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
  - Hover definido y visible: `hover:bg-slate-100 hover:text-[#08265E] hover:border-slate-300` en ítems principales, y `hover:bg-slate-200/60 hover:text-[#08265E]` en subítems.

### C. Modo Plegado / Colapsado (`Sidebar` colapsado)
- **Cero fondos en iconos**: Cuando la barra está colapsada, los iconos flotan directamente sobre el lienzo (`bg-transparent`, sin cajas cuadradas azules, sin bordes y sin sombras pesadas).
- **Interacción**:
  - Activo / Módulo abierto: `text-[#08265E] font-bold`.
  - Inactivo / Hover: `text-slate-500 hover:text-[#08265E]`.
- Al hacer clic en un módulo colapsado se despliega la ventana flotante (`SidebarFlyout`), con fondo blanco y sombra flotante `shadow-[0_12px_40px_rgba(0,0,0,0.12)]`.

---

## 7. Iconografía Oficial Intocable

El icono del microchip AWS SBG (`AwsChipIcon` y `AwsBannerIcon`) es el sello de identidad oficial de la comunidad:
- **Cuerpo del Microchip (`<rect>`)**: Siempre con relleno oscuro `#161d26`.
- **Circuitos y Pines (`<g>`)**: Siempre con relleno cyan brillante `#42b4ff`.
- **Regla Estricta**: Nunca reemplazar sus colores SVG internos por `currentColor` ni clases utilitarias que lo conviertan en un ícono monocromático plano. Debe montarse dentro de contenedores blancos cuando se coloque sobre fondos oscuros o azules.

---

## 8. Convenciones y Reglas de Calidad

1. **Separación de Datos y Vista**: Todo texto, enlace externo, catálogo o contenido estático debe almacenarse en `frontend/src/data/` y ser consumido por los componentes.
2. **Accesibilidad**: Atributos `aria-*` adecuados, foco visible mediante `focus-visible`, textos con contraste mínimo WCAG AA / AAA.
3. **Cero Funcionalidades Fantasma**: No añadir paneles administrativos ni botones sin backend en la web pública.
4. **Validación de Build**: Tras cualquier ajuste visual, ejecutar `npm --prefix frontend run build` para asegurar 0 errores de compilación y bundling.
