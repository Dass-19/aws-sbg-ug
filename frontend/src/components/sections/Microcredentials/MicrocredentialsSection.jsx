import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Lightbulb,
  Search,
  ShieldAlert,
  Sparkles,
  Terminal,
  Timer,
  Wrench,
  X,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui';
import { BUILDER, DarkPage, PageHero, LightZone } from '@/components/builder';
import { useInView } from '@/hooks/useInView';
import { ROUTES } from '@constants';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import {
  DIFFICULTY_FILTERS,
  MICROCREDENTIALS_RANKING,
  MICROCREDENTIALS_RULES,
  MICROCREDENTIALS_TIPS,
  SKILL_BUILDER_MICROCREDENTIALS_URL,
} from '@/data/microcredentialsData';

const PAGE_SIZE = 5;

// Identidad Rewards (ADR-011): verde Builder + figura arc.
const { color: PAGE_COLOR } = SECTION_IDENTITY.microcredentials;

const COMPACT_STATS = [
  { id: 'free', icon: Sparkles, color: BUILDER.GREEN, value: '100% Gratuitas', sub: 'Sin suscripción paga' },
  { id: 'console', icon: Terminal, color: BUILDER.BLUE, value: 'Consola AWS Real', sub: 'Cero opción múltiple' },
  { id: 'objectives', icon: CheckCircle2, color: BUILDER.PURPLE, value: '6–7 Objetivos', sub: 'Validate en tiempo real' },
  { id: 'cooldown', icon: Timer, color: BUILDER.ORANGE, value: '25 días cooldown', sub: 'Si no apruebas el intento' },
];

// Escala de dificultad con la paleta Builder: el color va en el marcador, el texto queda negro.
const DIFFICULTY_COLORS = {
  'easy-medium': BUILDER.GREEN,
  medium: BUILDER.BLUE,
  'medium-high': BUILDER.ORANGE,
  high: BUILDER.PINK,
};

const reveal = (visible) =>
  `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 motion-reduce:translate-y-0'
  }`;

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1';
const btnSecondary = `inline-flex items-center gap-1.5 px-3 py-1.5 border border-black bg-white font-mono text-xs hover:bg-black hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-black transition-colors cursor-pointer ${focusRing}`;

/** Número de regla en cuadro negro. */
function RuleNum({ children }) {
  return <span className="font-mono text-xs bg-black text-white px-2 py-1 shrink-0 mt-0.5">{children}</span>;
}

export default function MicrocredentialsSection() {
  const [activeDifficulty, setActiveDifficulty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const searchInputId = useId();
  const rankingSectionRef = useRef(null);
  const { ref: rulesRef, isInView: rulesInView } = useInView({ threshold: 0.05 });
  const { ref: tipsRef, isInView: tipsInView } = useInView({ threshold: 0.05 });

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MICROCREDENTIALS_RANKING.filter((item) => {
      const matchesDifficulty =
        activeDifficulty === 'all' || item.difficultyTier === activeDifficulty;
      if (!matchesDifficulty) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.objectives.toLowerCase().includes(q) ||
        item.services.some((svc) => svc.toLowerCase().includes(q))
      );
    });
  }, [activeDifficulty, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeDifficulty, searchQuery]);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  const rangeStart = filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredItems.length);

  const handlePageChange = (nextPage) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    setCurrentPage(clamped);
    rankingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <DarkPage>
      <PageHero
        code={{
          lang: 'ts',
          line: 'const badge = await skillBuilder.demonstrate("AWS Microcredential");',
        }}
        title="AWS Microcredentials"
        subtitle="Laboratorios prácticos en consola real de AWS bajo tiempo límite y con insignia verificable en Credly. Revisa la ruta, servicios obligatorios y reglas antes de lanzar tu intento."
        identity={SECTION_IDENTITY.microcredentials}
      />

      {/* Zona clara de lectura */}
      <LightZone className="text-black pt-12">
      {/* 1. Barra de KPIs */}
      <section>
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-black/15 border-y border-black/15">
          {COMPACT_STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.id} className="relative bg-white flex items-center gap-3 px-4 sm:px-6 py-4">
                <span className="w-9 h-9 grid place-items-center shrink-0" style={{ backgroundColor: stat.color }}>
                  <Icon aria-hidden="true" className="w-4 h-4 text-black" />
                </span>
                <div className="min-w-0">
                  <dt className="font-mono text-xs sm:text-sm leading-tight">{stat.value}</dt>
                  <dd className="text-[11px] text-black/55 leading-snug mt-0.5">{stat.sub}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </section>

      {/* 2. Ruta por dificultad: panel con filtros, filas y paginación de 5 */}
      <section ref={rankingSectionRef} id="ruta-microcredenciales" className="scroll-mt-16 pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-6 sm:px-10 mb-5">
          <div>
            <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-2">
              <span className="text-black/45 mr-2">sql</span>
              <span className="text-builder-greenDark">
                SELECT * FROM microcredentials ORDER BY dificultad ASC LIMIT 5;
              </span>
            </p>
            <h2 className="font-mono font-normal text-2xl sm:text-3xl tracking-tight">
              Ruta recomendada: de menor a mayor dificultad
            </h2>
          </div>
          <p aria-live="polite" className="text-xs font-mono text-black/55 shrink-0">
            {filteredItems.length === 0
              ? '0 resultados'
              : `${rangeStart}–${rangeEnd} de ${filteredItems.length} · Pág. ${safePage}/${totalPages}`}
          </p>
        </div>

        <div className="bg-white border-y border-black/15">
          {/* Barra de filtros */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-black/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0" role="group" aria-label="Filtrar por dificultad">
              {DIFFICULTY_FILTERS.map((filter) => {
                const isActive = activeDifficulty === filter.id;
                const color = DIFFICULTY_COLORS[filter.id];
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveDifficulty(filter.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs border transition-colors cursor-pointer ${focusRing} ${
                      isActive ? 'bg-black text-white border-black' : 'bg-white border-black/20 hover:border-black'
                    }`}
                  >
                    {color && <span className="w-2 h-2 shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />}
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <label htmlFor={searchInputId} className="sr-only">
                Buscar microcredencial o servicio AWS
              </label>
              <Search aria-hidden="true" className="w-3.5 h-3.5 text-black/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={searchInputId}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por servicio (Bedrock, IAM, Glue...)"
                className="w-full pl-9 pr-8 py-1.5 bg-white border border-black/20 font-mono text-xs sm:text-sm placeholder:text-black/40 focus:outline-none focus:border-black"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-black/45 hover:text-black p-1 cursor-pointer"
                >
                  <X aria-hidden="true" className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filas divididas por línea de 1px */}
          {paginatedItems.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="font-mono text-sm">No hay microcredenciales que coincidan con ese filtro.</p>
              <button
                type="button"
                onClick={() => {
                  setActiveDifficulty('all');
                  setSearchQuery('');
                }}
                className={`mt-4 ${btnSecondary}`}
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <ol role="list" className="divide-y divide-black/10">
              {paginatedItems.map((item) => (
                <li key={item.rank} className="group px-4 sm:px-6 py-4 sm:py-5 hover:bg-builder-paper/60 transition-colors">
                  <article className="flex flex-col sm:flex-row sm:items-start gap-3.5 sm:gap-5">
                    <div className="relative w-10 h-10 bg-black text-white font-mono text-xs flex items-center justify-center shrink-0">
                      <span className="sr-only">Puesto </span>#{item.num}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 bottom-0 h-1 w-full"
                        style={{ backgroundColor: DIFFICULTY_COLORS[item.difficultyTier] }}
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <h3 className="font-mono font-normal text-sm sm:text-base leading-snug">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 hover:underline underline-offset-4 ${focusRing}`}
                          >
                            <span>{item.title}</span>
                            <ExternalLink aria-hidden="true" className="w-3.5 h-3.5 text-black/45 shrink-0" />
                          </a>
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-black/15 font-mono text-[11px] whitespace-nowrap">
                            <span className="w-2 h-2" style={{ backgroundColor: DIFFICULTY_COLORS[item.difficultyTier] }} aria-hidden="true" />
                            {item.difficulty}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-black/15 font-mono text-[11px] whitespace-nowrap">
                            <Clock aria-hidden="true" className="w-3 h-3" />
                            {item.duration}
                          </span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir ${item.title} en AWS Skill Builder`}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 border border-black font-mono text-[11px] hover:bg-black hover:text-white transition-colors whitespace-nowrap ${focusRing}`}
                          >
                            <span>Skill Builder</span>
                            <ExternalLink aria-hidden="true" className="w-3 h-3" />
                          </a>
                        </div>
                      </header>

                      <p className="text-xs sm:text-sm text-black/65 leading-relaxed">{item.objectives}</p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-black/45 mr-0.5">
                          <Wrench aria-hidden="true" className="w-3 h-3" />
                          Stack:
                        </span>
                        {item.services.map((service) => (
                          <span key={service} className="px-2 py-0.5 bg-builder-paper text-[11px] font-mono text-black/75">
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          )}

          {/* Paginador */}
          {totalPages > 1 && (
            <nav
              aria-label="Paginación de microcredenciales"
              className="px-4 sm:px-6 py-3 border-t border-black/15 flex flex-wrap items-center justify-between gap-3"
            >
              <button type="button" onClick={() => handlePageChange(safePage - 1)} disabled={safePage === 1} className={btnSecondary}>
                <ChevronLeft aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </button>

              <ul role="list" className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                  const isCurrent = pageNum === safePage;
                  return (
                    <li key={pageNum}>
                      <button
                        type="button"
                        onClick={() => handlePageChange(pageNum)}
                        aria-label={`Ir a la página ${pageNum}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`min-w-8 h-8 px-2.5 font-mono text-xs border transition-colors cursor-pointer ${focusRing} ${
                          isCurrent ? 'bg-black text-white border-black' : 'bg-white border-black/20 hover:border-black'
                        }`}
                      >
                        {pageNum}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button type="button" onClick={() => handlePageChange(safePage + 1)} disabled={safePage === totalPages} className={btnSecondary}>
                <span>Siguiente</span>
                <ChevronRight aria-hidden="true" className="w-3.5 h-3.5" />
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* 3. Reglas del juego: dos columnas en celdas blancas */}
      <section ref={rulesRef} className="pt-12">
        <div className={`grid grid-cols-1 lg:grid-cols-12 gap-px bg-black/15 border-y border-black/15 ${reveal(rulesInView)}`}>
          {/* Columna izquierda: encabezado + aviso Preview Experience + regla 05 */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <SectionHeader
                as="h2"
                align="left"
                code={{
                  lang: 'yaml',
                  line: 'timer_pausable: false  # cooldown_days: 25',
                }}
                title="Reglas del juego"
                subtitle="El laboratorio evalúa tu infraestructura real en AWS. Ten claras estas cinco condiciones antes de presionar Start."
                className="mb-0"
              />

              <div className="border border-black/15 border-l-4 p-4 space-y-2" style={{ borderLeftColor: PAGE_COLOR }}>
                <p className="inline-flex items-center gap-1.5 text-xs font-mono">
                  <ShieldAlert aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>PRACTICA SIN GASTAR INTENTO</span>
                </p>
                <p className="text-xs sm:text-sm text-black/70 leading-relaxed">
                  Usa primero el <strong>Microcredential Preview Experience</strong> en Skill Builder para conocer la interfaz y el validador sin activar el cooldown de 25 días.
                </p>
                <a
                  href={SKILL_BUILDER_MICROCREDENTIALS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-builder-greenDark underline underline-offset-4 hover:text-black pt-0.5"
                >
                  <span>Ver catálogo oficial en AWS Skill Builder</span>
                  <ExternalLink aria-hidden="true" className="w-3 h-3" />
                </a>
              </div>
            </div>

            {MICROCREDENTIALS_RULES[4] && (
              <div className="flex items-start gap-4">
                <RuleNum>{MICROCREDENTIALS_RULES[4].num}</RuleNum>
                <div className="min-w-0 space-y-1">
                  <h3 className="font-mono font-normal text-sm sm:text-base">{MICROCREDENTIALS_RULES[4].title}</h3>
                  {MICROCREDENTIALS_RULES[4].bullets.map((bullet, bIdx) => (
                    <p key={bIdx} className="text-xs sm:text-sm text-black/65 leading-relaxed">{bullet}</p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Columna derecha: reglas 01 a 04 */}
          <ol role="list" className="lg:col-span-7 bg-white p-6 sm:p-8 divide-y divide-black/10">
            {MICROCREDENTIALS_RULES.slice(0, 4).map((rule) => (
              <li key={rule.num} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                <RuleNum>{rule.num}</RuleNum>
                <div className="min-w-0 space-y-1">
                  <h3 className="font-mono font-normal text-sm sm:text-base">{rule.title}</h3>
                  {rule.bullets.map((bullet, bIdx) => (
                    <p key={bIdx} className="text-xs sm:text-sm text-black/65 leading-relaxed">{bullet}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Consejos tácticos: celdas con marcador de color */}
      <section ref={tipsRef} className="pt-12">
        <SectionHeader
          as="h2"
          align="left"
          code={{
            lang: 'bash',
            line: '$ claude -p "tácticas clave para aprobar en el primer intento"',
          }}
          title="Consejos tácticos para aprobar"
          subtitle="Dónde se traba la mayoría en el laboratorio y cómo ahorrarte minutos críticos."
          className="mb-6 px-6 sm:px-10"
        />

        <div className={`grid grid-cols-1 md:grid-cols-2 gap-px bg-black/15 border-y border-black/15 ${reveal(tipsInView)}`}>
          {MICROCREDENTIALS_TIPS.map((tip) => (
            <article key={tip.id} className="relative bg-white p-6 space-y-2">
              <span aria-hidden="true" className="absolute left-0 top-0 h-1 w-full" style={{ backgroundColor: tip.accent }} />
              <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wide text-black/60">
                <span className="w-5 h-5 grid place-items-center shrink-0" style={{ backgroundColor: tip.accent }}>
                  <Lightbulb aria-hidden="true" className="w-3 h-3 text-black" />
                </span>
                <span>{tip.tag}</span>
              </p>
              <h3 className="font-mono font-normal text-sm sm:text-base">{tip.title}</h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">{tip.description}</p>
            </article>
          ))}
        </div>

        {/* Barra final de acción */}
        <div className="px-6 sm:px-10 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-black/65 text-center sm:text-left">
            ¿Quieres reforzar fundamentos antes de tu intento? Combina esta guía con los cursos curados de la comunidad.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <a
              href={SKILL_BUILDER_MICROCREDENTIALS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-black hover:bg-neutral-800 text-white font-mono text-xs sm:text-sm transition-colors"
            >
              <Award aria-hidden="true" className="w-4 h-4" />
              <span>Catálogo Microcredentials</span>
              <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
            </a>
            <Link
              to={ROUTES.REWARDS.COURSES}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-black hover:bg-black hover:text-white font-mono text-xs sm:text-sm transition-colors"
            >
              <BookOpen aria-hidden="true" className="w-4 h-4" />
              <span>Cursos Recomendados</span>
            </Link>
          </div>
        </div>
      </section>
      </LightZone>
    </DarkPage>
  );
}
