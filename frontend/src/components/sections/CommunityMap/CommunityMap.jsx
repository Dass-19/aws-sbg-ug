import React, { useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { BUILDER, PageHero, LightZone } from '@/components/builder';
import {
  ECUADOR_PATH,
  project,
  GROUP_TYPES,
  COMMUNITY_BUILDERS_EC,
  EC_CITIES,
} from '@/data/communityMapData';

const TYPE_COLOR = { sbg: BUILDER.GREEN, ug: BUILDER.BLUE };
const ext = { target: '_blank', rel: 'noopener noreferrer' };

const countOf = (type) => EC_CITIES.reduce((n, c) => n + c.groups.filter((g) => g.type === type).length, 0);

// Lienzo con margen para la regla de coordenadas (el contorno ocupa 0..580 × 0..655).
const VIEWBOX = '-46 -40 646 730';

// Anillos del contorno, leídos del path ("Mx y x y …Z").
const RINGS = ECUADOR_PATH.split('M').filter(Boolean).map((r) => {
  const n = r.replace('Z', '').trim().split(/\s+/).map(Number);
  const pts = [];
  for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1]]);
  return pts;
});

const inside = (x, y) =>
  RINGS.some((ring) => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  });

/**
 * Ecuador en píxeles (como el pixel mark): una celda cada 10 unidades dentro del contorno.
 * `heat` (0..1) sube cerca de las ciudades con grupos y crece con la cantidad.
 * ponytail: se calcula una vez al cargar el módulo (~3 800 pruebas); precalcular si el paso baja.
 */
const STEP = 10;
const PIXELS = [];
for (let y = STEP / 2; y < 655; y += STEP) {
  for (let x = STEP / 2; x < 580; x += STEP) {
    if (!inside(x, y)) continue;
    let heat = 0;
    for (const c of EC_CITIES) {
      const [cx, cy] = project(c.lat, c.lng);
      const r = 26 + c.groups.length * 9;
      heat = Math.max(heat, 1 - Math.hypot(x - cx, y - cy) / r);
    }
    PIXELS.push({ x, y, heat });
  }
}

const LAT_TICKS = [1, 0, -1, -2, -3, -4, -5];
const LNG_TICKS = [-81, -80, -79, -78, -77, -76];
const latLabel = (l) => (l === 0 ? '0°' : `${Math.abs(l)}°${l > 0 ? 'N' : 'S'}`);

const LABEL_POS = {
  right: (s) => ({ dx: s / 2 + 6, dy: 4, anchor: 'start' }),
  left: (s) => ({ dx: -s / 2 - 6, dy: 4, anchor: 'end' }),
  bottom: (s) => ({ dx: 0, dy: s / 2 + 18, anchor: 'middle' }),
};

/** Cuadro de una ciudad: total de grupos, barra por tipo y nombre. */
function CityMarker({ city, active, onSelect }) {
  const [x, y] = project(city.lat, city.lng);
  const [nx, ny] = city.nudge || [0, 0];
  const cx = x + nx;
  const cy = y + ny;
  const total = city.groups.length;
  const s = 18 + total * 3;
  const sbg = city.groups.filter((g) => g.type === 'sbg').length;
  const label = LABEL_POS[city.label || 'right'](s);

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${city.name}: ${total} ${total === 1 ? 'grupo' : 'grupos'}`}
      aria-pressed={active}
      onClick={() => onSelect(city.id)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(city.id))}
      className="cursor-pointer outline-none group"
    >
      {(nx !== 0 || ny !== 0) && (
        <>
          <line x1={x} y1={y} x2={cx} y2={cy} stroke="black" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx={x} cy={y} r="2.5" fill="black" />
        </>
      )}
      {active && (
        <rect
          x={cx - s / 2 - 6}
          y={cy - s / 2 - 6}
          width={s + 12}
          height={s + 12}
          fill="none"
          stroke="black"
          strokeDasharray="3 3"
          className="motion-safe:animate-[spin_12s_linear_infinite]"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      )}
      <rect
        x={cx - s / 2}
        y={cy - s / 2}
        width={s}
        height={s}
        fill={active ? BUILDER.GREEN : 'black'}
        stroke="black"
        className="transition-colors group-hover:fill-[#333] group-focus-visible:stroke-[3]"
        style={active ? { fill: BUILDER.GREEN } : undefined}
      />
      {/* Barra por tipo: verde SBG, azul UG */}
      <rect x={cx - s / 2} y={cy + s / 2} width={(s * sbg) / total} height="4" fill={TYPE_COLOR.sbg} />
      <rect x={cx - s / 2 + (s * sbg) / total} y={cy + s / 2} width={(s * (total - sbg)) / total} height="4" fill={TYPE_COLOR.ug} />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fill={active ? 'black' : 'white'}>
        {total}
      </text>
      <text x={cx + label.dx} y={cy + label.dy} textAnchor={label.anchor} fontSize="10" letterSpacing="0.5" fill="black">
        {city.name.toUpperCase()}
      </text>
    </g>
  );
}

/**
 * Mapa de la comunidad AWS en Ecuador (Home, zona clara): SBG y User Groups por ciudad.
 * Por defecto lista todos los grupos por ciudad; tocar una ciudad en el mapa filtra y tocarla de nuevo quita el filtro.
 */
export default function CommunityMap() {
  const [activeId, setActiveId] = useState(null);
  const city = EC_CITIES.find((c) => c.id === activeId);
  const shown = city ? [city] : EC_CITIES;
  const gridRef = useRef(null);
  // Al filtrar, la lista se acorta: si el bloque quedó arriba de la pantalla, se vuelve a su inicio.
  const toggleCity = (id) => {
    setActiveId((prev) => (prev === id ? null : id));
    const top = gridRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) gridRef.current.scrollIntoView({ block: 'start' });
  };
  const totals = [
    { n: countOf('sbg'), label: GROUP_TYPES.sbg.label, color: TYPE_COLOR.sbg },
    { n: countOf('ug'), label: GROUP_TYPES.ug.label, color: TYPE_COLOR.ug },
    { n: COMMUNITY_BUILDERS_EC, label: 'Community Builders', color: BUILDER.PURPLE },
  ];
  const [, equatorY] = project(0, 0);

  return (
    <section id="mapa-comunidad" aria-label="Comunidad AWS en Ecuador">
      <PageHero
        as="h2"
        light
        code={{ lang: 'sql', line: "SELECT ciudad, COUNT(*) FROM comunidad_aws WHERE pais = 'EC' GROUP BY ciudad;" }}
        title="Comunidad AWS en Ecuador"
        subtitle="No estamos solos: Student Builder Groups y User Groups en todo el país. Toca una ciudad en el mapa para filtrar sus grupos y únete a su Meetup."
        identity={{ color: BUILDER.GREEN, shape: 'dot' }}
      >
        {/* Totales */}
        <div className="grid grid-cols-3 border border-black/15 divide-x divide-black/15 max-w-2xl bg-white">
          {totals.map((t) => (
            <div key={t.label} className="px-4 sm:px-6 py-4">
              <p className="font-mono text-3xl sm:text-5xl tabular-nums">{t.n}</p>
              <p className="mt-1 flex items-center gap-2 text-[11px] sm:text-sm text-black/60">
                <span className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: t.color }} aria-hidden="true" />
                {t.label}
              </p>
            </div>
          ))}
        </div>
      </PageHero>

      <LightZone>
      <div ref={gridRef} className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-px bg-black/15 border-b border-black/15">
        {/* Mapa: en escritorio queda fijo (sticky) mientras la lista de grupos baja con el scroll de la página */}
        <div className="bg-white">
        <div className="relative p-4 sm:p-8 pb-10 sm:pb-12 flex items-center lg:sticky lg:top-0 lg:h-screen lg:max-h-[760px]">
          <svg viewBox={VIEWBOX} className="w-full max-w-[600px] mx-auto h-auto lg:h-full font-mono" role="group" aria-label="Mapa de grupos AWS por ciudad en Ecuador">
            {/* Regla de coordenadas: meridianos y paralelos cada grado */}
            <g aria-hidden="true" fill="black" fillOpacity="0.45" fontSize="9">
              {LAT_TICKS.map((l) => {
                const [, y] = project(l, -81);
                return (
                  <g key={l}>
                    <line x1="-12" y1={y} x2="600" y2={y} stroke="black" strokeOpacity="0.07" />
                    <line x1="-20" y1={y} x2="-10" y2={y} stroke="black" strokeOpacity="0.6" />
                    <text x="-24" y={y + 3} textAnchor="end">{latLabel(l)}</text>
                  </g>
                );
              })}
              {LNG_TICKS.map((l) => {
                const [x] = project(0, l);
                return (
                  <g key={l}>
                    <line x1={x} y1="-14" x2={x} y2="680" stroke="black" strokeOpacity="0.07" />
                    <line x1={x} y1="-22" x2={x} y2="-12" stroke="black" strokeOpacity="0.6" />
                    <text x={x} y="-28" textAnchor="middle">{`${Math.abs(l)}°W`}</text>
                  </g>
                );
              })}
              {/* Marco */}
              <rect x="-12" y="-14" width="612" height="694" fill="none" stroke="black" strokeOpacity="0.25" />
            </g>

            {/* Ecuador en píxeles: gris de base, verde cerca de los grupos */}
            <g aria-hidden="true">
              {PIXELS.map((p) => (
                <rect
                  key={`${p.x}-${p.y}`}
                  x={p.x - 3.6}
                  y={p.y - 3.6}
                  width="7.2"
                  height="7.2"
                  fill={p.heat > 0 ? BUILDER.GREEN : 'black'}
                  fillOpacity={p.heat > 0 ? 0.25 + p.heat * 0.65 : 0.12}
                />
              ))}
            </g>
            <path d={ECUADOR_PATH} fill="none" stroke="black" strokeOpacity="0.45" strokeWidth="1" strokeLinejoin="round" aria-hidden="true" />

            {/* Contexto */}
            <g aria-hidden="true" fontSize="10" letterSpacing="3" fill="black" fillOpacity="0.4">
              <text x="430" y="18">COLOMBIA</text>
              <text x="470" y="610">PERÚ</text>
              <text x="0" y="585" letterSpacing="1">OCÉANO</text>
              <text x="0" y="599" letterSpacing="1">PACÍFICO</text>
              <text x="0" y="625" fontSize="8" letterSpacing="1">← GALÁPAGOS · 1 000 KM</text>
            </g>

            {/* Línea ecuatorial */}
            <line x1="-12" y1={equatorY} x2="600" y2={equatorY} stroke="black" strokeOpacity="0.5" strokeDasharray="6 4" aria-hidden="true" />
            <text x="-6" y={equatorY - 6} fontSize="9" fill="black" fillOpacity="0.6" aria-hidden="true">LÍNEA ECUATORIAL</text>

            {/* Escala (1° ≈ 111 km) y norte */}
            <g aria-hidden="true" fill="black" fontSize="9">
              <path d="M490 662v6h90v-6" fill="none" stroke="black" />
              <line x1="535" y1="665" x2="535" y2="668" stroke="black" />
              <text x="535" y="656" textAnchor="middle" fillOpacity="0.6">100 KM</text>
              <path d="M564 560l8 -22l8 22l-8 -6z" />
              <text x="572" y="576" textAnchor="middle" fillOpacity="0.6">N</text>
            </g>
            {EC_CITIES.map((c) => (
              <CityMarker key={c.id} city={c} active={c.id === activeId} onSelect={toggleCity} />
            ))}
          </svg>
          <p className="absolute left-4 sm:left-8 bottom-3 font-mono text-[10px] text-black/40">Ecuador continental · Natural Earth · {PIXELS.length} px</p>
        </div>
        </div>

        {/* Grupos: todos de corrido; al tocar una ciudad en el mapa se filtran */}
        <div className="bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-black/45">~/ecuador{city ? `/${city.id}` : ''}</p>
              <h3 className="font-mono text-2xl mt-1">{city ? city.name : 'Todas las ciudades'}</h3>
              <p className="font-mono text-xs text-black/50 mt-1">
                {shown.reduce((n, c) => n + c.groups.length, 0)} grupos{!city && ` · ${EC_CITIES.length} ciudades`}
              </p>
            </div>
            {city && (
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-black font-mono text-xs hover:bg-black hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Ver todas
              </button>
            )}
          </div>

          <div className="mt-5 space-y-6" aria-live="polite">
            {shown.map((c) => (
              <div key={c.id}>
                {!city && (
                  <p className="flex items-center gap-2 mb-2 font-mono text-xs uppercase tracking-wider text-black/60">
                    {c.name} <span className="flex-1 h-px bg-black/15" aria-hidden="true" /> {c.groups.length}
                  </p>
                )}
                <ul className="space-y-2">
                  {c.groups.map((g) => (
                    <li key={g.url}>
                      <a
                        {...ext}
                        href={g.url}
                        className="group/row flex items-center justify-between gap-3 p-3 border border-black/15 hover:bg-black hover:text-white transition-colors"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: TYPE_COLOR[g.type] }} aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block text-sm leading-snug">{g.name}</span>
                            <span className="block font-mono text-[10px] text-black/50 group-hover/row:text-white/60">
                              {GROUP_TYPES[g.type].short}
                              {g.isHome && ' · nosotros'}
                            </span>
                          </span>
                        </span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      </LightZone>
    </section>
  );
}
