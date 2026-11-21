import React from 'react';
import { ArrowRight, Users, ExternalLink, ShieldCheck } from 'lucide-react';
import { COMMUNITY_INFO } from '@/data/communityData';
import { SOCIAL_LINKS } from '@/data/socialData';

import { StatCounterCard } from '@components/ui';

export default function CommunityHero({ onExploreBenefits }) {
  const whatsappLink = SOCIAL_LINKS.find((s) => s.name === 'WhatsApp')?.url || '#';
  const meetupLink = SOCIAL_LINKS.find((s) => s.name === 'Meetup')?.url || '#';

  return (
    <section id="inicio" className="relative pt-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Single soft ambient glow */}
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[380px] bg-[#42b4ff]/15 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Headline */}
      <div className="text-center max-w-4xl mx-auto mb-4">
        <h1 className="text-3xl sm:text-4xl md:text-[2.75rem] font-extrabold text-slate-900 tracking-tight leading-tight md:leading-[1]">
          Impulsamos el futuro de la tecnología en la{' '}
          <span className="text-[#0F47AD]">
            Universidad de Guayaquil
          </span>
        </h1>
        <p className="mt-5 text-sm md:text-[0.95rem] text-slate-600 max-w-2xl mx-auto leading-[1.25rem]">
          Comunidad en la FCMF. Te guiamos con talleres prácticos, preparación para certificaciones oficiales,
          retos y acceso a los mejores beneficios para estudiantes.
        </p>
      </div>

      {/* Hero Community Photo Showcase */}
      <div className="relative mb-14 sm:mb-8">
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xl group">
          {/* Top accent line */}
          <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD] z-20" />
          
          <div className="aspect-[16/9] sm:aspect-[21/9] w-full relative overflow-hidden">
            <img
              src="/images/community_day_ug-1024.webp"
              srcSet="/images/community_day_ug-640.webp 640w, /images/community_day_ug-768.webp 768w, /images/community_day_ug-1024.webp 1024w, /images/community_day_ug-1400.webp 1400w"
              sizes="(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), 1216px"
              width="1400"
              height="1050"
              alt="Comunidad AWS SBG Universidad de Guayaquil frente a la facultad"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 will-change-transform"
              fetchPriority="high"
              decoding="async"
            />
            <div className="absolute bg-gradient-to-t from-slate-900/40 via-transparent to-transparent inset-0 pointer-events-none" />
          </div>
        </div>

        {/* Photo Overlay Caption - monta a caballo (mitad adentro, mitad afuera) en el borde inferior */}
        <div className="absolute -bottom-8 left-3 right-3 sm:bottom-4 sm:left-6 sm:right-6 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-1 sm:gap-3 bg-white/95 backdrop-blur-md p-2.5 sm:p-4 rounded-xl border border-slate-200/90 shadow-xl">
          <div className="min-w-0">
            <p className="font-mono text-[10px] sm:text-xs tracking-tight mb-0.5 sm:mb-1 truncate">
              <span className="text-slate-500 mr-1.5">yaml</span>
              <span className="text-[#9333ea]">campus: "Ciudadela Universitaria UG"</span>
            </p>
            <h3 className="text-xs sm:text-base font-bold text-slate-900 leading-snug sm:leading-normal">
              Comunidad Oficial AWS SBG at Universidad de Guayaquil
            </h3>
          </div>
          <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 shrink-0">
            Facultad de Ciencias Matemáticas y Físicas
          </span>
        </div>
      </div>

      {/* Dual CTAs Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3.5 mb-14">
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#0F47AD] hover:bg-[#0c398a] text-white font-extrabold text-sm sm:text-base active:scale-[0.98] transition-all duration-200 shadow-lg shadow-[#0F47AD]/25"
        >
          <Users className="w-4 h-4 text-white" />
          <span>Unirse a la Comunidad</span>
          <ArrowRight className="w-4 h-4 text-white" />
        </a>

        <button
          type="button"
          onClick={onExploreBenefits}
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white border border-slate-300 hover:border-[#0F47AD] text-slate-800 font-semibold text-sm sm:text-base hover:bg-slate-50 active:scale-[0.98] transition-all duration-200 cursor-pointer shadow-sm"
        >
          <ShieldCheck className="w-4 h-4 text-[#0F47AD]" />
          <span>Desbloquear Beneficios ($30 + 12M)</span>
        </button>

        <a
          href={meetupLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-700 hover:text-[#0F47AD] hover:border-[#0F47AD] font-medium text-sm transition-all shadow-sm"
        >
          <span>Meetup Oficial</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
        </a>
      </div>

      {/* Live Community Impact Stats with Animated Numbers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {COMMUNITY_INFO.stats.map((stat, idx) => (
          <StatCounterCard
            key={idx}
            value={stat.value}
            label={stat.label}
          />
        ))}
      </div>
    </section>
  );
}
