import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { COMMUNITY_INFO } from '@/data/communityData';
import { SOCIAL_LINKS } from '@/data/socialData';
import { ECOSYSTEM_MODULES, SECTION_IDENTITY } from '@/data/ecosystemData';
import { NEXT_EVENT } from '@/data/eventsData';
import { ROUTES } from '@constants';
import { useCountUp } from '@/hooks/useCountUp';
import CommunityMap from '@/components/sections/CommunityMap/CommunityMap';
import { BUILDER, Tile, PixelMark, CodeLine, DarkPage, CornerMark, HERO_GRID, HERO_RULER, hatch } from '@/components/builder';

/**
 * Home con el rebranding Builder híbrido (ADR-011):
 * zona negra con cuadrícula (hero, stats, próximo evento) y zona clara de lectura (ecosistema).
 */
const { GREEN, BLUE, PURPLE, PINK, ORANGE } = BUILDER;

const STAT_COLORS = [GREEN, PINK, BLUE, ORANGE];

// Escalera de figuras del hero (null = celda vacía).
const STAIR = [
  null, [PURPLE, 'dot'], [GREEN, 'arc'],
  null, null, [PINK, 'half'],
  [BLUE, 'star'], [ORANGE, 'bone'], null,
  null, [PURPLE, 'twin'], null,
];

const line = 'border-white/15';
const ext = { target: '_blank', rel: 'noopener noreferrer' };

/** Stat con count-up y una barra de color que se llena al entrar en pantalla. */
function Stat({ value, label, color, delay }) {
  const { elementRef, displayValue, hasStarted } = useCountUp(value, 1600);
  return (
    <div ref={elementRef} className="relative bg-black px-6 sm:px-8 py-8 overflow-hidden">
      <p className="font-mono text-4xl sm:text-5xl tabular-nums" style={{ color }}>{displayValue}</p>
      <p className="mt-2 text-sm text-white/60">{label}</p>
      <span
        aria-hidden="true"
        className="absolute left-0 bottom-0 h-1 w-full origin-left transition-transform duration-[1600ms] ease-out motion-reduce:transition-none"
        style={{ backgroundColor: color, transform: `scaleX(${hasStarted ? 1 : 0})`, transitionDelay: `${delay}ms` }}
      />
    </div>
  );
}

export default function HomePage() {
  const whatsapp = SOCIAL_LINKS.find((s) => s.name === 'WhatsApp')?.url || '#';
  const meetup = SOCIAL_LINKS.find((s) => s.name === 'Meetup')?.url || '#';

  return (
    <DarkPage>

      {/* ───────────── Zona negra ───────────── */}
      <div className={`max-w-6xl mx-auto border-x ${line}`}>
        {/* Hero */}
        <section className={`grid lg:grid-cols-[minmax(0,1fr)_240px] border-b ${line}`}>
          <div className="relative px-6 sm:px-10 py-12 sm:py-16 flex flex-col gap-6">
            {/* Detalles de plano técnico, como en PageHero */}
            <div className="absolute inset-0 -z-10 pointer-events-none [mask-image:linear-gradient(to_right,black,transparent_85%)]" style={HERO_GRID} aria-hidden="true" />
            <CornerMark className="top-3 left-3" />
            <CornerMark className="bottom-5 right-3" />
            <div className="absolute inset-x-0 bottom-0 h-2 opacity-70" style={HERO_RULER} aria-hidden="true" />
            <CodeLine lang="yaml" color={PURPLE}>campus: &quot;Ciudadela Universitaria UG&quot;</CodeLine>
            <h1 className="font-mono text-4xl sm:text-5xl lg:text-[3.45rem] leading-[1.05] tracking-tight">
              Impulsamos el futuro de la tecnología en la Universidad de Guayaquil
            </h1>
            <p className="text-white/70 max-w-xl leading-relaxed">
              Comunidad en la FCMF. Te guiamos con talleres prácticos, preparación para certificaciones oficiales,
              retos y acceso a los mejores beneficios para estudiantes.
            </p>
            <div className="flex flex-wrap gap-3">
              <a {...ext} href={whatsapp} className="inline-flex items-center gap-2 px-5 py-3 bg-white text-black font-mono text-sm hover:bg-builder-green transition-colors">
                Unirse a la Comunidad <ArrowRight className="w-4 h-4" />
              </a>
              <Link to={ROUTES.REWARDS.ROOT} className="inline-flex items-center gap-2 px-5 py-3 border border-white/70 bg-black font-mono text-sm hover:bg-neutral-900 transition-colors">
                Desbloquear beneficios ($30 + 12M)
              </Link>
              <a {...ext} href={meetup} className="inline-flex items-center gap-1 px-2 py-3 font-mono text-sm underline underline-offset-4 hover:text-builder-green">
                Meetup oficial <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
          <div className={`hidden lg:grid grid-cols-3 content-start border-l ${line}`}>
            {STAIR.map((c, i) =>
              c ? <Tile key={i} color={c[0]} shape={c[1]} /> : <div key={i} className="aspect-square opacity-20" style={hatch('#fff')} aria-hidden="true" />
            )}
          </div>
        </section>

        {/* Foto (LCP): mismos srcset/sizes que el preload de build-seo.mjs */}
        <figure className={`border-b ${line}`}>
          <img
            src="/images/community_day_ug-1024.webp"
            srcSet="/images/community_day_ug-640.webp 640w, /images/community_day_ug-768.webp 768w, /images/community_day_ug-1024.webp 1024w, /images/community_day_ug-1400.webp 1400w"
            sizes="(max-width: 1023px) 100vw, 1152px"
            width="1400"
            height="1050"
            alt="Comunidad AWS SBG Universidad de Guayaquil frente a la facultad"
            className="w-full aspect-[16/9] sm:aspect-[21/9] object-cover"
            fetchPriority="high"
          />
          <figcaption className={`flex flex-col sm:flex-row border-t ${line}`}>
            <span className="flex-1 px-6 sm:px-10 py-4 font-mono text-sm sm:text-base">Comunidad Oficial AWS SBG at Universidad de Guayaquil</span>
            <span className={`px-6 sm:px-10 py-4 sm:border-l ${line} font-mono text-xs text-white/55 flex items-center`}>Facultad de Ciencias Matemáticas y Físicas</span>
          </figcaption>
        </figure>

        {/* Stats */}
        <section className={`grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/15 border-b ${line}`}>
          {COMMUNITY_INFO.stats.map((s, i) => (
            <Stat key={s.label} value={s.value} label={s.label} color={STAT_COLORS[i % STAT_COLORS.length]} delay={i * 120} />
          ))}
        </section>

        {/* Próximo evento */}
        {NEXT_EVENT && (
          <Link to={ROUTES.NEXT_EVENT} className="group flex items-stretch hover:bg-white/5 transition-colors">
            <div className="w-16 sm:w-20 shrink-0"><Tile color={SECTION_IDENTITY.events.color} shape={SECTION_IDENTITY.events.shape} /></div>
            <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 sm:px-8 py-4">
              <div>
                <p className="font-mono text-xs text-white/50">
                  {NEXT_EVENT.isUpcoming ? 'Próximo evento' : 'Último evento · Grabación disponible'} · {NEXT_EVENT.date}
                </p>
                <p className="font-mono text-lg sm:text-xl">{NEXT_EVENT.title}</p>
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-sm group-hover:text-builder-green">Ver detalles <ArrowRight className="w-4 h-4" /></span>
            </div>
          </Link>
        )}
      </div>

      {/* Mapa de la comunidad en Ecuador: franja verde + mapa sticky con la lista de grupos */}
      <CommunityMap />

      {/* ───────────── Zona clara de lectura ───────────── */}
      <div className="relative text-black">
        {/* Fondo en capa -z-20, debajo de los íconos (-z-10) para que se vean también aquí */}
        <div className="absolute inset-0 -z-20 bg-builder-paper bg-builder-dots" aria-hidden="true" />
        <div className="max-w-6xl mx-auto border-x border-black/15">
          <div className="px-6 sm:px-10 pt-14 pb-8 space-y-3">
            <CodeLine lang="bash" color={BUILDER.BLUE_DARK} light>$ ls ~/portal-cloud-ug</CodeLine>
            <h2 className="font-mono text-3xl sm:text-4xl tracking-tight">Ecosistema de la Comunidad</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-black/15 border-y border-black/15">
            {ECOSYSTEM_MODULES.map((m) => {
              const { color, shape } = SECTION_IDENTITY[m.id] || { color: BLUE, shape: 'dot' };
              return (
                <Link key={m.id} to={m.to} className="group bg-white flex flex-col">
                  <div className="flex items-start justify-between border-b border-black/10">
                    <p className="px-6 pt-5 font-mono text-xs text-black/45">{m.to}</p>
                    <div className="w-14 transition-all duration-300 group-hover:w-20"><Tile color={color} shape={shape} /></div>
                  </div>
                  <div className="flex-1 flex flex-col gap-3 p-6">
                    <h3 className="font-mono text-xl">{m.title}</h3>
                    <p className="text-sm text-black/65 leading-relaxed">{m.description}</p>
                    <span className="mt-auto pt-2 inline-flex items-center gap-2 font-mono text-sm">
                      <span className="w-2.5 h-2.5" style={{ backgroundColor: color }} />
                      {m.actionText}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="h-14" />
        </div>
      </div>

      {/* Llamada a la acción final */}
      <section className="text-black bg-builder-green">
        <div className="max-w-6xl mx-auto border-x border-black/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 sm:px-10 py-10">
          <div className="flex items-center gap-4">
            <PixelMark size={34} />
            <p className="font-mono text-xl sm:text-3xl">Start building today.</p>
          </div>
          <a {...ext} href={whatsapp} className="inline-flex items-center gap-2 px-5 py-3 bg-black text-white font-mono text-sm hover:bg-neutral-800 transition-colors w-fit">
            Unirse por WhatsApp <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </DarkPage>
  );
}
