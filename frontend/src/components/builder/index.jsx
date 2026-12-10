import React from 'react';

/**
 * Primitivas del rebranding AWS Builder (awsbuildercommunitydesign.manyone.com).
 * Ember Modern Mono es propietaria: JetBrains Mono (font-mono del proyecto) la sustituye.
 * Las figuras están dibujadas aquí, no copiadas del kit.
 */
import { BUILDER, ROUTES } from '@constants';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';
import SectionHeader from '@/components/ui/SectionHeader';

export { BUILDER };

// Tonos oscuros del pixel mark del kit (columna por color).
const PIXEL_COLUMNS = [
  [BUILDER.ORANGE_DARK, BUILDER.ORANGE],
  [BUILDER.GREEN, BUILDER.GREEN_DARK],
  [BUILDER.BLUE_DARK, BUILDER.BLUE],
  [BUILDER.PURPLE, BUILDER.PURPLE_DARK],
  [BUILDER.PINK_DARK, BUILDER.PINK],
];

const SHAPES = {
  dot: <circle cx="50" cy="50" r="26" />,
  half: <path d="M58 18a32 32 0 0 0 0 64z" />,
  arc: <path d="M22 80V62a40 40 0 0 1 40-40h18v22H62a18 18 0 0 0-18 18v18z" />,
  trio: (
    <>
      <circle cx="50" cy="30" r="16" />
      <circle cx="31" cy="64" r="16" />
      <circle cx="69" cy="64" r="16" />
    </>
  ),
  bone: <path d="M30 18a14 14 0 0 1 14 14c0 6 6 12 12 12a14 14 0 1 1-12 12c0-6-6-12-12-12a14 14 0 1 1-2-26z" />,
  twin: (
    <>
      <path d="M20 20h14a30 30 0 0 1 0 60H20z" />
      <path d="M80 20H66a30 30 0 0 0 0 60h14z" />
    </>
  ),
  star: <path d="M50 14c2 20 16 34 36 36-20 2-34 16-36 36-2-20-16-34-36-36 20-2 34-16 36-36z" />,
  ring: <path fillRule="evenodd" d="M50 20a30 30 0 1 1 0 60 30 30 0 0 1 0-60zm0 18a12 12 0 1 0 0 24 12 12 0 0 0 0-24z" />,
};

/** Cuadro de color con una figura negra. */
export function Tile({ color, shape, className = '' }) {
  return (
    <div className={`aspect-square ${className}`} style={{ backgroundColor: color }} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="w-full h-full fill-black">{SHAPES[shape]}</svg>
    </div>
  );
}

/** Pixel mark 5×5 (el logo de la comunidad Builder). */
export function PixelMark({ size = 28 }) {
  return (
    <div className="grid grid-cols-5 shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) => {
        const [a, b] = PIXEL_COLUMNS[i % 5];
        return <span key={i} style={{ backgroundColor: Math.floor(i / 5) % 2 ? b : a }} />;
      })}
    </div>
  );
}

/** Línea de código sobre un título: el `code` del SectionHeader, en versión oscura. */
export function CodeLine({ lang, color, children, light = false }) {
  return (
    <p className="font-mono text-xs sm:text-sm tracking-tight">
      <span className={`${light ? 'text-black/45' : 'text-white/40'} mr-2`}>{lang}</span>
      <span style={{ color }}>{children}</span>
    </p>
  );
}

/**
 * Rutas que usan DarkPage (franja negra + zona clara). AppLayout no pinta sus íconos flotantes
 * en ellas: los pinta DarkPage con mix-blend-difference.
 */
export const DARK_ROUTES = [
  ROUTES.HOME, ROUTES.ABOUT, ROUTES.TEAM, ROUTES.LEGACY, ROUTES.EVENTS, ROUTES.BADGES, ROUTES.CONTACT,
  ...Object.values(ROUTES.REWARDS),
];

/**
 * Lienzo de una página de zona negra: fondo negro, texto blanco e íconos flotantes
 * con mix-blend-difference (blancos sobre negro, oscuros sobre las zonas claras internas).
 */
export function DarkPage({ children, className = '' }) {
  return (
    <div className={`isolate relative bg-black text-white min-h-screen ${className}`}>
      <div className="[&>div]:mix-blend-difference [&_svg]:!text-white [&_svg]:![--icon-opacity:0.14]">
        <FloatingAwsIcons />
      </div>
      {children}
    </div>
  );
}

// Fondo pastel de la franja y tono oscuro para la línea de código sobre pastel.
const HERO_BG = {
  [BUILDER.GREEN]: BUILDER.GREEN_PASTEL,
  [BUILDER.BLUE]: BUILDER.BLUE_PASTEL,
  [BUILDER.PURPLE]: BUILDER.PURPLE_PASTEL,
  [BUILDER.PINK]: BUILDER.PINK_PASTEL,
  [BUILDER.ORANGE]: BUILDER.ORANGE_PASTEL,
};
const HERO_CODE = {
  [BUILDER.GREEN]: BUILDER.GREEN_DARK,
  [BUILDER.BLUE]: BUILDER.BLUE_DARK,
  [BUILDER.PURPLE]: BUILDER.PURPLE_DARK,
  [BUILDER.PINK]: BUILDER.PINK_DARK,
  [BUILDER.ORANGE]: BUILDER.ORANGE_DARK,
};

// Detalles de plano técnico de la franja: cuadrícula, regla inferior y rayado.
// `ink` = color de las líneas en "r,g,b": blanco sobre la franja oscura, negro en la versión clara.
const heroGrid = (ink) => ({
  backgroundImage: `linear-gradient(rgba(${ink},0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(${ink},0.07) 1px, transparent 1px)`,
  backgroundSize: '32px 32px',
});
const heroRuler = (ink) => ({
  backgroundImage: `repeating-linear-gradient(90deg, rgba(${ink},0.45) 0 1px, transparent 1px 64px), repeating-linear-gradient(90deg, rgba(${ink},0.2) 0 1px, transparent 1px 8px)`,
  backgroundSize: '100% 100%, 100% 50%',
  backgroundPosition: '0 0, 0 100%',
  backgroundRepeat: 'no-repeat',
});
export const HERO_GRID = heroGrid('255,255,255');
export const HERO_RULER = heroRuler('255,255,255');
export const hatch = (color) => ({
  backgroundImage: `repeating-linear-gradient(45deg, ${color} 0 1px, transparent 1px 9px)`,
});

/** Marca de registro "+" en una esquina de la franja. */
export function CornerMark({ className, light = false }) {
  const ink = light ? 'bg-black/50' : 'bg-white/50';
  return (
    <span className={`absolute w-3 h-3 pointer-events-none ${className}`} aria-hidden="true">
      <span className={`absolute left-1/2 top-0 h-full w-px -translate-x-1/2 ${ink}`} />
      <span className={`absolute top-1/2 left-0 w-full h-px -translate-y-1/2 ${ink}`} />
    </span>
  );
}

/**
 * Franja de cabecera de página (ADR-011), en el tono oscuro de la sección, con detalles de plano
 * técnico: cuadrícula, marcas de registro en las esquinas, regla inferior y rayado bajo el Tile.
 * Lleva línea de código, título, subtítulo y el Tile de identidad a la derecha; `children` va
 * debajo (pestañas, filtros, acciones). Sin identidad (p. ej. Contacto), `aside` ocupa esa columna.
 * `light`: misma franja en blanco con líneas negras (la usa el mapa del Home).
 */
export function PageHero({ code, title, subtitle, identity, aside, as = 'h1', light = false, children }) {
  const accent = identity?.color ?? BUILDER.BLUE;
  const bg = light ? '#fff' : (HERO_BG[identity?.color] ?? BUILDER.BLUE_PASTEL);
  const codeColor = HERO_CODE[identity?.color] ?? BUILDER.BLUE_DARK;
  const line = 'border-black/15';
  const ink = '0,0,0';
  return (
    <section className={`relative border-b ${line} text-black`} style={{ backgroundColor: bg }}>
      <div className="absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: accent }} aria-hidden="true" />
      <div className={`relative max-w-6xl mx-auto border-x ${line} flex items-stretch`}>
        <div className="relative flex-1 min-w-0 px-6 sm:px-10 py-10 sm:py-14 pb-12 sm:pb-16 sm:min-h-[19rem] flex flex-col gap-6">
          <div className="absolute inset-0 pointer-events-none [mask-image:linear-gradient(to_right,black,transparent_85%)]" style={heroGrid(ink)} aria-hidden="true" />
          <CornerMark className="top-3 left-3" light />
          <CornerMark className="bottom-5 right-3" light />
          <div className="relative flex flex-col gap-6">
            <SectionHeader dark={false} codeColor={codeColor} as={as} code={code} title={title} subtitle={subtitle} align="left" maxWidth="max-w-3xl" className="mb-0" />
            {children}
          </div>
          <div className="absolute inset-x-0 bottom-0 h-2 opacity-70" style={heroRuler(ink)} aria-hidden="true" />
        </div>
        {(identity || aside) && (
          <div className={`w-14 sm:w-24 lg:w-36 shrink-0 border-l ${line} flex flex-col`}>
            {identity ? (
              <Tile color={identity.color} shape={identity.shape} />
            ) : (
              <div className="flex justify-center pt-10 sm:pt-14 pb-6">{aside}</div>
            )}
            <div className={`flex-1 min-h-6 border-t ${line} opacity-40`} style={hatch(accent)} aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Zona clara de lectura (ADR-011): papel con puntos en una capa -z-20 (debajo de los íconos
 * flotantes de DarkPage) y columna max-w-6xl con líneas de 1px. Los bloques internos son celdas
 * blancas separadas con `gap-px bg-black/15`; un bloque negro de vitrina también vale.
 */
export function LightZone({ children, className = '' }) {
  return (
    <div className="relative text-slate-900">
      <div className="absolute inset-0 -z-20 bg-builder-paper bg-builder-dots" aria-hidden="true" />
      <div className={`max-w-6xl mx-auto border-x border-black/15 ${className}`}>{children}</div>
    </div>
  );
}
