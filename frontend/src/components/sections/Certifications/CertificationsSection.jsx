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
import LightboxModal from '@/components/sections/RedemptionGuide/LightboxModal';
import { useInView } from '@/hooks/useInView';
import { ROUTES } from '@constants';
import {
  CERTIFICATION_CATALOG,
  CERTIFICATION_ROLE_PATHS,
  EXAM_PREP_STEPS,
  FEATURED_STUDY_GUIDES,
  FREE_OFFICIAL_RESOURCES,
  ROLE_TRACK_FILTERS,
  STARTING_PROFILES,
} from '@/data/certificationsData';

const TIER_STYLES = {
  Foundational: {
    accent: '#475569',
    dot: 'bg-slate-500',
  },
  Associate: {
    accent: '#0F47AD',
    dot: 'bg-[#0F47AD]',
  },
  Professional: {
    accent: '#0f766e',
    dot: 'bg-teal-600',
  },
  Specialty: {
    accent: '#7e22ce',
    dot: 'bg-purple-600',
  },
};

const TIER_LEGEND = ['Foundational', 'Associate', 'Professional', 'Specialty'];

const PROFILE_META = {
  'new-to-tech': {
    icon: GraduationCap,
    iconClass: 'text-[#0F47AD] bg-blue-50',
  },
  business: {
    icon: Briefcase,
    iconClass: 'text-amber-700 bg-amber-50',
  },
  'it-pro': {
    icon: Code2,
    iconClass: 'text-teal-700 bg-teal-50',
  },
};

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
      <div className="relative bg-transparent overflow-x-clip pt-6 sm:pt-8 pb-12 sm:pb-16">
        <div className="space-y-12">
          {/* 1. Header + Barra compacta "¿Por dónde empezar?" */}
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              as="h1"
              code={{ lang: 'go', line: 'cert := aws.PrepareExam("CLF-C02", "AIF-C01", "MLA-C01")' }}
              title="Certificaciones AWS"
              subtitle="Explora rutas interactivas por rol, guías visuales en alta resolución, distribución de dominios y recursos gratuitos para preparar tu examen oficial."
              className="mb-5"
            />

            <dl className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {STARTING_PROFILES.map((profile, idx) => {
                const meta = PROFILE_META[profile.id] || PROFILE_META['new-to-tech'];
                const Icon = meta.icon;
                return (
                  <div
                    key={profile.id}
                    style={{ '--step-idx': idx }}
                    className="cert-step-enter rounded-2xl bg-white/95 border border-slate-200/90 hover:border-[#0F47AD]/40 p-4 sm:p-5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.iconClass}`}
                        >
                          <Icon aria-hidden="true" className="w-4 h-4" />
                        </span>
                        <dt className="text-[11px] font-mono font-bold uppercase tracking-wide text-slate-500 truncate">
                          {profile.label}
                        </dt>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <dd className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                        {profile.recommendation}
                      </dd>
                      <dd className="text-xs text-slate-600 leading-relaxed">
                        {profile.detail}
                      </dd>
                    </div>

                    <dd className="pt-1 mt-auto font-mono text-[11px] font-semibold text-[#0F47AD]">
                      {profile.codes}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>

          {/* 2. Explorador Interactivo de Flujos por Rol (Protagonista) */}
          <section
            ref={pathsRef}
            aria-labelledby="role-paths-heading"
            className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-700 ease-out ${
              pathsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
              <div>
                <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-1">
                  <span className="text-slate-500 mr-2">json</span>
                  <span className="text-pink-500">
                    {'{ "flow": "Foundational → Associate → Professional / Specialty" }'}
                  </span>
                </p>
                <h2
                  id="role-paths-heading"
                  className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
                >
                  Flujo interactivo de certificaciones por rol
                </h2>
              </div>

              {/* Leyenda compacta de niveles */}
              <ul role="list" className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                {TIER_LEGEND.map((tier) => (
                  <li key={tier} className="inline-flex items-center gap-1.5 font-mono">
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 rounded-full ${TIER_STYLES[tier].dot}`}
                    />
                    <span>{tier}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden relative">
              <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-[#08265E] via-[#0F47AD] to-[#42b4ff]" />

              {/* Filtro compacto de áreas arriba */}
              <div
                className="px-4 sm:px-5 py-2.5 bg-slate-50/90 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto"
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
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD] ${
                        isActive
                          ? 'bg-[#08265E] text-white border-[#08265E]'
                          : 'bg-white text-slate-600 border-slate-200 hover:text-[#08265E] hover:border-slate-300'
                      }`}
                    >
                      {track.label}
                    </button>
                  );
                })}
              </div>

              {/* Layout 2 columnas: Selector vertical de roles (izq) + Escenario del Path (der) */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Rail izquierdo de roles */}
                <div
                  className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/50 p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible"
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
                        className={`text-left px-3 py-2.5 rounded-xl transition-all cursor-pointer shrink-0 lg:shrink flex items-center justify-between gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD] ${
                          isSelected
                            ? 'bg-[#08265E] text-white border-[#08265E] shadow-sm'
                            : 'bg-white lg:bg-transparent text-slate-700 border-slate-200 lg:border-transparent hover:bg-white hover:border-slate-200 hover:text-[#08265E]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold leading-tight truncate">
                            {role.role}
                          </p>
                          <p
                            className={`text-[10px] font-mono mt-0.5 ${
                              isSelected ? 'text-[#42b4ff]' : 'text-slate-400'
                            }`}
                          >
                            {role.steps.length} pasos · {role.track}
                          </p>
                        </div>
                        <ArrowRight
                          aria-hidden="true"
                          className={`hidden lg:block w-3.5 h-3.5 shrink-0 transition-transform ${
                            isSelected ? 'text-[#42b4ff] translate-x-0.5' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Escenario principal del Path */}
                {activeRole && (
                  <div className="lg:col-span-9 p-5 sm:p-7 flex flex-col justify-between gap-6">
                    {/* Encabezado del rol */}
                    <div
                      key={`header-${activeRole.id}`}
                      className="cert-fade-slide flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                    >
                      <div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                          {activeRole.role}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                          {activeRole.description}
                        </p>
                      </div>
                      <div className="shrink-0 font-mono text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 self-start">
                        Paso <strong className="text-[#08265E]">{safeStepIdx + 1}</strong> / {activeRole.steps.length}
                      </div>
                    </div>

                    {/* Visual Path Stepper con línea de progreso conectada (sin texto solapado) */}
                    <div className="relative pt-1">
                      {/* Línea base + barra de progreso activa solo detrás de los círculos */}
                      <div
                        aria-hidden="true"
                        className="hidden md:block absolute top-6 left-5 right-5 h-0.5 rounded-full bg-slate-200"
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#08265E] via-[#0F47AD] to-[#42b4ff] transition-all duration-500 ease-out"
                          style={{
                            width:
                              activeRole.steps.length > 1
                                ? `${(safeStepIdx / (activeRole.steps.length - 1)) * 100}%`
                                : '100%',
                          }}
                        />
                      </div>

                      <ol
                        key={`steps-${activeRole.id}`}
                        role="list"
                        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 relative z-10"
                      >
                        {activeRole.steps.map((step, idx) => {
                          const cert = CERTIFICATION_CATALOG[step.certId];
                          if (!cert) return null;
                          const isSelected = idx === safeStepIdx;
                          const isCompleted = idx < safeStepIdx;
                          const tierStyle = TIER_STYLES[cert.tier] || TIER_STYLES.Foundational;

                          return (
                            <li
                              key={`${activeRole.id}-${step.certId}-${idx}`}
                              style={{ '--step-idx': idx }}
                              className="cert-step-enter flex flex-col"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedStepIdx(idx)}
                                aria-pressed={isSelected}
                                className="group/node w-full h-full text-left flex flex-col gap-3 cursor-pointer focus-visible:outline-none"
                              >
                                {/* Solo el nodo circular sobre la línea de progreso */}
                                <span
                                  className={`w-10 h-10 rounded-full font-mono text-xs font-extrabold grid place-items-center border-2 transition-all duration-300 shrink-0 ${
                                    isSelected
                                      ? 'bg-[#08265E] text-white border-[#42b4ff] ring-4 ring-[#42b4ff]/20 scale-105'
                                      : isCompleted
                                      ? 'bg-[#0F47AD] text-white border-[#0F47AD]'
                                      : 'bg-white text-slate-600 border-slate-300 group-hover/node:border-[#0F47AD] group-hover/node:text-[#0F47AD] group-hover/node:scale-105'
                                  }`}
                                >
                                  0{idx + 1}
                                </span>

                                {/* Bloque del paso con el código adentro */}
                                <div
                                  className={`flex-1 rounded-xl p-3.5 border transition-all duration-300 relative overflow-hidden flex flex-col justify-between gap-2 ${
                                    isSelected
                                      ? 'bg-[#08265E] text-white border-[#08265E] shadow-md -translate-y-0.5'
                                      : 'bg-slate-50/80 text-slate-800 border-slate-200 group-hover/node:bg-white group-hover/node:border-[#0F47AD]/50 group-hover/node:shadow-sm group-hover/node:-translate-y-0.5'
                                  }`}
                                >
                                  <div
                                    aria-hidden="true"
                                    className="absolute inset-x-0 top-0 h-1"
                                    style={{
                                      backgroundColor: isSelected ? '#42b4ff' : tierStyle.accent,
                                    }}
                                  />
                                  <div>
                                    <span
                                      className={`block font-mono text-[10px] font-bold mb-1 ${
                                        isSelected ? 'text-[#42b4ff]' : 'text-slate-400'
                                      }`}
                                    >
                                      {cert.code}
                                    </span>
                                    <p
                                      className={`text-sm font-extrabold leading-snug ${
                                        isSelected ? 'text-white' : 'text-slate-900'
                                      }`}
                                    >
                                      {cert.name}
                                    </p>
                                    <p
                                      className={`text-[11px] mt-0.5 ${
                                        isSelected ? 'text-blue-200' : 'text-slate-500'
                                      }`}
                                    >
                                      {cert.tier}
                                    </p>
                                  </div>
                                  <span
                                    className={`inline-block self-start px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold ${
                                      isSelected
                                        ? 'bg-white/15 text-[#42b4ff]'
                                        : 'bg-white text-slate-600 border border-slate-200'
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

                    {/* Detalle minimalista del paso activo (sin card anidada) */}
                    {activeCert && (
                      <div
                        key={`detail-${activeRole.id}-${safeStepIdx}`}
                        aria-live="polite"
                        className="cert-fade-slide pt-5 border-t border-slate-200/80 space-y-4"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span className="font-mono text-xs font-extrabold text-[#0F47AD]">
                                {activeCert.code}
                              </span>
                              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                                AWS Certified {activeCert.name} · {activeCert.tier}
                              </h4>
                              {activeCert.voucherEligible && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                  <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                                  Voucher 100% con 21 badges
                                </span>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                              {activeCert.focus}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500 pt-0.5">
                              <span className="inline-flex items-center gap-1">
                                <Clock aria-hidden="true" className="w-3.5 h-3.5 text-[#0F47AD]" />
                                {activeCert.duration}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-[#ff9900]" />
                                {activeCert.cost}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {matchingStudyGuide && (
                              <button
                                type="button"
                                onClick={() => openGuideInLightbox(matchingStudyGuide)}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#08265E] hover:underline cursor-pointer transition-colors"
                              >
                                <Eye aria-hidden="true" className="w-3.5 h-3.5 text-[#0F47AD]" />
                                <span>Ver póster HD</span>
                              </button>
                            )}
                            <a
                              href={activeCert.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F47AD] hover:text-[#08265E] hover:underline transition-colors"
                            >
                              <span>Exam Guide AWS</span>
                              <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>

                        {/* Navegación paso a paso del flujo */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedStepIdx((prev) => Math.max(0, prev - 1))}
                            disabled={safeStepIdx === 0}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#08265E] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Paso anterior</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedStepIdx((prev) =>
                                Math.min(activeRole.steps.length - 1, prev + 1)
                              )
                            }
                            disabled={safeStepIdx === activeRole.steps.length - 1}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F47AD] hover:text-[#08265E] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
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

          {/* 3. Guías Visuales & Pósters Descargables */}
          <section
            ref={guidesRef}
            aria-labelledby="study-guides-heading"
            className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20 transition-all duration-700 ease-out ${
              guidesInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <div className="mb-4">
              <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-1">
                <span className="text-slate-500 mr-2">bash</span>
                <span className="font-bold text-sbg-blue">$ </span>
                <span className="text-slate-500">aws certification list-study-guides --format poster</span>
              </p>
              <h2
                id="study-guides-heading"
                className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
              >
                Guías visuales y pósters de estudio
              </h2>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-200/80">
              {FEATURED_STUDY_GUIDES.map((guide, gIdx) => {
                const isPdfDownload = guide.fileName.toLowerCase().endsWith('.pdf');
                return (
                  <article
                    key={guide.id}
                    id={`guide-${guide.id}`}
                    style={{ transitionDelay: `${gIdx * 80}ms` }}
                    className={`p-5 sm:p-6 hover:bg-slate-50/50 transition-all duration-500 ${
                      guidesInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-6">
                      <div className="flex-1 min-w-0 space-y-3">
                        <header className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-[#08265E] text-white font-mono text-xs font-bold">
                            {guide.code}
                          </span>
                          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                            {guide.title}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${guide.levelColor}`}
                          >
                            {guide.level}
                          </span>
                        </header>

                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {guide.summary}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock aria-hidden="true" className="w-3.5 h-3.5 text-[#0F47AD]" />
                            {guide.duration}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <HelpCircle aria-hidden="true" className="w-3.5 h-3.5 text-[#0F47AD]" />
                            {guide.questions}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-[#ff9900]" />
                            {guide.cost}
                          </span>
                        </div>

                        <div className="space-y-2 pt-0.5">
                          <div
                            className={`h-2 w-full rounded-full overflow-hidden flex bg-slate-100 ${
                              guidesInView ? 'cert-bar-grow' : ''
                            }`}
                            style={{ '--bar-idx': gIdx }}
                            aria-hidden="true"
                          >
                            {guide.domains.map((dom) => (
                              <div
                                key={dom.name}
                                style={{ width: `${dom.pct}%`, backgroundColor: dom.color }}
                                title={`${dom.name}: ${dom.pct}%`}
                              />
                            ))}
                          </div>
                          <ul role="list" className="flex flex-wrap gap-x-4 gap-y-1">
                            {guide.domains.map((dom) => (
                              <li
                                key={dom.name}
                                className="inline-flex items-center gap-1.5 text-[11px] text-slate-600"
                              >
                                <span
                                  aria-hidden="true"
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: dom.color }}
                                />
                                <span>{dom.name}</span>
                                <span className="font-mono font-bold text-slate-800">
                                  {dom.pct}%
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => openGuideInLightbox(guide)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Eye aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Ver guía ampliada</span>
                          </button>

                          <a
                            href={guide.fileUrl}
                            download={guide.fileName}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-[#08265E] text-xs font-semibold transition-colors"
                          >
                            <Download aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>{isPdfDownload ? 'Descargar PDF' : 'Descargar'}</span>
                          </a>

                          <a
                            href={guide.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0F47AD] hover:text-[#08265E] hover:underline"
                          >
                            <span>Página oficial AWS</span>
                            <ExternalLink aria-hidden="true" className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openGuideInLightbox(guide)}
                        aria-label={`Ampliar guía visual de ${guide.title}`}
                        className="group/thumb lg:w-64 shrink-0 rounded-xl overflow-hidden border border-slate-200 hover:border-[#0F47AD]/50 shadow-2xs hover:shadow-md transition-all cursor-pointer relative bg-slate-100"
                      >
                        <img
                          src={guide.imageSrc}
                          alt={`Vista previa ${guide.title} (${guide.code})`}
                          width="256"
                          height="160"
                          loading="lazy"
                          className="w-full aspect-[16/10] object-cover object-top group-hover/thumb:scale-[1.03] transition-transform duration-300"
                        />
                        <span className="absolute inset-0 bg-slate-900/0 group-hover/thumb:bg-slate-900/20 transition-colors flex items-center justify-center">
                          <span className="opacity-0 group-hover/thumb:opacity-100 transition-opacity inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 text-[#08265E] text-[11px] font-bold shadow-sm">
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

          {/* 4. Estrategia de 4 pasos (Flujo horizontal) */}
          <section
            ref={prepRef}
            aria-label="Preparación y recursos oficiales"
            className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
          >
            <div
              className={`space-y-12 transition-all duration-700 ease-out ${
                prepInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {/* Bloque A: Secuencia horizontal en 4 columnas */}
              <div className="space-y-6">
                <SectionHeader
                  as="h2"
                  align="left"
                  code={{ lang: 'yaml', line: 'strategy: [exam_guide, skill_builder, exam_prep, practice_exam]' }}
                  title="Cómo prepararte paso a paso"
                  subtitle="Sigue la secuencia oficial recomendada por AWS Training & Certification."
                  className="mb-0"
                />

                <ol
                  role="list"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
                >
                  {EXAM_PREP_STEPS.map((step, idx) => (
                    <li
                      key={step.num}
                      style={{ transitionDelay: `${idx * 80}ms` }}
                      className={`flex flex-col transition-all duration-500 ease-out ${
                        prepInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <span className="font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F47AD]/90 leading-none">
                          {step.num}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-px flex-1 ${
                            idx < EXAM_PREP_STEPS.length - 1
                              ? 'bg-gradient-to-r from-[#0F47AD]/35 to-slate-200'
                              : 'bg-slate-200/70'
                          }`}
                        />
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {step.detail}
                      </p>
                    </li>
                  ))}
                </ol>

                {/* Franja horizontal de beneficio UG */}
                <div className="rounded-xl bg-amber-50/70 border border-amber-200/90 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3">
                    <GraduationCap
                      aria-hidden="true"
                      className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0"
                    />
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <strong className="text-slate-900">Beneficio UG:</strong> acumulando{' '}
                      <strong>21 badges</strong> en AWS Builder Center obtienes un{' '}
                      <strong>voucher del 100%</strong> para tu examen Foundational (CLF-C02 o AIF-C01).
                    </p>
                  </div>
                  <Link
                    to={ROUTES.REWARDS.GUIDE}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0F47AD] hover:text-[#08265E] hover:underline shrink-0 pl-8 sm:pl-0"
                  >
                    <span>Ver guía de activación</span>
                    <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Bloque B: Directorio de recursos oficiales en matriz 2x2 */}
              <div className="space-y-5">
                <SectionHeader
                  as="h2"
                  align="left"
                  code={{ lang: 'bash', line: '$ agy "recursos gratuitos oficiales de AWS Certification"' }}
                  title="Recursos oficiales recomendados"
                  subtitle="Material gratuito directo de AWS para complementar tus pósters de estudio."
                  className="mb-0"
                />

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-slate-200/80">
                  {FREE_OFFICIAL_RESOURCES.map((res, idx) => (
                    <a
                      key={res.title}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group p-5 sm:p-6 flex items-start justify-between gap-4 hover:bg-slate-50/80 transition-colors ${
                        idx % 2 === 1 ? 'md:border-l md:border-slate-200/80' : ''
                      } ${idx >= 2 ? 'md:border-t md:border-slate-200/80' : ''}`}
                    >
                      <div className="min-w-0">
                        <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F47AD] bg-blue-50/80 border border-blue-200/60 rounded-md px-2 py-0.5 mb-2">
                          {res.tag}
                        </span>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#0F47AD] transition-colors">
                          {res.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                          {res.desc}
                        </p>
                      </div>
                      <ExternalLink
                        aria-hidden="true"
                        className="w-4 h-4 text-slate-400 group-hover:text-[#0F47AD] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 mt-1 transition-all"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Fila general inferior de accesos rápidos */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-slate-600 text-center sm:text-left">
                Continúa tu ruta dentro de Student Rewards: practica en consola real o activa tus beneficios.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
                <Link
                  to={ROUTES.REWARDS.MICROCREDENTIALS}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold transition-colors"
                >
                  <Award aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Practicar con Microcredenciales</span>
                </Link>
                <Link
                  to={ROUTES.REWARDS.COURSES}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0F47AD]/40 text-slate-700 hover:text-[#08265E] text-xs font-semibold transition-colors"
                >
                  <BookOpen aria-hidden="true" className="w-3.5 h-3.5 text-[#0F47AD]" />
                  <span>Cursos Recomendados</span>
                </Link>
                <Link
                  to={ROUTES.REWARDS.GUIDE}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0F47AD]/40 text-slate-700 hover:text-[#08265E] text-xs font-semibold transition-colors"
                >
                  <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5 text-[#0F47AD]" />
                  <span>Guía SheerID</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </>
  );
}
