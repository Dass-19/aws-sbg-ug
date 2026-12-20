import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Video, Gauge, Timer, Coffee, PlayCircle, Check, ArrowUpRight, ArrowRight, ArrowLeft, ArrowUp } from 'lucide-react';
import { NEXT_EVENT as ev } from '@/data/eventsData';
import { ROUTES } from '@constants';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import { usePageSeo } from '@hooks/usePageSeo';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';
import { BUILDER, Tile, CodeLine } from '@/components/builder';

const { GREEN, BLUE, PURPLE, PINK, ORANGE } = BUILDER;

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
              {ev.videoEmbedUrl ? (
                <a href="#grabacion" className="inline-flex items-center gap-2 px-5 py-3 bg-white text-black font-mono text-sm hover:bg-builder-green transition-colors">
                  <PlayCircle className="w-4 h-4" aria-hidden="true" /> Ver grabación
                </a>
              ) : (
                <a {...ext} href={ev.link} className="inline-flex items-center gap-2 px-5 py-3 bg-white text-black font-mono text-sm hover:bg-builder-green transition-colors">
                  {ev.actionLabel} <ArrowRight className="w-4 h-4" />
                </a>
              )}
              {ev.videoEmbedUrl ? (
                <a {...ext} href={ev.link} className="inline-flex items-center gap-2 px-5 py-3 border border-white/70 bg-black font-mono text-sm hover:bg-neutral-900 transition-colors">
                  {ev.actionLabel} <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <a {...ext} href={ev.locationUrl} className="inline-flex items-center gap-2 px-5 py-3 border border-white/70 bg-black font-mono text-sm hover:bg-neutral-900 transition-colors">
                  <Video className="w-4 h-4" /> Unirse por Google Meet <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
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

          <section id="acceso" className="space-y-4 scroll-mt-6">
            {ev.videoEmbedUrl ? (
              <>
                <CodeLine lang="json" color={PINK}>{'{'} &quot;estado&quot;: &quot;Finalizado&quot;, &quot;modalidad&quot;: &quot;Virtual&quot; {'}'}</CodeLine>
                <h2 className={h2}>Sesión finalizada · Grabación disponible</h2>
                <div className="border-2 p-6 space-y-5 bg-neutral-950" style={{ borderColor: BLUE }}>
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 shrink-0 flex items-center justify-center" style={{ backgroundColor: BLUE }}>
                      <PlayCircle className="w-5 h-5 text-white" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block font-mono text-xs uppercase tracking-widest text-white/60">Modalidad</span>
                      <span className="block font-mono text-sm sm:text-base text-white">
                        {ev.location} — ya se llevó a cabo
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="#grabacion"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-black font-mono text-sm hover:bg-builder-green transition-colors"
                    >
                      <PlayCircle className="w-4 h-4" aria-hidden="true" /> Ir a la grabación
                    </a>
                    {ev.videoUrl && (
                      <a
                        {...ext}
                        href={ev.videoUrl}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-white/70 bg-black font-mono text-sm hover:bg-neutral-900 transition-colors"
                      >
                        Abrir en Drive <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <CodeLine lang="json" color={PINK}>{'{'} &quot;modalidad&quot;: &quot;Virtual&quot;, &quot;plataforma&quot;: &quot;Google Meet&quot; {'}'}</CodeLine>
                <h2 className={h2}>{ev.location}</h2>
                <div className="border-2 p-6 space-y-5 bg-neutral-950" style={{ borderColor: BLUE }}>
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 shrink-0 flex items-center justify-center" style={{ backgroundColor: BLUE }}>
                      <Video className="w-5 h-5 text-white" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block font-mono text-xs uppercase tracking-widest text-white/60">Enlace de la sesión</span>
                      <a
                        {...ext}
                        href={ev.locationUrl}
                        className="block font-mono text-sm sm:text-base text-white underline underline-offset-4 hover:text-builder-green break-all"
                      >
                        {ev.locationUrl}
                      </a>
                    </div>
                  </div>
                  <a
                    {...ext}
                    href={ev.locationUrl}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-black font-mono text-sm hover:bg-builder-green transition-colors"
                  >
                    <Video className="w-4 h-4" /> Unirse a Google Meet <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Grabación de esta sesión (cuando ya finalizó) */}
        {ev.videoEmbedUrl && (
          <section id="grabacion" className="space-y-5 scroll-mt-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-3">
                <CodeLine lang="mongosh" color={GREEN}>db.grabaciones.findOne({'{'} evento: &quot;DocumentDB&quot; {'}'})</CodeLine>
                <h2 className={`${h2} flex items-center gap-2`}>
                  <PlayCircle className="w-6 h-6" style={{ color: GREEN }} aria-hidden="true" /> Grabación de la sesión
                </h2>
                <p className="text-white/70 max-w-2xl">
                  Esta sesión se realizó de forma virtual. Aquí puedes ver la grabación completa de <strong className="text-white">{ev.title}</strong>.
                </p>
              </div>
              {ev.videoUrl && (
                <a {...ext} href={ev.videoUrl} className="inline-flex items-center gap-1 font-mono text-sm underline underline-offset-4 hover:text-builder-green shrink-0">
                  Ver en Drive <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
            <div className="aspect-video w-full border-2" style={{ borderColor: GREEN }}>
              <iframe
                title={`Grabación · ${ev.title}`}
                src={ev.videoEmbedUrl}
                className="w-full h-full"
                allow="autoplay; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </section>
        )}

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
                {ev.speaker.name}. Mira la grabación antes de la sesión para llegar con las bases de DynamoDB frescas.
              </p>
            </div>
            <div className="flex gap-5 font-mono text-sm shrink-0">
              <a {...ext} href={part1.videoUrl} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-builder-green">
                Ver en Drive <ArrowUpRight className="w-4 h-4" />
              </a>
              <a {...ext} href={part1.link} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-builder-green">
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
        className={`fixed z-40 bottom-6 right-6 sm:right-8 w-11 h-11 flex items-center justify-center bg-builder-green hover:bg-white text-black transition-all duration-300 ${
          showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </div>
  );
}
