import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  HelpCircle,
  MapPin,
  Sliders,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks';
import {
  HACKATHON_AGENDA,
  HACKATHON_FAQS,
  HACKATHON_GUIDE_STEPS,
  HACKATHON_JUDGES,
  HACKATHON_PRIZES,
  HACKATHON_RUBRIC_CRITERIA,
  HACKATHON_SPONSORS,
} from '@/data';
import { AWS_ICONS } from '@/data/awsIconsData';
import { COLORS } from '@constants';

const LAMBDA_ICON = AWS_ICONS.find((i) => i.id === 'lambda');
const DYNAMO_ICON = AWS_ICONS.find((i) => i.id === 'dynamodb');
const S3_ICON = AWS_ICONS.find((i) => i.id === 's3');

const AGENDA_DOT_COLORS = {
  orange: COLORS.awsOrange,
  blue: COLORS.ugBlue,
  navy: COLORS.ugNavy,
  emerald: '#16a34a',
};

function RevealSection({ children, className = '', ariaLabelledBy, ariaRoledescription, ariaLabel }) {
  const { ref, isInView } = useInView({
    threshold: 0.01,
    rootMargin: '140px 0px 100px 0px',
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

export default function HackathonDiscoverSections({ quickAccessSection = null }) {
  const carouselRef = useRef(null);
  const pendingPageRef = useRef(null);
  const settledPageRef = useRef(0);
  const scrollRafRef = useRef(null);
  const scrollEndTimerRef = useRef(null);

  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const [carouselStatus, setCarouselStatus] = useState('');
  const [selectedAgendaItem, setSelectedAgendaItem] = useState(null);

  useEffect(() => {
    if (!selectedAgendaItem) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedAgendaItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedAgendaItem]);

  const computePageMetrics = useCallback(() => {
    const track = carouselRef.current;
    if (!track) return { totalPages: 1, maxScroll: 0 };
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 4) return { totalPages: 1, maxScroll: 0 };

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

  // Fallback for browsers without native <details name="..."> exclusive accordion support
  useEffect(() => {
    if (
      typeof HTMLDetailsElement === 'undefined' ||
      Object.hasOwn(HTMLDetailsElement.prototype, 'name')
    ) {
      return undefined;
    }

    const handleToggle = (event) => {
      const details = event.target;
      if (
        !(details instanceof HTMLDetailsElement) ||
        !details.open ||
        details.getAttribute('name') !== 'hackathon-faq'
      ) {
        return;
      }

      for (const other of document.querySelectorAll('details[name="hackathon-faq"]')) {
        if (other !== details) other.open = false;
      }
    };

    document.addEventListener('toggle', handleToggle, { capture: true });
    return () => document.removeEventListener('toggle', handleToggle, { capture: true });
  }, []);

  // Modal de detalles de actividad de la agenda (con grid + iconos AWS flotantes)
  const agendaDetailModal = selectedAgendaItem
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedAgendaItem.title}
          onClick={() => setSelectedAgendaItem(null)}
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs cursor-pointer overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="hackathon-fade-up relative w-full max-w-md my-auto rounded-3xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden cursor-default"
            style={{
              borderTopWidth: '4px',
              borderTopStyle: 'solid',
              borderTopColor: AGENDA_DOT_COLORS[selectedAgendaItem.accent] || COLORS.ugBlue,
            }}
          >
            <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
            <div className="absolute inset-0 bg-pixel-dots opacity-20 pointer-events-none" />

            {LAMBDA_ICON && (
              <div className="absolute top-6 right-12 opacity-15 pointer-events-none text-aws-orange animate-float-left">
                <svg className="w-8 h-8" viewBox={LAMBDA_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={LAMBDA_ICON.path} />
                </svg>
              </div>
            )}
            {DYNAMO_ICON && (
              <div className="absolute bottom-14 left-5 opacity-14 pointer-events-none text-sbg-sky animate-float-right">
                <svg className="w-7 h-7" viewBox={DYNAMO_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={DYNAMO_ICON.path} />
                </svg>
              </div>
            )}
            {S3_ICON && (
              <div className="absolute bottom-8 right-6 opacity-12 pointer-events-none text-[#16a34a] animate-float-left">
                <svg className="w-7 h-7" viewBox={S3_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={S3_ICON.path} />
                </svg>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedAgendaItem(null)}
              aria-label="Cerrar detalles de actividad"
              className="absolute top-4 right-4 z-10 p-1.5 rounded-xl bg-white/85 hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 p-6 sm:p-7 space-y-4">
              <div className="space-y-1.5 pr-8">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sbg-blue">
                  <Clock className="w-3.5 h-3.5 text-aws-orange" />
                  {selectedAgendaItem.time} (GMT-5)
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                  {selectedAgendaItem.title}
                </h3>
                <p className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-sbg-blue shrink-0" />
                  <span>{selectedAgendaItem.room}</span>
                </p>
              </div>

              <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-4 text-sm text-slate-700 leading-relaxed">
                {selectedAgendaItem.detail}
              </div>

              <button
                type="button"
                onClick={() => setSelectedAgendaItem(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className="space-y-20 pt-10">
      {agendaDetailModal}

      {/* 1. Guía del Hackathon — Timeline estilo CloudClubsLegacy */}
      <RevealSection
        ariaLabelledBy="hackathon-guide-heading"
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div className="hackathon-reveal" data-visible={isVisible ? 'true' : 'false'}>
              <SectionHeader
                id="hackathon-guide-heading"
                as="h2"
                code={{ lang: 'yaml', line: 'roadmap: [registro, reto, build_aws, entrega, pitch_fcmf]' }}
                title="Tu ruta para salir de tu zona de confort"
                subtitle="Cinco hitos clave desde la conformación de tu equipo hasta la premiación presencial en FCMF · Universidad de Guayaquil."
                className="mb-10"
              />
            </div>

            <div className="relative max-w-4xl mx-auto">
              {/* Línea vertical de circuito estilo CloudClubsLegacy */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-sbg-blueDarker/40 via-sbg-blue/45 to-aws-orange/60 rounded-full"
              />

              <ol className="space-y-4">
                {HACKATHON_GUIDE_STEPS.map((step, idx) => (
                  <li
                    key={step.number}
                    style={{ '--stagger-delay': `${60 + idx * 70}ms` }}
                    data-visible={isVisible ? 'true' : 'false'}
                    className="hackathon-reveal group relative flex items-start gap-4 sm:gap-6"
                  >
                    <div className="relative z-10 w-12 h-12 rounded-xl bg-sbg-blueDarker group-hover:bg-sbg-blue text-white font-mono font-bold text-sm flex items-center justify-center shadow-sm ring-4 ring-white transition-all duration-300 group-hover:scale-105 shrink-0">
                      {step.number}
                    </div>

                    <div className="flex-1 bg-white rounded-2xl border border-slate-200 group-hover:border-sbg-blue/40 p-4 sm:p-5 shadow-2xs group-hover:shadow-md transition-all duration-300">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-sbg-blueDarker transition-colors">
                          {step.title}
                        </h3>
                        <span className="text-xs font-mono font-semibold text-aws-orange">
                          {step.dateLabel}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}
      </RevealSection>

      {/* 2. Cómo se va a evaluar (Rúbrica ponderada) */}
      <RevealSection
        ariaLabelledBy="hackathon-rubric-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div className="hackathon-reveal" data-visible={isVisible ? 'true' : 'false'}>
              <SectionHeader
                id="hackathon-rubric-heading"
                as="h2"
                code={{ lang: 'python', line: 'evaluate_solution(aws_architecture=0.35, innovation=0.25, impact=0.20, pitch=0.20)' }}
                title="¿Cómo se evaluará tu proyecto?"
                subtitle="El jurado califica cada entrega oficial en una escala de 1 a 10 sobre cuatro criterios ponderados."
                className="mb-8"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HACKATHON_RUBRIC_CRITERIA.map((crit, idx) => (
                <div
                  key={crit.title}
                  data-visible={isVisible ? 'true' : 'false'}
                  className="hackathon-reveal group bg-white rounded-2xl border border-slate-200 hover:border-sbg-blue/40 p-5 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between space-y-3"
                  style={{
                    '--stagger-delay': `${60 + idx * 70}ms`,
                    borderTopWidth: '3px',
                    borderTopStyle: 'solid',
                    borderTopColor: crit.accent,
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-sbg-blueDarker">
                        {idx === 0 ? (
                          <Cloud className="w-4 h-4 text-aws-orange" />
                        ) : (
                          <Sliders className="w-4 h-4 text-sbg-blue" />
                        )}
                      </div>
                      <span className="font-mono text-lg font-black text-sbg-blueDarker">
                        {crit.weight}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                      {crit.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {crit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </RevealSection>

      {/* 3. Agenda del día — Timeline vertical compacta con modal "Ver detalles" */}
      <RevealSection
        ariaLabelledBy="hackathon-agenda-heading"
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div className="hackathon-reveal" data-visible={isVisible ? 'true' : 'false'}>
              <SectionHeader
                id="hackathon-agenda-heading"
                as="h2"
                code={{ lang: 'sql', line: "SELECT hora, sala, actividad FROM agenda WHERE fecha = '2027-01-23' ORDER BY hora;" }}
                title="Agenda del Sábado Presencial"
                subtitle="Sábado 23 de enero en la FCMF · UG (horario Ecuador GMT-5). Pulsa en 'Ver detalles' para conocer cada bloque."
                className="mb-8"
              />
            </div>

            <div className="relative pl-6 sm:pl-8">
              {/* Línea vertical minimalista */}
              <div
                aria-hidden="true"
                className="absolute left-2 sm:left-3 top-2 bottom-2 w-0.5 bg-gradient-to-b from-sbg-blue/40 via-slate-200 to-aws-orange/50 rounded-full"
              />

              <ol className="divide-y divide-slate-100 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                {HACKATHON_AGENDA.map((item, idx) => (
                  <li
                    key={item.time}
                    style={{ '--stagger-delay': `${40 + idx * 40}ms` }}
                    data-visible={isVisible ? 'true' : 'false'}
                    className="hackathon-reveal relative px-4 sm:px-5 py-3.5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 sm:mt-0"
                        style={{ backgroundColor: AGENDA_DOT_COLORS[item.accent] || COLORS.ugBlue }}
                      />
                      <span className="font-mono text-xs font-bold text-sbg-blueDarker whitespace-nowrap shrink-0 w-[104px]">
                        {item.time}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug truncate">
                          {item.title}
                        </h3>
                        <p className="text-[11.5px] font-mono text-slate-500 inline-flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-sbg-blue shrink-0" />
                          <span className="truncate">{item.room}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedAgendaItem(item)}
                      className="self-start sm:self-center ml-6 sm:ml-0 px-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 hover:border-sbg-blue/40 text-xs font-bold text-sbg-blue transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Ver detalles
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}
      </RevealSection>

      {/* 4. Panel de Jurados — Centrado y sin badge JURADO INVITADO */}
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
                code={{ lang: 'ts', line: 'const panel: Judge[] = await hackathon.getJudges({ edition: 2027 });' }}
                title="Panel de Jurados"
                subtitle="Especialistas en arquitectura AWS, ciencia de datos, inteligencia artificial y academia. (Perfiles referenciales sujetos a confirmación final.)"
              />
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => handleStepPage(-1)}
                  aria-label="Ver grupo anterior de jurados"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-sbg-blue hover:bg-blue-50/60 text-slate-700 hover:text-sbg-blueDarker flex items-center justify-center shadow-2xs transition-all active:scale-95 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sbg-blue"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepPage(1)}
                  aria-label="Ver siguiente grupo de jurados"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-sbg-blue hover:bg-blue-50/60 text-slate-700 hover:text-sbg-blueDarker flex items-center justify-center shadow-2xs transition-all active:scale-95 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sbg-blue"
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
                  style={{
                    '--stagger-delay': `${60 + idx * 60}ms`,
                    borderTopWidth: '3px',
                    borderTopStyle: 'solid',
                    borderTopColor: judge.accent,
                  }}
                  data-visible={isVisible ? 'true' : 'false'}
                  className="hackathon-reveal group snap-start shrink-0 w-[275px] sm:w-[305px] relative bg-white rounded-2xl border border-slate-200 hover:border-sbg-blue/45 p-6 shadow-2xs hover:shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 flex flex-col items-center text-center justify-between overflow-hidden"
                >
                  <div className="space-y-3.5 flex flex-col items-center">
                    <div
                      className="w-16 h-16 rounded-full text-white font-mono font-black text-lg flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 ring-4 ring-slate-50"
                      style={{ backgroundColor: judge.accent }}
                    >
                      {judge.initials}
                    </div>

                    <div className="space-y-0.5">
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-sbg-blueDarker transition-colors">
                        {judge.name}
                      </h3>
                      <p className="text-xs font-semibold text-sbg-blue">
                        {judge.role}
                      </p>
                      <p className="text-xs text-slate-500">
                        {judge.organization}
                      </p>
                    </div>
                  </div>

                  <div className="w-full pt-3.5 mt-4 border-t border-slate-100 flex justify-center">
                    <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-600">
                      <Sparkles className="w-3.5 h-3.5 text-aws-orange shrink-0" />
                      <span>{judge.specialty}</span>
                    </span>
                  </div>
                </article>
              ))}
            </div>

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
                      className="min-w-[24px] min-h-[24px] flex items-center justify-center cursor-pointer touch-manipulation rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sbg-blue"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-7 bg-sbg-blueDarker'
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

      {/* 5. Premios — Iconografía coherente con el portal */}
      <RevealSection
        ariaLabelledBy="hackathon-prizes-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div className="hackathon-reveal" data-visible={isVisible ? 'true' : 'false'}>
              <SectionHeader
                id="hackathon-prizes-heading"
                as="h2"
                code={{ lang: 'json', line: '{ "1st": "AWS Voucher + Kit Pro", "2nd": "Créditos Cloud", "3rd": "Mentoría" }' }}
                title="Premios y Reconocimientos"
                subtitle="Reconocemos a los tres mejores proyectos evaluados por el jurado — y recuerda: cada línea desplegada en AWS y cada conexión también es un premio."
                className="mb-10"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {HACKATHON_PRIZES.map((prize, idx) => (
                <div
                  key={prize.rank}
                  style={{
                    '--stagger-delay': `${80 + idx * 90}ms`,
                    borderTopWidth: '4px',
                    borderTopStyle: 'solid',
                    borderTopColor: prize.accent,
                  }}
                  data-visible={isVisible ? 'true' : 'false'}
                  className={`hackathon-reveal group relative bg-white rounded-2xl border p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1.5 ${
                    prize.highlight
                      ? 'border-amber-200 shadow-md hover:shadow-xl md:-translate-y-2 md:hover:-translate-y-3'
                      : 'border-slate-200 shadow-2xs hover:shadow-md hover:border-sbg-blue/40'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border shadow-2xs"
                        style={{
                          backgroundColor: `${prize.accent}14`,
                          borderColor: `${prize.accent}40`,
                          color: prize.accent,
                        }}
                      >
                        <Trophy className="w-5 h-5 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                      </div>
                      <div>
                        <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {prize.tier}
                        </span>
                        <span className="font-mono text-base font-black text-slate-900">
                          {prize.rank}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug group-hover:text-sbg-blueDarker transition-colors">
                      {prize.headline}
                    </h3>

                    <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 pt-1">
                      {prize.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <Award className="w-4 h-4 text-aws-orange shrink-0 mt-0.5" />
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

      {/* 6. Sponsors y Aliados — Lista unificada */}
      <RevealSection
        ariaLabelledBy="hackathon-sponsors-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div className="hackathon-reveal" data-visible={isVisible ? 'true' : 'false'}>
              <SectionHeader
                id="hackathon-sponsors-heading"
                as="h2"
                code={{ lang: 'go', line: 'allies := sponsors.ListByCommunity("aws-sbg-ug")' }}
                title="Sponsors y Aliados"
                subtitle="Instituciones académicas, aliados comunitarios y marcas tecnológicas que impulsan el talento cloud en Guayaquil."
                className="mb-8"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HACKATHON_SPONSORS.map((sponsor, idx) => (
                <div
                  key={sponsor.name}
                  style={{ '--stagger-delay': `${60 + idx * 65}ms` }}
                  data-visible={isVisible ? 'true' : 'false'}
                  className="hackathon-reveal group bg-white rounded-2xl border border-slate-200 hover:border-sbg-blue/45 p-5 shadow-2xs hover:shadow-md transition-all duration-300 ease-out hover:-translate-y-1 flex flex-col items-center text-center space-y-3"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 group-hover:bg-sbg-blueDarker border border-blue-200 group-hover:border-sbg-blueDarker text-sbg-blueDarker group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-sbg-blue">
                      {sponsor.tag}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-sbg-blueDarker transition-colors">
                      {sponsor.name}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {sponsor.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </RevealSection>

      {/* 7. Redirecciones a las demás páginas del Hackathon (justo antes del FAQ) */}
      {quickAccessSection}

      {/* 8. FAQ del Hackathon — Acordeón nativo <details> */}
      <RevealSection
        ariaLabelledBy="hackathon-faq-heading"
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {(isVisible) => (
          <>
            <div className="hackathon-reveal" data-visible={isVisible ? 'true' : 'false'}>
              <SectionHeader
                id="hackathon-faq-heading"
                as="h2"
                code={{ lang: 'bash', line: '$ claude -p "resuelve mis dudas sobre el Hackathon AWS SBG UG"' }}
                title="Preguntas Frecuentes del Hackathon"
                subtitle="Resuelve las dudas más comunes sobre equipos, despliegue exclusivo en AWS, entregas y evaluación."
                className="mb-8"
              />
            </div>

            <div className="space-y-3">
              {HACKATHON_FAQS.map((item, idx) => (
                <details
                  key={item.q}
                  name="hackathon-faq"
                  open={idx === 0}
                  style={{ '--stagger-delay': `${60 + idx * 55}ms` }}
                  data-visible={isVisible ? 'true' : 'false'}
                  className="hackathon-reveal hackathon-faq-item group bg-white rounded-2xl border border-slate-200 open:border-sbg-blue/40 open:shadow-sm shadow-2xs overflow-hidden transition-all duration-200"
                >
                  <summary className="hackathon-faq-summary px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sbg-blue">
                    <span className="flex items-center gap-2.5 text-sm sm:text-base font-bold text-slate-900 group-open:text-sbg-blueDarker transition-colors">
                      <HelpCircle className="w-4 h-4 text-sbg-blue shrink-0" />
                      <span>{item.q}</span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-sbg-blueDarker"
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
