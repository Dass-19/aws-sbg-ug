import React from 'react';
import { ArrowRight, Sparkles, Users, ExternalLink, ShieldCheck } from 'lucide-react';
import { COMMUNITY_INFO, SOCIAL_LINKS } from '@data';

export default function CommunityHero({ onExploreBenefits }) {
  const whatsappLink = SOCIAL_LINKS.find((s) => s.name === 'WhatsApp')?.url || '#';
  const meetupLink = SOCIAL_LINKS.find((s) => s.name === 'Meetup')?.url || '#';

  return (
    <section id="inicio" className="relative pt-6 sm:pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[380px] bg-gradient-to-tr from-[#6366f1]/25 via-[#42b4ff]/20 to-transparent rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 -right-20 w-[450px] h-[350px] bg-[#ff9900]/12 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-[#42b4ff]/12 blur-[130px] rounded-full pointer-events-none -z-10" />

      {/* Headline */}
      <div className="text-center max-w-4xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
          Impulsamos el talento Cloud en la{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#42b4ff] via-[#818cf8] to-[#a855f7]">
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
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-[#0b0f15] font-extrabold text-sm sm:text-base shadow-[0_0_25px_rgba(66,180,255,0.35)] hover:shadow-[0_0_35px_rgba(99,102,241,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
        >
          <Users className="w-4 h-4 text-[#0b0f15]" />
          <span>Unirse a la Comunidad</span>
          <ArrowRight className="w-4 h-4 text-[#0b0f15]" />
        </a>

        <button
          type="button"
          onClick={onExploreBenefits}
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#161d26] border border-[#6366f1]/40 hover:border-[#42b4ff] text-white font-semibold text-sm sm:text-base shadow-sm hover:shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:bg-[#1c2430] active:scale-[0.98] transition-all duration-200 cursor-pointer"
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
        {/* Top accent glow line */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#42b4ff] via-[#818cf8] to-[#ff9900] z-20" />
        
        <div className="aspect-[16/9] sm:aspect-[21/9] w-full relative overflow-hidden">
          <img
            src="/images/community_day_ug.jpg"
            alt="Comunidad AWS SBG Universidad de Guayaquil frente a la facultad"
            className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f15] via-[#0b0f15]/30 to-transparent" />
        </div>

        {/* Photo Overlay Caption */}
        <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-[#0b0f15]/85 backdrop-blur-md p-4 rounded-xl border border-[#253241] shadow-xl">
          <div>
            <div className="flex items-center gap-2 text-[#42b4ff] text-xs font-mono font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#42b4ff]" />
              <span>Campus Salvador Allende · FCMF</span>
            </div>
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
            {/* Top accent glow line */}
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#42b4ff] to-transparent opacity-40 group-hover:opacity-100 transition-opacity" />
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at top, rgba(66,180,255,0.12), transparent 70%)' }}
            />
            <div className="relative text-2xl sm:text-3xl lg:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-[#42b4ff] group-hover:to-[#818cf8] transition-all">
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
