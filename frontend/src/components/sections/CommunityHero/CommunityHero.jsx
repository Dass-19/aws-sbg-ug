import React from 'react';
import { ArrowRight, Users, ExternalLink, ShieldCheck } from 'lucide-react';
import { COMMUNITY_INFO } from '@/data/communityData';
import { SOCIAL_LINKS } from '@/data/socialData';

export default function CommunityHero({ onExploreBenefits }) {
  const whatsappLink = SOCIAL_LINKS.find((s) => s.name === 'WhatsApp')?.url || '#';
  const meetupLink = SOCIAL_LINKS.find((s) => s.name === 'Meetup')?.url || '#';

  return (
    <section id="inicio" className="relative pt-6 sm:pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Single soft ambient glow */}
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[380px] bg-[#42b4ff]/15 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Headline */}
      <div className="text-center max-w-4xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
          Impulsamos el talento Cloud en la{' '}
          <span className="text-[#42b4ff]">
            Universidad de Guayaquil
          </span>
        </h1>
        <p className="mt-5 text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Comunidad estudiantil oficial de AWS en la FCMF. Te guiamos con talleres prácticos, preparación para certificaciones oficiales, retos y acceso a los beneficios de AWS Builder Center.
        </p>
      </div>

      {/* Dual CTAs */}
      <div className="flex flex-wrap items-center justify-center gap-3.5 mb-14">
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#42b4ff] hover:bg-[#60c3ff] text-[#161d26] font-extrabold text-sm sm:text-base active:scale-[0.98] transition-all duration-200"
        >
          <Users className="w-4 h-4 text-[#161d26]" />
          <span>Unirse a la Comunidad</span>
          <ArrowRight className="w-4 h-4 text-[#161d26]" />
        </a>

        <button
          type="button"
          onClick={onExploreBenefits}
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#161d26] border border-[#253241] hover:border-[#42b4ff] text-white font-semibold text-sm sm:text-base hover:bg-[#1c2430] active:scale-[0.98] transition-all duration-200 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-[#42b4ff]" />
          <span>Desbloquear Beneficios ($30 + 12M)</span>
        </button>

        <a
          href={meetupLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#161d26]/60 border border-[#253241] text-slate-300 hover:text-white hover:border-slate-500 font-medium text-sm transition-all"
        >
          <span>Meetup Oficial</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </a>
      </div>

      {/* Hero Community Photo Showcase */}
      <div className="relative rounded-2xl overflow-hidden border border-[#253241] bg-[#161d26]/80 shadow-[0_20px_50px_rgba(0,0,0,0.6)] mb-12 group">
        {/* Top accent line */}
        <div className="absolute inset-x-0 top-0 h-1 bg-[#42b4ff] z-20" />
        
        <div className="aspect-[16/9] sm:aspect-[21/9] w-full relative overflow-hidden">
          <img
            src="/images/community_day_ug.webp"
            srcSet="
              /images/community_day_ug-640.webp 640w,
              /images/community_day_ug-1024.webp 1024w,
              /images/community_day_ug-1400.webp 1400w
            "
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 1200px"
            width="1400"
            height="600"
            alt="Comunidad AWS SBG Universidad de Guayaquil frente a la facultad"
            className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f15] via-[#0b0f15]/30 to-transparent" />
        </div>

        {/* Photo Overlay Caption */}
        <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-[#0b0f15]/85 backdrop-blur-md p-4 rounded-xl border border-[#253241] shadow-xl">
          <div>
            <p className="font-mono text-xs tracking-tight mb-1">
              <span className="text-slate-500 mr-2">yaml</span>
              <span className="text-[#ad5cff]">campus: "Salvador Allende"  # FCMF</span>
            </p>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Comunidad Oficial AWS SBG at Universidad de Guayaquil
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Facultad de Ciencias Matemáticas y Físicas
          </span>
        </div>
      </div>

      {/* Live Community Impact Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {COMMUNITY_INFO.stats.map((stat, idx) => (
          <div
            key={idx}
            className="relative p-4 sm:p-5 rounded-xl bg-[#141b24] border border-[#253241] hover:border-[#42b4ff]/60 shadow-xl transition-all duration-300 text-center group overflow-hidden hover:-translate-y-1"
          >
            {/* Top accent line */}
            <div className="absolute inset-x-0 top-0 h-0.5 bg-[#42b4ff] opacity-40 group-hover:opacity-100 transition-opacity" />
            <div className="relative text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white group-hover:text-[#42b4ff] transition-colors">
              {stat.value}
            </div>
            <div className="relative text-xs sm:text-sm font-medium text-slate-400 mt-1">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
