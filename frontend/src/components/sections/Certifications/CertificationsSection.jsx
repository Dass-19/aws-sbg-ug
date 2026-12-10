import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  ExternalLink,
  Eye,
  GraduationCap,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui';
import { BUILDER, DarkPage, PageHero, LightZone } from '@/components/builder';
import LightboxModal from '@/components/sections/RedemptionGuide/LightboxModal';
import { useInView } from '@/hooks/useInView';
import { ROUTES } from '@constants';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import {
  CERTIFICATION_CATALOG,
  CERTIFICATION_ROLE_PATHS,
  EXAM_PREP_STEPS,
  FEATURED_STUDY_GUIDES,
  FREE_OFFICIAL_RESOURCES,
  ROLE_TRACK_FILTERS,
  STARTING_PROFILES,
} from '@/data/certificationsData';

// Identidad Rewards (ADR-011): verde Builder + figura arc.
const { color: PAGE_COLOR } = SECTION_IDENTITY.certifications;

// Cada nivel de certificación tiene un color Builder fijo (marcadores y barras, nunca texto).
const TIER_COLORS = {
  Foundational: BUILDER.GREEN,
  Associate: BUILDER.BLUE,
  Professional: BUILDER.PURPLE,
  Specialty: BUILDER.PINK,
};

const TIER_LEGEND = ['Foundational', 'Associate', 'Professional', 'Specialty'];

const PROFILE_META = {
  'new-to-tech': { icon: GraduationCap, color: BUILDER.GREEN },
  business: { icon: Briefcase, color: BUILDER.ORANGE },
  'it-pro': { icon: Code2, color: BUILDER.BLUE },
};

const reveal = (visible) =>
  `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 motion-reduce:translate-y-0'
  }`;

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1';
const btnPrimary = 'inline-flex items-center gap-1.5 px-3.5 py-2 bg-black hover:bg-neutral-800 text-white font-mono text-xs transition-colors cursor-pointer';
const btnSecondary = 'inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-black hover:bg-black hover:text-white font-mono text-xs transition-colors cursor-pointer';
const textLink = 'inline-flex items-center gap-1.5 font-mono text-xs underline underline-offset-4 hover:text-builder-greenDark transition-colors cursor-pointer';

/** Cuadro de color de nivel. */
function TierDot({ tier, className = 'w-2 h-2' }) {
  return <span aria-hidden="true" className={`${className} shrink-0`} style={{ backgroundColor: TIER_COLORS[tier] || TIER_COLORS.Foundational }} />;
}

export default function CertificationsSection() {
  const [activeTrack, setActiveTrack] = useState('all');
  const [selectedRoleId, setSelectedRoleId] = useState(CERTIFICATION_ROLE_PATHS[0].id);
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);
  const [lightboxImage, setLightboxImage] = useState(null);

  const { ref: pathsRef, isInView: pathsInView } = useInView({ threshold: 0.05 });
  const { ref: guidesRef, isInView: guidesInView } = useInView({ threshold: 0.05 });
  const { ref: prepRef, isInView: prepInView } = useInView({ threshold: 0.05 });

  const filteredRoles = useMemo(() => {
    if (activeTrack === 'all') return CERTIFICATION_ROLE_PATHS;
    return CERTIFICATION_ROLE_PATHS.filter((item) => item.track === activeTrack);
  }, [activeTrack]);

  useEffect(() => {
    if (!filteredRoles.some((r) => r.id === selectedRoleId) && filteredRoles.length > 0) {
      setSelectedRoleId(filteredRoles[0].id);
      setSelectedStepIdx(0);
    }
  }, [filteredRoles, selectedRoleId]);

  const activeRole = useMemo(
    () => filteredRoles.find((r) => r.id === selectedRoleId) || filteredRoles[0],
    [filteredRoles, selectedRoleId]
  );

  const safeStepIdx = activeRole
    ? Math.min(selectedStepIdx, activeRole.steps.length - 1)
    : 0;
  const activeStep = activeRole?.steps[safeStepIdx];
  const activeCert = activeStep ? CERTIFICATION_CATALOG[activeStep.certId] : null;
  const matchingStudyGuide = activeStep
    ? FEATURED_STUDY_GUIDES.find((g) => g.id === activeStep.certId)
    : null;

  const handleSelectRole = (roleId) => {
    setSelectedRoleId(roleId);
    setSelectedStepIdx(0);
  };

  const openGuideInLightbox = (guide) => {
    setLightboxImage({
      src: guide.imageSrc,
      alt: `Guía visual de estudio ${guide.title} (${guide.code})`,
      title: `${guide.title} (${guide.code})`,
    });
  };

  return (
    <>
      <DarkPage>
        <PageHero
          code={{ lang: 'go', line: 'cert := aws.PrepareExam("CLF-C02", "AIF-C01", "MLA-C01")' }}
          title="Certificaciones AWS"
          subtitle="Explora rutas interactivas por rol, guías visuales en alta resolución, distribución de dominios y recursos gratuitos para preparar tu examen oficial."
          identity={SECTION_IDENTITY.certifications}
        />

        {/* Zona clara de lectura */}
        <LightZone className="text-black pt-12">
        {/* 1. "¿Por dónde empezar?" */}
        <section>
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black/15 border-y border-black/15">
            {STARTING_PROFILES.map((profile, idx) => {
              const meta = PROFILE_META[profile.id] || PROFILE_META['new-to-tech'];
              const Icon = meta.icon;
              return (
                <div key={profile.id} style={{ '--step-idx': idx }} className="cert-step-enter bg-white p-5 sm:p-6 flex flex-col gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 grid place-items-center shrink-0" style={{ backgroundColor: meta.color }}>
                      <Icon aria-hidden="true" className="w-4 h-4 text-black" />
                    </span>
                    <dt className="text-[11px] font-mono uppercase tracking-wide text-black/55 truncate">{profile.label}</dt>
                  </div>
                  <div className="space-y-1">
                    <dd className="font-mono text-sm sm:text-base leading-snug">{profile.recommendation}</dd>
                    <dd className="text-xs text-black/65 leading-relaxed">{profile.detail}</dd>
                  </div>
                  <dd className="pt-1 mt-auto font-mono text-[11px] text-builder-greenDark">{profile.codes}</dd>
                </div>
              );
            })}
          </dl>
        </section>

        {/* 2. Explorador interactivo de flujos por rol */}
        <section ref={pathsRef} aria-labelledby="role-paths-heading" className={`pt-12 ${reveal(pathsInView)}`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-6 sm:px-10 mb-5">
            <div>
              <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-2">
                <span className="text-black/45 mr-2">json</span>
                <span className="text-builder-pinkDark">
                  {'{ "flow": "Foundational → Associate → Professional / Specialty" }'}
                </span>
              </p>
              <h2 id="role-paths-heading" className="font-mono font-normal text-2xl sm:text-3xl tracking-tight">
                Flujo interactivo de certificaciones por rol
              </h2>
            </div>

            {/* Leyenda de niveles */}
            <ul role="list" className="flex flex-wrap items-center gap-3 text-[11px] text-black/60">
              {TIER_LEGEND.map((tier) => (
                <li key={tier} className="inline-flex items-center gap-1.5 font-mono">
                  <TierDot tier={tier} className="w-2.5 h-2.5" />
                  <span>{tier}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border-y border-black/15">
            {/* Filtro de áreas */}
            <div
              className="px-4 sm:px-5 py-2.5 border-b border-black/15 flex items-center gap-1.5 overflow-x-auto"
              role="group"
              aria-label="Filtrar rutas por área"
            >
              {ROLE_TRACK_FILTERS.map((track) => {
                const isActive = activeTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTrack(track.id)}
                    className={`px-2.5 py-1 font-mono text-[11px] border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${focusRing} ${
                      isActive ? 'bg-black text-white border-black' : 'bg-white border-black/20 hover:border-black'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>

            {/* Selector vertical de roles (izq) + escenario del flujo (der) */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div
                className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-black/15 p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible"
                role="tablist"
                aria-label="Seleccionar rol profesional"
              >
                {filteredRoles.map((role) => {
                  const isSelected = activeRole?.id === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleSelectRole(role.id)}
                      className={`text-left px-3 py-2.5 transition-colors cursor-pointer shrink-0 lg:shrink flex items-center justify-between gap-2 border ${focusRing} ${
                        isSelected
                          ? 'bg-black text-white border-black'
                          : 'bg-white border-black/15 lg:border-transparent hover:border-black/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs leading-tight truncate">{role.role}</p>
                        <p className={`text-[10px] font-mono mt-0.5 ${isSelected ? 'text-builder-green' : 'text-black/45'}`}>
                          {role.steps.length} pasos · {role.track}
                        </p>
                      </div>
                      <ArrowRight
                        aria-hidden="true"
                        className={`hidden lg:block w-3.5 h-3.5 shrink-0 transition-transform motion-reduce:transition-none ${
                          isSelected ? 'text-builder-green translate-x-0.5' : 'text-black/25'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {activeRole && (
                <div className="lg:col-span-9 p-5 sm:p-7 flex flex-col justify-between gap-6">
                  {/* Encabezado del rol */}
                  <div key={`header-${activeRole.id}`} className="cert-fade-slide flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <h3 className="font-mono font-normal text-xl sm:text-2xl tracking-tight">{activeRole.role}</h3>
                      <p className="text-xs sm:text-sm text-black/65 mt-1 max-w-2xl leading-relaxed">{activeRole.description}</p>
                    </div>
                    <div className="shrink-0 font-mono text-xs text-black/55 border border-black/15 px-3 py-1.5 self-start">
                      Paso <strong className="text-black font-normal">{safeStepIdx + 1}</strong> / {activeRole.steps.length}
                    </div>
                  </div>

                  {/* Stepper con línea de progreso detrás de los nodos */}
                  <div className="relative pt-1">
                    <div aria-hidden="true" className="hidden md:block absolute top-6 left-5 right-5 h-0.5 bg-black/10">
                      <div
                        className="h-full bg-builder-green transition-all duration-500 ease-out motion-reduce:transition-none"
                        style={{
                          width:
                            activeRole.steps.length > 1
                              ? `${(safeStepIdx / (activeRole.steps.length - 1)) * 100}%`
                              : '100%',
                        }}
                      />
                    </div>

                    <ol key={`steps-${activeRole.id}`} role="list" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 relative z-10">
                      {activeRole.steps.map((step, idx) => {
                        const cert = CERTIFICATION_CATALOG[step.certId];
                        if (!cert) return null;
                        const isSelected = idx === safeStepIdx;
                        const isCompleted = idx < safeStepIdx;
                        const tierColor = TIER_COLORS[cert.tier] || TIER_COLORS.Foundational;

                        return (
                          <li key={`${activeRole.id}-${step.certId}-${idx}`} style={{ '--step-idx': idx }} className="cert-step-enter flex flex-col">
                            <button
                              type="button"
                              onClick={() => setSelectedStepIdx(idx)}
                              aria-pressed={isSelected}
                              className={`group/node w-full h-full text-left flex flex-col gap-3 cursor-pointer ${focusRing}`}
                            >
                              {/* Nodo cuadrado sobre la línea de progreso */}
                              <span
                                className={`w-10 h-10 font-mono text-xs grid place-items-center border transition-colors shrink-0 ${
                                  isSelected
                                    ? 'bg-black text-white border-black'
                                    : isCompleted
                                    ? 'bg-builder-green text-black border-builder-green'
                                    : 'bg-white text-black/60 border-black/25 group-hover/node:border-black group-hover/node:text-black'
                                }`}
                              >
                                0{idx + 1}
                              </span>

                              {/* Bloque del paso, con barra del color del nivel */}
                              <div
                                className={`flex-1 p-3.5 border transition-colors relative flex flex-col justify-between gap-2 ${
                                  isSelected ? 'bg-black text-white border-black' : 'bg-white border-black/15 group-hover/node:border-black'
                                }`}
                              >
                                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: tierColor }} />
                                <div>
                                  <span className={`block font-mono text-[10px] mb-1 ${isSelected ? 'text-white/60' : 'text-black/45'}`}>{cert.code}</span>
                                  <p className="font-mono text-sm leading-snug">{cert.name}</p>
                                  <p className={`text-[11px] mt-0.5 ${isSelected ? 'text-white/60' : 'text-black/55'}`}>{cert.tier}</p>
                                </div>
                                <span
                                  className={`inline-block self-start px-2 py-0.5 text-[10px] font-mono ${
                                    isSelected ? 'bg-white/15 text-white' : 'bg-builder-paper text-black/70'
                                  }`}
                                >
                                  {step.note}
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Detalle del paso activo */}
                  {activeCert && (
                    <div key={`detail-${activeRole.id}-${safeStepIdx}`} aria-live="polite" className="cert-fade-slide pt-5 border-t border-black/15 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                              <TierDot tier={activeCert.tier} className="w-2.5 h-2.5" />
                              {activeCert.code}
                            </span>
                            <h4 className="font-mono font-normal text-sm sm:text-base">
                              AWS Certified {activeCert.name} · {activeCert.tier}
                            </h4>
                            {activeCert.voucherEligible && (
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-builder-greenDark">
                                <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                                Voucher 100% con 21 badges
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-black/65 leading-relaxed max-w-2xl">{activeCert.focus}</p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-black/55 pt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Clock aria-hidden="true" className="w-3.5 h-3.5" />
                              {activeCert.duration}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
                              {activeCert.cost}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          {matchingStudyGuide && (
                            <button type="button" onClick={() => openGuideInLightbox(matchingStudyGuide)} className={textLink}>
                              <Eye aria-hidden="true" className="w-3.5 h-3.5" />
                              <span>Ver póster HD</span>
                            </button>
                          )}
                          <a href={activeCert.officialUrl} target="_blank" rel="noopener noreferrer" className={textLink}>
                            <span>Exam Guide AWS</span>
                            <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>

                      {/* Navegación paso a paso */}
                      <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedStepIdx((prev) => Math.max(0, prev - 1))}
                          disabled={safeStepIdx === 0}
                          className={`${btnSecondary} disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-black`}
                        >
                          <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Paso anterior</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedStepIdx((prev) => Math.min(activeRole.steps.length - 1, prev + 1))}
                          disabled={safeStepIdx === activeRole.steps.length - 1}
                          className={`${btnPrimary} disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-black`}
                        >
                          <span>Siguiente paso</span>
                          <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. Guías visuales y pósters descargables */}
        <section ref={guidesRef} aria-labelledby="study-guides-heading" className={`pt-12 scroll-mt-20 ${reveal(guidesInView)}`}>
          <div className="px-6 sm:px-10 mb-5">
            <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-2">
              <span className="text-black/45 mr-2">bash</span>
              <span className="text-builder-blueDark">$ </span>
              <span className="text-black/55">aws certification list-study-guides --format poster</span>
            </p>
            <h2 id="study-guides-heading" className="font-mono font-normal text-2xl sm:text-3xl tracking-tight">
              Guías visuales y pósters de estudio
            </h2>
          </div>

          <div className="grid gap-px bg-black/15 border-y border-black/15">
            {FEATURED_STUDY_GUIDES.map((guide, gIdx) => {
              const isPdfDownload = guide.fileName.toLowerCase().endsWith('.pdf');
              return (
                <article
                  key={guide.id}
                  id={`guide-${guide.id}`}
                  style={{ transitionDelay: `${gIdx * 80}ms` }}
                  className={`bg-white p-5 sm:p-6 ${reveal(guidesInView)}`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-6">
                    <div className="flex-1 min-w-0 space-y-3">
                      <header className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 bg-black text-white font-mono text-xs">{guide.code}</span>
                        <h3 className="font-mono font-normal text-base sm:text-lg">{guide.title}</h3>
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-black/15 font-mono text-[11px]">
                          <TierDot tier={guide.level} />
                          {guide.level}
                        </span>
                      </header>

                      <p className="text-xs sm:text-sm text-black/65 leading-relaxed">{guide.summary}</p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-black/55">
                        <span className="inline-flex items-center gap-1">
                          <Clock aria-hidden="true" className="w-3.5 h-3.5" />
                          {guide.duration}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <HelpCircle aria-hidden="true" className="w-3.5 h-3.5" />
                          {guide.questions}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
                          {guide.cost}
                        </span>
                      </div>

                      <div className="space-y-2 pt-0.5">
                        <div
                          className={`h-2 w-full overflow-hidden flex bg-black/5 ${guidesInView ? 'cert-bar-grow' : ''}`}
                          style={{ '--bar-idx': gIdx }}
                          aria-hidden="true"
                        >
                          {guide.domains.map((dom) => (
                            <div key={dom.name} style={{ width: `${dom.pct}%`, backgroundColor: dom.color }} title={`${dom.name}: ${dom.pct}%`} />
                          ))}
                        </div>
                        <ul role="list" className="flex flex-wrap gap-x-4 gap-y-1">
                          {guide.domains.map((dom) => (
                            <li key={dom.name} className="inline-flex items-center gap-1.5 text-[11px] text-black/65">
                              <span aria-hidden="true" className="w-2 h-2 shrink-0" style={{ backgroundColor: dom.color }} />
                              <span>{dom.name}</span>
                              <span className="font-mono text-black">{dom.pct}%</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button type="button" onClick={() => openGuideInLightbox(guide)} className={btnPrimary}>
                          <Eye aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Ver guía ampliada</span>
                        </button>
                        <a href={guide.fileUrl} download={guide.fileName} className={btnSecondary}>
                          <Download aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>{isPdfDownload ? 'Descargar PDF' : 'Descargar'}</span>
                        </a>
                        <a href={guide.officialUrl} target="_blank" rel="noopener noreferrer" className={`${textLink} px-2.5 py-1.5`}>
                          <span>Página oficial AWS</span>
                          <ExternalLink aria-hidden="true" className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openGuideInLightbox(guide)}
                      aria-label={`Ampliar guía visual de ${guide.title}`}
                      className={`group/thumb lg:w-64 shrink-0 overflow-hidden border border-black/15 hover:border-black transition-colors cursor-pointer relative bg-builder-paper ${focusRing}`}
                    >
                      <img
                        src={guide.imageSrc}
                        alt={`Vista previa ${guide.title} (${guide.code})`}
                        width="256"
                        height="160"
                        loading="lazy"
                        className="w-full aspect-[16/10] object-cover object-top group-hover/thumb:scale-[1.03] transition-transform duration-300 motion-reduce:transition-none"
                      />
                      <span className="absolute inset-0 bg-black/0 group-hover/thumb:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="opacity-0 group-hover/thumb:opacity-100 transition-opacity inline-flex items-center gap-1 px-2.5 py-1 bg-black text-white font-mono text-[11px]">
                          <ZoomIn aria-hidden="true" className="w-3.5 h-3.5" />
                          Ampliar
                        </span>
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Estrategia de 4 pasos + recursos oficiales */}
        <section ref={prepRef} aria-label="Preparación y recursos oficiales" className={`pt-12 ${reveal(prepInView)}`}>
          <SectionHeader
            as="h2"
            align="left"
            code={{ lang: 'yaml', line: 'strategy: [exam_guide, skill_builder, exam_prep, practice_exam]' }}
            title="Cómo prepararte paso a paso"
            subtitle="Sigue la secuencia oficial recomendada por AWS Training & Certification."
            className="mb-6 px-6 sm:px-10"
          />

          <ol role="list" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-black/15 border-y border-black/15">
            {EXAM_PREP_STEPS.map((step, idx) => (
              <li
                key={step.num}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className={`relative bg-white p-6 flex flex-col ${reveal(prepInView)}`}
              >
                <span aria-hidden="true" className="absolute left-0 top-0 h-1 bg-builder-green" style={{ width: `${((idx + 1) / EXAM_PREP_STEPS.length) * 100}%` }} />
                <span className="font-mono text-3xl tracking-tight leading-none mb-4">{step.num}</span>
                <h3 className="font-mono font-normal text-sm leading-snug">{step.title}</h3>
                <p className="text-xs sm:text-sm text-black/65 mt-1.5 leading-relaxed">{step.detail}</p>
              </li>
            ))}
          </ol>

          {/* Franja de beneficio UG: verde sólido con texto negro */}
          <div className="bg-builder-green px-6 sm:px-10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/15">
            <div className="flex items-start sm:items-center gap-3">
              <GraduationCap aria-hidden="true" className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
              <p className="text-xs sm:text-sm leading-relaxed">
                <strong>Beneficio UG:</strong> acumulando <strong>21 badges</strong> en AWS Builder Center obtienes un{' '}
                <strong>voucher del 100%</strong> para tu examen Foundational (CLF-C02 o AIF-C01).
              </p>
            </div>
            <Link to={ROUTES.REWARDS.GUIDE} className="inline-flex items-center gap-1 font-mono text-xs underline underline-offset-4 hover:no-underline shrink-0 pl-8 sm:pl-0">
              <span>Ver guía de activación</span>
              <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Directorio de recursos oficiales en matriz 2x2 */}
          <div className="pt-12">
            <SectionHeader
              as="h2"
              align="left"
              code={{ lang: 'bash', line: '$ agy "recursos gratuitos oficiales de AWS Certification"' }}
              title="Recursos oficiales recomendados"
              subtitle="Material gratuito directo de AWS para complementar tus pósters de estudio."
              className="mb-6 px-6 sm:px-10"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-black/15 border-y border-black/15">
              {FREE_OFFICIAL_RESOURCES.map((res) => (
                <a key={res.title} href={res.url} target="_blank" rel="noopener noreferrer" className="group bg-white p-5 sm:p-6 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-black/55 mb-2">
                      <span aria-hidden="true" className="w-2 h-2" style={{ backgroundColor: PAGE_COLOR }} />
                      {res.tag}
                    </span>
                    <h3 className="font-mono font-normal text-sm sm:text-base group-hover:underline underline-offset-4">{res.title}</h3>
                    <p className="text-xs sm:text-sm text-black/65 mt-1 leading-relaxed">{res.desc}</p>
                  </div>
                  <ExternalLink
                    aria-hidden="true"
                    className="w-4 h-4 text-black/45 group-hover:text-black group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 mt-1 transition-all motion-reduce:transition-none"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Accesos rápidos */}
          <div className="px-6 sm:px-10 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-black/65 text-center sm:text-left">
              Continúa tu ruta dentro de Student Rewards: practica en consola real o activa tus beneficios.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              <Link to={ROUTES.REWARDS.MICROCREDENTIALS} className={btnPrimary}>
                <Award aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Practicar con Microcredenciales</span>
              </Link>
              <Link to={ROUTES.REWARDS.COURSES} className={btnSecondary}>
                <BookOpen aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Cursos Recomendados</span>
              </Link>
              <Link to={ROUTES.REWARDS.GUIDE} className={btnSecondary}>
                <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Guía SheerID</span>
              </Link>
            </div>
          </div>
        </section>
        </LightZone>
      </DarkPage>

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </>
  );
}
