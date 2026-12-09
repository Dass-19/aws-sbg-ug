import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Gauge, Timer, Coffee, PlayCircle, Check, ArrowUpRight, ArrowRight, ArrowLeft, ArrowUp } from 'lucide-react';
import { NEXT_EVENT as ev } from '@/data/eventsData';
import { ROUTES } from '@constants';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import { usePageSeo } from '@hooks/usePageSeo';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';

// Paleta del AWS Builder design tool (awsbuildercommunitydesign.manyone.com).
// Ember Modern Mono es propietaria: JetBrains Mono (font-mono del proyecto) la sustituye.
const GREEN = '#6EE750';
const BLUE = '#0578FF';
const PURPLE = '#B052FF';
const PINK = '#FF4D8B';
const ORANGE = '#FF6200';

// Formas geométricas negras sobre tile de color, al estilo del kit (dibujadas aquí, no copiadas).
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
};

function Tile({ color, shape, className = '' }) {
  return (
    <div className={`aspect-square ${className}`} style={{ backgroundColor: color }} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="w-full h-full fill-black">{SHAPES[shape]}</svg>
    </div>
  );
}

const HERO_TILES = [
  [PURPLE, 'dot'], [GREEN, 'arc'], [PINK, 'half'],
  [BLUE, 'trio'], [ORANGE, 'bone'], [PURPLE, 'twin'],
];

const FACTS = [
  { icon: Calendar, label: 'Fecha', value: ev.date, color: GREEN },
  { icon: Clock, label: 'Hora', value: ev.time, color: BLUE },
  { icon: Gauge, label: 'Nivel', value: ev.level, color: PURPLE },
  { icon: Timer, label: 'Duración', value: ev.duration, color: PINK },
];

const ext = { target: '_blank', rel: 'noopener noreferrer' };
const eyebrow = 'font-mono text-xs sm:text-sm uppercase tracking-widest text-white/60';

// Línea de código sobre cada título, como el `code` del SectionHeader del sitio, en versión oscura.
function CodeLine({ lang, color, children }) {
  return (
    <p className="font-mono text-xs sm:text-sm tracking-tight">
      <span className="text-white/40 mr-2">{lang}</span>
      <span style={{ color }}>{children}</span>
    </p>
  );
}
const h2 = 'font-mono text-xl sm:text-2xl text-white tracking-tight';

export default function NextEventPage() {
  const part1 = ev.previousPart;

  usePageSeo(ROUTES.NEXT_EVENT);
  const showTop = useScrollThreshold(380);

  // Fondo y scrollbar oscuros solo mientras esta página está montada.
  useEffect(() => {
    const root = document.documentElement.style;
    root.background = '#000';
    root.scrollbarColor = '#3a3a3a #000';
    return () => {
      root.background = '';
      root.scrollbarColor = '';
    };
  }, []);

  return (
    <div className="isolate relative animate-in fade-in duration-200 bg-black text-white min-h-screen">
      {/* Íconos en blanco y algo más visibles, solo en esta página */}
      <div className="[&_svg]:!text-white [&_svg]:![--icon-opacity:0.14]">
        <FloatingAwsIcons />
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-14">
        <Link to={ROUTES.HOME} className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/40 bg-black font-mono text-sm hover:bg-white hover:text-black transition-colors">
          <ArrowLeft className="w-4 h-4" /> Ir a la página principal
        </Link>

        {/* Hero */}
        <section className="!mt-6 grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 items-center">
          <div className="space-y-6">
            <CodeLine lang="mongosh" color={GREEN}>db.eventos.findOne({'{'} parte: 2, fecha: "2026-12-17" {'}'})</CodeLine>
            <h1 className="font-mono text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight">{ev.title}</h1>
            <p className="text-white/75 leading-relaxed max-w-xl">{ev.description}</p>

            <div className="flex flex-wrap gap-3">
              <a {...ext} href={ev.link} className="inline-flex items-center gap-2 px-5 py-3 bg-white text-black font-mono text-sm hover:bg-[#6EE750] transition-colors">
                {ev.actionLabel} <ArrowRight className="w-4 h-4" />
              </a>
              <a href="#ubicacion" className="inline-flex items-center gap-2 px-5 py-3 border border-white/70 bg-black font-mono text-sm hover:bg-neutral-900 transition-colors">
                <MapPin className="w-4 h-4" /> Cómo llegar
              </a>
            </div>
          </div>

          <div className="grid grid-cols-3 max-w-md w-full mx-auto lg:mr-0">
            {HERO_TILES.map(([c, s], i) => (
              <Tile key={i} color={c} shape={s} />
            ))}
            {/* Speaker */}
            <figure className="col-span-3 grid grid-cols-3">
              <img
                src={ev.speaker.avatar}
                alt={ev.speaker.name}
                className="col-span-2 row-span-2 w-full aspect-square object-cover bg-white"
                fetchpriority="high"
              />
              <Tile color={GREEN} shape="dot" />
              <Tile color={PINK} shape="half" />
              <figcaption className="col-span-3 px-4 py-3" style={{ backgroundColor: BLUE }}>
                <span className="block font-mono text-lg">{ev.speaker.name}</span>
                <span className="text-sm text-white/80">Speaker · {ev.speaker.role}</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Datos clave */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 border border-white/15">
          {FACTS.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="p-5 border border-white/15 flex flex-col gap-3">
              <Icon className="w-5 h-5" style={{ color }} aria-hidden="true" />
              <dt className={eyebrow}>{label}</dt>
              <dd className="font-mono text-base sm:text-lg -mt-1">{value}</dd>
            </div>
          ))}
        </dl>

        {/* Refrigerio */}
        {ev.refreshment && (
          <section className="flex items-stretch" style={{ backgroundColor: ORANGE }}>
            <div className="w-20 sm:w-28 shrink-0 bg-black/15 flex items-center justify-center">
              <Coffee className="w-9 h-9 text-black" aria-hidden="true" />
            </div>
            <p className="p-5 sm:p-6 text-black">
              <span className="block font-mono text-lg sm:text-xl">Refrigerio al finalizar el evento</span>
              Quédate al cierre para compartir y hacer networking con la comunidad.
            </p>
          </section>
        )}

        {/* Agenda + Ubicación */}
        <div className="grid lg:grid-cols-2 gap-10">
          <section className="space-y-5">
            <CodeLine lang="mongosh" color={BLUE}>db.clubs.find({'{'} &quot;miembros.rol&quot;: &quot;builder&quot; {'}'})</CodeLine>
            <h2 className={h2}>¿Qué haremos durante la sesión?</h2>
            <ul className="space-y-4">
              {ev.highlights.map((h, i) => (
                <li key={h} className="flex gap-3 text-white/80">
                  <span className="w-6 h-6 shrink-0 flex items-center justify-center" style={{ backgroundColor: [GREEN, BLUE, PINK][i % 3] }}>
                    <Check className="w-4 h-4 text-black" aria-hidden="true" />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
            <p className="text-sm text-white/50">Ideal tener nociones básicas de JSON y conceptos generales de AWS.</p>
          </section>

          <section id="ubicacion" className="space-y-4 scroll-mt-6">
            <CodeLine lang="json" color={PINK}>{'{'} &quot;lugar&quot;: &quot;FCMF&quot;, &quot;ciudad&quot;: &quot;Guayaquil&quot; {'}'}</CodeLine>
            <h2 className={h2}>{ev.location}</h2>
            <p className="text-sm text-white/60">{ev.address}</p>
            <iframe
              title={`Mapa · ${ev.location}`}
              src={ev.mapEmbedUrl}
              className="w-full h-72 border-2"
              style={{ borderColor: BLUE }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a {...ext} href={ev.locationUrl} className="inline-flex items-center gap-1 font-mono text-sm underline underline-offset-4 hover:text-[#6EE750]">
              Abrir en Google Maps <ArrowUpRight className="w-4 h-4" />
            </a>
          </section>
        </div>

        {/* Parte 1 */}
        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3">
              <CodeLine lang="bash" color={PURPLE}>$ aws dynamodb scan --table-name CampusEvents</CodeLine>
              <h2 className={`${h2} flex items-center gap-2`}>
                <PlayCircle className="w-6 h-6" style={{ color: PURPLE }} aria-hidden="true" /> ¿No estuviste en la primera parte?
              </h2>
              <p className="text-white/70 max-w-2xl">
                Esta sesión continúa <strong className="text-white">{part1.title}</strong>, dictado también por{' '}
                {ev.speaker.name}. Mira la grabación antes de venir para llegar con las bases de DynamoDB frescas.
              </p>
            </div>
            <div className="flex gap-5 font-mono text-sm shrink-0">
              <a {...ext} href={part1.videoUrl} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[#6EE750]">
                Ver en Drive <ArrowUpRight className="w-4 h-4" />
              </a>
              <a {...ext} href={part1.link} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[#6EE750]">
                Parte 1 en Meetup <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
          <div className="aspect-video w-full border-2" style={{ borderColor: PURPLE }}>
            <iframe
              title={`Grabación · ${part1.title}`}
              src={part1.videoEmbedUrl}
              className="w-full h-full"
              allow="autoplay; fullscreen"
              loading="lazy"
            />
          </div>
        </section>

        <div className="flex justify-center">
          <Link to={ROUTES.EVENTS} className="inline-flex items-center gap-2 px-5 py-3 border border-white/70 bg-black font-mono text-sm hover:bg-neutral-900 transition-colors">
            Ver todos los eventos de la comunidad <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Volver arriba"
        className={`fixed z-40 bottom-6 right-6 sm:right-8 w-11 h-11 flex items-center justify-center bg-[#6EE750] hover:bg-white text-black transition-all duration-300 ${
          showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </div>
  );
}
