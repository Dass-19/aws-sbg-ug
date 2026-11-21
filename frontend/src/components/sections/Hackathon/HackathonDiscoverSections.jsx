import React, { useRef, useState } from 'react';
import {
  Award,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui';
import {
  HACKATHON_AGENDA,
  HACKATHON_FAQS,
  HACKATHON_GUIDE_STEPS,
  HACKATHON_JUDGES,
  HACKATHON_PRIZES,
  HACKATHON_SPONSORS,
} from '@/data';

const AGENDA_ACCENT_STYLES = {
  orange: 'bg-amber-50 text-amber-900 border-amber-200',
  blue: 'bg-blue-50 text-[#0F47AD] border-blue-200',
  navy: 'bg-slate-100 text-[#08265E] border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export default function HackathonDiscoverSections() {
  const carouselRef = useRef(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const scrollJudges = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="space-y-16 pt-12">
      {/* 1. Guía del Hackathon — Roadmap 01..05 */}
      <section aria-labelledby="hackathon-guide-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="hackathon-guide-heading"
          as="h2"
          code={{ lang: 'bash', line: '$ aws hackathon guide --steps 5 --venue fcmf-ug' }}
          title="Tu ruta hacia el pitch final"
          subtitle="Cinco hitos clave para recordar, desde el registro de tu equipo hasta la premiación presencial en FCMF · Universidad de Guayaquil."
          className="mb-10"
        />

        <div className="relative rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#08265E] via-[#0F47AD] to-[#ff9900]" />

          {/* Línea punteada horizontal en desktop */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-6 left-[10%] right-[10%] border-t-2 border-dashed border-[#ff9900]/70 z-0"
            />

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-4 relative z-10">
              {HACKATHON_GUIDE_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="flex flex-col items-start lg:items-center lg:text-center space-y-3 p-4 lg:p-2 rounded-2xl bg-slate-50/70 lg:bg-transparent border border-slate-100 lg:border-0"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#08265E] text-white font-mono font-bold text-sm flex items-center justify-center shadow-sm border-2 border-[#0F47AD]/30 ring-4 ring-white">
                    {step.number}
                  </div>

                  <span className="text-xs font-mono font-semibold text-[#ff9900]">
                    {step.dateLabel}
                  </span>

                  <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-[#0F47AD]/30 bg-blue-50/80 text-[#08265E] text-[10px] font-mono font-bold uppercase tracking-wider">
                    {step.badge}
                  </span>

                  <h3 className="text-base font-extrabold text-slate-900 leading-snug">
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
      </section>

      {/* 2. Agenda del día */}
      <section aria-labelledby="hackathon-agenda-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="hackathon-agenda-heading"
          as="h2"
          code={{ lang: 'bash', line: '$ aws hackathon schedule --date 2027-01-23 --tz GMT-5' }}
          title="Agenda de Actividades del Día"
          subtitle="Cronograma oficial de la jornada presencial (horario de Ecuador GMT-5) en la Facultad de Ciencias Matemáticas y Físicas · UG."
          className="mb-8"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HACKATHON_AGENDA.map((item) => (
            <div
              key={item.time}
              className="group relative bg-white rounded-2xl border border-slate-200 hover:border-[#0F47AD]/40 p-5 shadow-2xs hover:shadow-sm transition-all flex flex-col sm:flex-row sm:items-start gap-4"
            >
              <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs font-bold text-[#08265E] self-start">
                <Clock className="w-3.5 h-3.5 text-[#ff9900]" />
                <span>{item.time}</span>
              </div>
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold uppercase tracking-wider ${
                      AGENDA_ACCENT_STYLES[item.accent] || AGENDA_ACCENT_STYLES.blue
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Carrusel de Jurados */}
      <section aria-labelledby="hackathon-judges-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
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
              onClick={() => scrollJudges(-1)}
              aria-label="Ver jurados anteriores"
              className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-[#0F47AD] text-slate-700 hover:text-[#08265E] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollJudges(1)}
              aria-label="Ver siguientes jurados"
              className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-[#0F47AD] text-slate-700 hover:text-[#08265E] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 -mx-1 px-1 scroll-smooth"
        >
          {HACKATHON_JUDGES.map((judge) => (
            <article
              key={judge.id}
              className="snap-start shrink-0 w-[280px] sm:w-[310px] relative bg-white rounded-2xl border border-slate-200 hover:border-[#0F47AD]/40 p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div
                className="absolute inset-x-0 top-0 h-1"
                style={{ backgroundColor: judge.accent }}
              />
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className="w-14 h-14 rounded-2xl text-white font-mono font-black text-lg flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: judge.accent }}
                  >
                    {judge.initials}
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                    {judge.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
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

              <div className="pt-4 mt-4 border-t border-slate-100">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-600">
                  <Sparkles className="w-3.5 h-3.5 text-[#ff9900] shrink-0" />
                  <span>{judge.specialty}</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Premios */}
      <section aria-labelledby="hackathon-prizes-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="hackathon-prizes-heading"
          as="h2"
          code={{ lang: 'bash', line: '$ aws hackathon prizes --top 3' }}
          title="Premios y Reconocimientos"
          subtitle="Reconocemos a los tres mejores proyectos evaluados por el jurado y a todos los builders que completen el desafío."
          className="mb-8"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HACKATHON_PRIZES.map((prize) => (
            <div
              key={prize.rank}
              className={`relative bg-white rounded-2xl border p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-all ${
                prize.highlight
                  ? 'border-[#ff9900]/60 shadow-md ring-1 ring-[#ff9900]/20'
                  : 'border-slate-200 shadow-2xs hover:shadow-sm'
              }`}
            >
              <div
                className="absolute inset-x-0 top-0 h-1.5"
                style={{ backgroundColor: prize.accent }}
              />
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: prize.accent }}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>{prize.tier}</span>
                  </span>
                  <span className="font-mono text-sm font-black text-slate-900">
                    {prize.rank}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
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
      </section>

      {/* 5. Sponsors y Aliados */}
      <section aria-labelledby="hackathon-sponsors-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="hackathon-sponsors-heading"
          as="h2"
          code={{ lang: 'bash', line: '$ aws hackathon list-sponsors --community sbg-ug' }}
          title="Sponsors y Aliados"
          subtitle="Instituciones, aliados académicos y marcas tecnológicas que impulsan el talento cloud en la Universidad de Guayaquil."
          className="mb-8"
        />

        <div className="space-y-8">
          {HACKATHON_SPONSORS.map((group) => (
            <div key={group.tier} className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                {group.tier}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.items.map((sponsor) => (
                  <div
                    key={sponsor.name}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex items-start gap-4"
                  >
                    <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-[#08265E] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F47AD]">
                        {sponsor.tag}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">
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
      </section>

      {/* 6. FAQ del Hackathon */}
      <section aria-labelledby="hackathon-faq-heading" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="hackathon-faq-heading"
          as="h2"
          code={{ lang: 'bash', line: '$ aws hackathon faq --format interactive' }}
          title="Preguntas Frecuentes del Hackathon"
          subtitle="Resuelve las dudas más comunes sobre equipos, despliegue exclusivo en AWS, entregas y evaluación."
          className="mb-8"
        />

        <div className="space-y-3">
          {HACKATHON_FAQS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`hackathon-faq-panel-${idx}`}
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 text-sm sm:text-base font-bold text-slate-900">
                    <HelpCircle className="w-4 h-4 text-[#0F47AD] shrink-0" />
                    <span>{item.q}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#08265E]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={`hackathon-faq-panel-${idx}`}
                    className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
