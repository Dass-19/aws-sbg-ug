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
import { useInView } from '@/hooks/useInView';
import { ROUTES } from '@constants';
import {
  DIFFICULTY_FILTERS,
  MICROCREDENTIALS_RANKING,
  MICROCREDENTIALS_RULES,
  MICROCREDENTIALS_TIPS,
  SKILL_BUILDER_MICROCREDENTIALS_URL,
} from '@/data/microcredentialsData';

const PAGE_SIZE = 5;

const COMPACT_STATS = [
  {
    id: 'free',
    icon: Sparkles,
    iconClass: 'text-emerald-600 bg-emerald-50',
    value: '100% Gratuitas',
    sub: 'Sin suscripción paga',
  },
  {
    id: 'console',
    icon: Terminal,
    iconClass: 'text-[#0F47AD] bg-blue-50',
    value: 'Consola AWS Real',
    sub: 'Cero opción múltiple',
  },
  {
    id: 'objectives',
    icon: CheckCircle2,
    iconClass: 'text-purple-600 bg-purple-50',
    value: '6–7 Objetivos',
    sub: 'Validate en tiempo real',
  },
  {
    id: 'cooldown',
    icon: Timer,
    iconClass: 'text-amber-600 bg-amber-50',
    value: '25 días cooldown',
    sub: 'Si no apruebas el intento',
  },
];

const DIFFICULTY_STYLES = {
  'easy-medium': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  medium: 'bg-blue-50 text-[#0F47AD] border-blue-200',
  'medium-high': 'bg-amber-50 text-amber-800 border-amber-200',
  high: 'bg-rose-50 text-rose-700 border-rose-200',
};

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
    <div className="relative bg-transparent overflow-x-clip pt-6 sm:pt-8 pb-12 sm:pb-16">
      <div className="space-y-12">
      {/* 1. Header compacto + Barra única de KPIs */}
      <section className="relative bg-transparent max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          code={{
            lang: 'ts',
            line: 'const badge = await skillBuilder.demonstrate("AWS Microcredential");',
          }}
          title="AWS Microcredentials"
          subtitle="Laboratorios prácticos en consola real de AWS bajo tiempo límite y con insignia verificable en Credly. Revisa la ruta, servicios obligatorios y reglas antes de lanzar tu intento."
          className="mb-5"
        />

        {/* Strip KPI compacto (una sola barra limpia, sin badges redundantes) */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 bg-white/95 rounded-2xl border border-slate-200 divide-y lg:divide-y-0 divide-x divide-slate-200/80 shadow-2xs overflow-hidden">
          {COMPACT_STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.id}
                className="flex items-center gap-3 px-4 py-3"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${stat.iconClass}`}
                >
                  <Icon aria-hidden="true" className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <dt className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight truncate">
                    {stat.value}
                  </dt>
                  <dd className="text-[11px] text-slate-500 leading-snug truncate mt-0.5">
                    {stat.sub}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </section>

      {/* 2. Ruta por Dificultad — Panel unificado con paginación de 5 */}
      <section
        ref={rankingSectionRef}
        id="ruta-microcredenciales"
        className="relative bg-transparent scroll-mt-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-1">
              <span className="text-slate-500 mr-2">sql</span>
              <span className="text-emerald-600">
                SELECT * FROM microcredentials ORDER BY dificultad ASC LIMIT 5;
              </span>
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Ruta recomendada: de menor a mayor dificultad
            </h2>
          </div>
          <p
            aria-live="polite"
            className="text-xs font-mono text-slate-500 shrink-0"
          >
            {filteredItems.length === 0
              ? '0 resultados'
              : `${rangeStart}–${rangeEnd} de ${filteredItems.length} · Pág. ${safePage}/${totalPages}`}
          </p>
        </div>

        {/* Un solo contenedor estructurado (toolbar + filas divididas + paginador) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Toolbar */}
          <div className="px-4 py-3.5 bg-slate-50/80 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-1.5 min-w-0"
              role="group"
              aria-label="Filtrar por dificultad"
            >
              {DIFFICULTY_FILTERS.map((filter) => {
                const isActive = activeDifficulty === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveDifficulty(filter.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD] ${
                      isActive
                        ? 'bg-[#08265E] text-white border-[#08265E]'
                        : 'bg-white text-slate-600 border-slate-200 hover:text-[#08265E] hover:border-slate-300'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <label htmlFor={searchInputId} className="sr-only">
                Buscar microcredencial o servicio AWS
              </label>
              <Search
                aria-hidden="true"
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id={searchInputId}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por servicio (Bedrock, IAM, Glue...)"
                className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F47AD]/25 focus:border-[#0F47AD]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded cursor-pointer"
                >
                  <X aria-hidden="true" className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filas divididas (sin tarjetas repetitivas) */}
          {paginatedItems.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No hay microcredenciales que coincidan con ese filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveDifficulty('all');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs font-bold text-[#0F47AD] hover:underline cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <ol role="list" className="divide-y divide-slate-200/80">
              {paginatedItems.map((item) => (
                <li
                  key={item.rank}
                  className="group px-4 sm:px-6 py-4 sm:py-5 hover:bg-slate-50/70 transition-colors"
                >
                  <article className="flex flex-col sm:flex-row sm:items-start gap-3.5 sm:gap-5">
                    <div className="w-10 h-10 rounded-xl bg-[#08265E] group-hover:bg-[#0F47AD] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 transition-colors">
                      <span className="sr-only">Puesto </span>#{item.num}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:text-[#0F47AD] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD] rounded"
                          >
                            <span>{item.title}</span>
                            <ExternalLink
                              aria-hidden="true"
                              className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F47AD] shrink-0 transition-colors"
                            />
                          </a>
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${DIFFICULTY_STYLES[item.difficultyTier]}`}
                          >
                            {item.difficulty}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-100 text-slate-700 whitespace-nowrap">
                            <Clock aria-hidden="true" className="w-3 h-3 text-[#0F47AD]" />
                            {item.duration}
                          </span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir ${item.title} en AWS Skill Builder`}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0F47AD]/10 text-[#0F47AD] hover:bg-[#0F47AD] hover:text-white border border-[#0F47AD]/25 transition-colors whitespace-nowrap"
                          >
                            <span>Skill Builder</span>
                            <ExternalLink aria-hidden="true" className="w-3 h-3" />
                          </a>
                        </div>
                      </header>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.objectives}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-400 mr-0.5">
                          <Wrench aria-hidden="true" className="w-3 h-3 text-[#0F47AD]" />
                          Stack:
                        </span>
                        {item.services.map((service) => (
                          <span
                            key={service}
                            className="px-2 py-0.5 rounded-md bg-slate-100/90 text-[11px] font-mono text-slate-700"
                          >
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

          {/* Paginador integrado en el pie del panel */}
          {totalPages > 1 && (
            <nav
              aria-label="Paginación de microcredenciales"
              className="px-4 sm:px-6 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage === 1}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#08265E] hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD]"
              >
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
                        className={`min-w-8 h-8 px-2.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD] ${
                          isCurrent
                            ? 'bg-[#08265E] text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:text-[#08265E] hover:border-slate-300'
                        }`}
                      >
                        {pageNum}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage === totalPages}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#08265E] hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD]"
              >
                <span>Siguiente</span>
                <ChevronRight aria-hidden="true" className="w-3.5 h-3.5" />
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* 3. Reglas del Juego — Layout editorial de 2 columnas equilibradas */}
      <section
        ref={rulesRef}
        className="relative bg-transparent max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Columna izquierda: encabezado + callout Preview Experience + regla 05 alineada con 04 */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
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

              <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-4 space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#08265E]">
                  <ShieldAlert aria-hidden="true" className="w-3.5 h-3.5 text-[#0F47AD]" />
                  <span>PRACTICA SIN GASTAR INTENTO</span>
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Usa primero el <strong>Microcredential Preview Experience</strong> en Skill Builder para conocer la interfaz y el validador sin activar el cooldown de 25 días.
                </p>
                <a
                  href={SKILL_BUILDER_MICROCREDENTIALS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F47AD] hover:text-[#08265E] hover:underline pt-0.5"
                >
                  <span>Ver catálogo oficial en AWS Skill Builder</span>
                  <ExternalLink aria-hidden="true" className="w-3 h-3" />
                </a>
              </div>
            </div>

            {MICROCREDENTIALS_RULES[4] && (
              <div
                className={`flex items-start gap-4 transition-all duration-700 ease-out ${
                  rulesInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <span className="font-mono text-xs font-bold text-[#0F47AD] bg-blue-50 border border-blue-200/70 rounded-lg px-2 py-1 shrink-0 mt-0.5">
                  {MICROCREDENTIALS_RULES[4].num}
                </span>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {MICROCREDENTIALS_RULES[4].title}
                  </h3>
                  {MICROCREDENTIALS_RULES[4].bullets.map((bullet, bIdx) => (
                    <p
                      key={bIdx}
                      className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                    >
                      {bullet}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Columna derecha: reglas 01 a 04 */}
          <ol
            role="list"
            className={`lg:col-span-7 divide-y divide-slate-200/80 transition-all duration-700 ease-out ${
              rulesInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {MICROCREDENTIALS_RULES.slice(0, 4).map((rule) => (
              <li key={rule.num} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                <span className="font-mono text-xs font-bold text-[#0F47AD] bg-blue-50 border border-blue-200/70 rounded-lg px-2 py-1 shrink-0 mt-0.5">
                  {rule.num}
                </span>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {rule.title}
                  </h3>
                  {rule.bullets.map((bullet, bIdx) => (
                    <p
                      key={bIdx}
                      className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                    >
                      {bullet}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Consejos Tácticos — Notas editoriales con barra lateral de acento */}
      <section
        ref={tipsRef}
        className="relative bg-transparent max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div>
          <SectionHeader
            as="h2"
            align="left"
            code={{
              lang: 'bash',
              line: '$ claude -p "tácticas clave para aprobar en el primer intento"',
            }}
            title="Consejos tácticos para aprobar"
            subtitle="Dónde se traba la mayoría en el laboratorio y cómo ahorrarte minutos críticos."
            className="mb-6"
          />

          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 transition-all duration-700 ease-out ${
              tipsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {MICROCREDENTIALS_TIPS.map((tip) => (
              <article
                key={tip.id}
                className="pl-4 border-l-2 space-y-1"
                style={{ borderLeftColor: tip.accent }}
              >
                <p
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wide"
                  style={{ color: tip.accent }}
                >
                  <Lightbulb aria-hidden="true" className="w-3 h-3 shrink-0" />
                  <span>{tip.tag}</span>
                </p>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {tip.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {tip.description}
                </p>
              </article>
            ))}
          </div>

          {/* Barra final compacta de acción */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-slate-600 text-center sm:text-left">
              ¿Quieres reforzar fundamentos antes de tu intento? Combina esta guía con los cursos curados de la comunidad.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              <a
                href={SKILL_BUILDER_MICROCREDENTIALS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
              >
                <Award aria-hidden="true" className="w-4 h-4" />
                <span>Catálogo Microcredentials</span>
                <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
              </a>
              <Link
                to={ROUTES.REWARDS.COURSES}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0F47AD]/40 text-slate-700 hover:text-[#08265E] text-xs sm:text-sm font-semibold transition-colors"
              >
                <BookOpen aria-hidden="true" className="w-4 h-4 text-[#0F47AD]" />
                <span>Cursos Recomendados</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
