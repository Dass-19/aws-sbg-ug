import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks';
import {
  HACKATHON_AGENDA,
  HACKATHON_FAQS,
  HACKATHON_GUIDE_STEPS,
  HACKATHON_JUDGES,
  HACKATHON_PRIZES,
  HACKATHON_SPONSORS,
} from '@/data';

const AGENDA_ACCENT_STYLES = {
  orange: {
    pill: 'bg-amber-50 text-amber-900 border-amber-200',
    bar: 'bg-[#ff9900]',
  },
  blue: {
    pill: 'bg-blue-50 text-[#0F47AD] border-blue-200',
    bar: 'bg-[#0F47AD]',
  },
  navy: {
    pill: 'bg-slate-100 text-[#08265E] border-slate-200',
    bar: 'bg-[#08265E]',
  },
  emerald: {
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    bar: 'bg-emerald-600',
  },
};

function RevealSection({ children, className = '', ariaLabelledBy, ariaRoledescription, ariaLabel }) {
  const { ref, isInView } = useInView({
    threshold: 0.01,
    rootMargin: '120px 0px 80px 0px',
  });

  return (
    <section
      ref={ref}
      aria-labelledby={ariaLabelledBy}
      aria-roledescription={ariaRoledescription}
      aria-label={ariaLabel}
      className={className}
    >
      {typeof children === 'function' ? children(isInView) : children}
    </section>
  );
}

export default function HackathonDiscoverSections() {
  const carouselRef = useRef(null);
  const pendingPageRef = useRef(null);
  const settledPageRef = useRef(0);
  const scrollRafRef = useRef(null);
  const scrollEndTimerRef = useRef(null);

  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const [carouselStatus, setCarouselStatus] = useState('');

  const computePageMetrics = useCallback(() => {
    const track = carouselRef.current;
    if (!track) return { totalPages: 1, maxScroll: 0 };
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 4) return { totalPages: 1, maxScroll: 0 };

    // Número real de pasos alcanzables según cuántas tarjetas caben en el viewport
    const totalPages = Math.max(2, Math.ceil((track.scrollWidth - 4) / track.clientWidth));
    return { totalPages, maxScroll };
  }, []);

  const getPageFromScroll = useCallback(() => {
    const track = carouselRef.current;
    const { totalPages, maxScroll } = computePageMetrics();
    if (!track || maxScroll <= 0 || totalPages <= 1) return 0;
    const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
    return Math.round(ratio * (totalPages - 1));
  }, [computePageMetrics]);

  const scrollToPage = useCallback(
    (targetPage) => {
      const track = carouselRef.current;
      const { totalPages, maxScroll } = computePageMetrics();
      if (!track || totalPages <= 1) return;

      const normalized = ((targetPage % totalPages) + totalPages) % totalPages;
      const targetLeft = Math.round((maxScroll * normalized) / (totalPages - 1));

      pendingPageRef.current = normalized;
      setActivePage(normalized);
      track.scrollTo({ left: targetLeft });
    },
    [computePageMetrics]
  );

  const handleStepPage = useCallback(
    (direction) => {
      const base = pendingPageRef.current ?? getPageFromScroll();
      scrollToPage(base + direction);
    },
    [getPageFromScroll, scrollToPage]
  );

  useEffect(() => {
    const track = carouselRef.current;
    if (!track) return undefined;

    const syncMetrics = () => {
      const { totalPages } = computePageMetrics();
      setPageCount(totalPages);
      const current = getPageFromScroll();
      setActivePage(current);
      settledPageRef.current = current;
    };

    syncMetrics();

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncMetrics);
      resizeObserver.observe(track);
    }
    window.addEventListener('resize', syncMetrics, { passive: true });

    const handleSettled = () => {
      const pageIdx = getPageFromScroll();
      pendingPageRef.current = null;
      setActivePage(pageIdx);

      if (pageIdx !== settledPageRef.current) {
        settledPageRef.current = pageIdx;
        const { totalPages } = computePageMetrics();
        setCarouselStatus(`Vista ${pageIdx + 1} de ${totalPages} del panel de jurados`);
      }
    };

    const supportsScrollEnd = 'onscrollend' in window;

    const onScroll = () => {
      if (pendingPageRef.current === null && scrollRafRef.current === null) {
        scrollRafRef.current = window.requestAnimationFrame(() => {
          scrollRafRef.current = null;
          const pageIdx = getPageFromScroll();
          setActivePage((prev) => (prev === pageIdx ? prev : pageIdx));
        });
      }

      if (!supportsScrollEnd) {
        window.clearTimeout(scrollEndTimerRef.current);
        scrollEndTimerRef.current = window.setTimeout(handleSettled, 140);
      }
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener('scrollend', handleSettled);
    }

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', syncMetrics);
      track.removeEventListener('scroll', onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', handleSettled);
      }
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      window.clearTimeout(scrollEndTimerRef.current);
    };
  }, [computePageMetrics, getPageFromScroll]);

  return (
    <div className="space-y-20 pt-10">
      {/* 1. Guía del Hackathon — Roadmap 01..05 */}
      <RevealSection
        ariaLabelledBy="hackathon-guide-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div
              className="hackathon-reveal"
              data-visible={isVisible ? 'true' : 'false'}
            >
              <SectionHeader
                id="hackathon-guide-heading"
                as="h2"
                code={{ lang: 'bash', line: '$ aws hackathon guide --steps 5 --venue fcmf-ug' }}
                title="Tu ruta hacia el pitch final"
                subtitle="Cinco hitos clave para recordar, desde el registro de tu equipo hasta la premiación presencial en FCMF · Universidad de Guayaquil."
                className="mb-10"
              />
            </div>

            <div
              style={{ '--stagger-delay': '80ms' }}
              className="hackathon-reveal relative rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm overflow-hidden"
              data-visible={isVisible ? 'true' : 'false'}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#08265E] via-[#0F47AD] to-[#ff9900]" />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-32 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at top, rgba(15, 71, 173, 0.06), transparent 70%)',
                }}
              />

              {/* Línea punteada animada en desktop */}
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute top-6 left-[10%] right-[10%] hackathon-roadmap-line z-0"
                />

                <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-4 relative z-10">
                  {HACKATHON_GUIDE_STEPS.map((step, idx) => (
                    <li
                      key={step.number}
                      style={{ '--stagger-delay': `${120 + idx * 80}ms` }}
                      data-visible={isVisible ? 'true' : 'false'}
                      className="hackathon-reveal group flex flex-col items-start lg:items-center lg:text-center space-y-3 p-4 lg:p-3 rounded-2xl bg-slate-50/70 lg:bg-transparent hover:bg-blue-50/40 border border-slate-100 lg:border-transparent hover:border-blue-200/70 transition-all duration-300 ease-out hover:-translate-y-1.5"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#08265E] group-hover:bg-[#0F47AD] text-white font-mono font-bold text-sm flex items-center justify-center shadow-sm border-2 border-[#0F47AD]/30 ring-4 ring-white group-hover:ring-[#ff9900]/25 transition-all duration-300 group-hover:scale-110">
                        {step.number}
                      </div>

                      <span className="text-xs font-mono font-semibold text-[#ff9900]">
                        {step.dateLabel}
                      </span>

                      <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-[#0F47AD]/25 bg-blue-50/90 text-[#08265E] text-[10px] font-mono font-bold uppercase tracking-wider group-hover:border-[#0F47AD]/50 transition-colors">
                        {step.badge}
                      </span>

                      <h3 className="text-base font-extrabold text-slate-900 leading-snug group-hover:text-[#08265E] transition-colors">
                        {step.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </>
        )}
      </RevealSection>

      {/* 2. Agenda del día */}
      <RevealSection
        ariaLabelledBy="hackathon-agenda-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div
              className="hackathon-reveal"
              data-visible={isVisible ? 'true' : 'false'}
            >
              <SectionHeader
                id="hackathon-agenda-heading"
                as="h2"
                code={{ lang: 'bash', line: '$ aws hackathon schedule --date 2027-01-23 --tz GMT-5' }}
                title="Agenda de Actividades del Día"
                subtitle="Cronograma oficial de la jornada presencial (horario de Ecuador GMT-5) en la Facultad de Ciencias Matemáticas y Físicas · UG."
                className="mb-8"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {HACKATHON_AGENDA.map((item, idx) => {
                const accentStyle = AGENDA_ACCENT_STYLES[item.accent] || AGENDA_ACCENT_STYLES.blue;
                return (
                  <div
                    key={item.time}
                    style={{ '--stagger-delay': `${60 + idx * 55}ms` }}
                    data-visible={isVisible ? 'true' : 'false'}
                    className="hackathon-reveal group relative bg-white rounded-2xl border border-slate-200 hover:border-[#0F47AD]/40 pl-6 pr-5 py-5 shadow-2xs hover:shadow-md transition-all duration-300 ease-out hover:-translate-y-1 flex flex-col sm:flex-row sm:items-start gap-4 overflow-hidden"
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute left-0 top-0 bottom-0 w-1.5 ${accentStyle.bar} opacity-75 group-hover:opacity-100 transition-opacity`}
                    />

                    <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 group-hover:bg-blue-50/70 border border-slate-200 group-hover:border-blue-200 font-mono text-xs font-bold text-[#08265E] self-start transition-colors">
                      <Clock className="w-3.5 h-3.5 text-[#ff9900]" />
                      <span>{item.time}</span>
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#08265E] transition-colors">
                          {item.title}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold uppercase tracking-wider ${accentStyle.pill}`}
                        >
                          {item.tag}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </RevealSection>

      {/* 3. Carrusel de Jurados */}
      <RevealSection
        ariaLabelledBy="hackathon-judges-heading"
        ariaRoledescription="carousel"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div
              className="hackathon-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
              data-visible={isVisible ? 'true' : 'false'}
            >
              <SectionHeader
                id="hackathon-judges-heading"
                as="h2"
                code={{ lang: 'python', line: 'panel = list_hackathon_judges(edition=2027)' }}
                title="Panel de Jurados"
                subtitle="Especialistas en arquitectura AWS, ciencia de datos, inteligencia artificial y academia. (Perfiles referenciales sujetos a confirmación final.)"
              />
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => handleStepPage(-1)}
                  aria-label="Ver grupo anterior de jurados"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-[#0F47AD] hover:bg-blue-50/60 text-slate-700 hover:text-[#08265E] flex items-center justify-center shadow-2xs transition-all active:scale-95 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepPage(1)}
                  aria-label="Ver siguiente grupo de jurados"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-[#0F47AD] hover:bg-blue-50/60 text-slate-700 hover:text-[#08265E] flex items-center justify-center shadow-2xs transition-all active:scale-95 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              ref={carouselRef}
              role="group"
              aria-label="Lista de jurados"
              className="hackathon-carousel-track flex gap-5 overflow-x-auto pb-4 pt-1 -mx-1 px-1"
            >
              {HACKATHON_JUDGES.map((judge, idx) => (
                <article
                  key={judge.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${idx + 1} de ${HACKATHON_JUDGES.length}`}
                  style={{ '--stagger-delay': `${60 + idx * 60}ms` }}
                  data-visible={isVisible ? 'true' : 'false'}
                  className="hackathon-reveal group snap-start shrink-0 w-[280px] sm:w-[315px] relative bg-white rounded-2xl border border-slate-200 hover:border-[#0F47AD]/45 p-6 shadow-2xs hover:shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden"
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1.5 transition-all duration-300"
                    style={{ backgroundColor: judge.accent }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-24 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(ellipse at top, ${judge.accent}18, transparent 70%)`,
                    }}
                  />

                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="w-14 h-14 rounded-2xl text-white font-mono font-black text-lg flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 ring-4 ring-slate-50"
                        style={{ backgroundColor: judge.accent }}
                      >
                        {judge.initials}
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                        {judge.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#08265E] transition-colors">
                        {judge.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#0F47AD] mt-0.5">
                        {judge.role}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {judge.organization}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 relative z-10">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-600">
                      <Sparkles className="w-3.5 h-3.5 text-[#ff9900] shrink-0" />
                      <span>{judge.specialty}</span>
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* Indicadores interactivos por página real desplazable (WCAG 2.5.8 target >= 24px + affordance por ancho) */}
            {pageCount > 1 && (
              <nav
                aria-label="Seleccionar grupo de jurados"
                className="flex items-center justify-center gap-1 pt-2"
              >
                {Array.from({ length: pageCount }).map((_, idx) => {
                  const isActive = idx === activePage;
                  return (
                    <button
                      key={`judge-page-${idx}`}
                      type="button"
                      aria-label={`Ir a la vista ${idx + 1} de ${pageCount} del panel de jurados`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => scrollToPage(idx)}
                      className="min-w-[24px] min-h-[24px] flex items-center justify-center cursor-pointer touch-manipulation rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD]"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-7 bg-[#08265E]'
                            : 'w-2 bg-slate-300 hover:bg-slate-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            )}

            <p className="sr-only" role="status" aria-live="polite">
              {carouselStatus}
            </p>
          </>
        )}
      </RevealSection>

      {/* 4. Premios */}
      <RevealSection
        ariaLabelledBy="hackathon-prizes-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div
              className="hackathon-reveal"
              data-visible={isVisible ? 'true' : 'false'}
            >
              <SectionHeader
                id="hackathon-prizes-heading"
                as="h2"
                code={{ lang: 'bash', line: '$ aws hackathon prizes --top 3' }}
                title="Premios y Reconocimientos"
                subtitle="Reconocemos a los tres mejores proyectos evaluados por el jurado y a todos los builders que completen el desafío."
                className="mb-10"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {HACKATHON_PRIZES.map((prize, idx) => (
                <div
                  key={prize.rank}
                  style={{ '--stagger-delay': `${80 + idx * 90}ms` }}
                  data-visible={isVisible ? 'true' : 'false'}
                  className={`hackathon-reveal group relative bg-white rounded-2xl border p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1.5 ${
                    prize.highlight
                      ? 'border-[#ff9900]/65 shadow-md hover:shadow-xl ring-1 ring-[#ff9900]/25 md:-translate-y-2 md:hover:-translate-y-3'
                      : 'border-slate-200 shadow-2xs hover:shadow-md hover:border-[#0F47AD]/40'
                  }`}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1.5"
                    style={{ backgroundColor: prize.accent }}
                  />
                  {prize.highlight && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-28 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(ellipse at top, rgba(255, 153, 0, 0.14), transparent 72%)',
                      }}
                    />
                  )}

                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider text-white shadow-2xs"
                        style={{ backgroundColor: prize.accent }}
                      >
                        <Trophy className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                        <span>{prize.tier}</span>
                      </span>
                      <span className="font-mono text-sm font-black text-slate-900">
                        {prize.rank}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 leading-snug group-hover:text-[#08265E] transition-colors">
                      {prize.headline}
                    </h3>

                    <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
                      {prize.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <Award className="w-4 h-4 text-[#ff9900] shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </RevealSection>

      {/* 5. Sponsors y Aliados */}
      <RevealSection
        ariaLabelledBy="hackathon-sponsors-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div
              className="hackathon-reveal"
              data-visible={isVisible ? 'true' : 'false'}
            >
              <SectionHeader
                id="hackathon-sponsors-heading"
                as="h2"
                code={{ lang: 'bash', line: '$ aws hackathon list-sponsors --community sbg-ug' }}
                title="Sponsors y Aliados"
                subtitle="Instituciones, aliados académicos y marcas tecnológicas que impulsan el talento cloud en la Universidad de Guayaquil."
                className="mb-8"
              />
            </div>

            <div className="space-y-8">
              {HACKATHON_SPONSORS.map((group, groupIdx) => (
                <div key={group.tier} className="space-y-3.5">
                  <div
                    style={{ '--stagger-delay': `${groupIdx * 80}ms` }}
                    data-visible={isVisible ? 'true' : 'false'}
                    className="hackathon-reveal flex items-center gap-3"
                  >
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 shrink-0">
                      {group.tier}
                    </h3>
                    <div aria-hidden="true" className="h-px flex-1 bg-slate-200/80" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {group.items.map((sponsor, itemIdx) => (
                      <div
                        key={sponsor.name}
                        style={{ '--stagger-delay': `${80 + (groupIdx * 2 + itemIdx) * 65}ms` }}
                        data-visible={isVisible ? 'true' : 'false'}
                        className="hackathon-reveal group bg-white rounded-2xl border border-slate-200 hover:border-[#0F47AD]/45 p-5 shadow-2xs hover:shadow-md transition-all duration-300 ease-out hover:-translate-y-1 flex items-start gap-4"
                      >
                        <div className="w-11 h-11 rounded-xl bg-blue-50 group-hover:bg-[#08265E] border border-blue-200 group-hover:border-[#08265E] text-[#08265E] group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F47AD]">
                            {sponsor.tag}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#08265E] transition-colors">
                            {sponsor.name}
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {sponsor.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </RevealSection>

      {/* 6. FAQ del Hackathon — Acordeón nativo <details> con animación progresiva */}
      <RevealSection
        ariaLabelledBy="hackathon-faq-heading"
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div
              className="hackathon-reveal"
              data-visible={isVisible ? 'true' : 'false'}
            >
              <SectionHeader
                id="hackathon-faq-heading"
                as="h2"
                code={{ lang: 'bash', line: '$ aws hackathon faq --format interactive' }}
                title="Preguntas Frecuentes del Hackathon"
                subtitle="Resuelve las dudas más comunes sobre equipos, despliegue exclusivo en AWS, entregas y evaluación."
                className="mb-8"
              />
            </div>

            <div className="space-y-3">
              {HACKATHON_FAQS.map((item, idx) => (
                <details
                  key={item.q}
                  open={idx === 0}
                  style={{ '--stagger-delay': `${60 + idx * 55}ms` }}
                  data-visible={isVisible ? 'true' : 'false'}
                  className="hackathon-reveal hackathon-faq-item group bg-white rounded-2xl border border-slate-200 open:border-[#0F47AD]/40 open:shadow-sm shadow-2xs overflow-hidden transition-all duration-200"
                >
                  <summary className="hackathon-faq-summary px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F47AD]">
                    <span className="flex items-center gap-2.5 text-sm sm:text-base font-bold text-slate-900 group-open:text-[#08265E] transition-colors">
                      <HelpCircle className="w-4 h-4 text-[#0F47AD] shrink-0" />
                      <span>{item.q}</span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-[#08265E]"
                    />
                  </summary>
                  <div className="px-5 pb-4 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </>
        )}
      </RevealSection>
    </div>
  );
}
