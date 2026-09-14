import React from 'react';
import { Award, GraduationCap, CreditCard, Zap, ArrowDown } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative pt-14 pb-6 md:pt-16 md:pb-8 overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[350px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-2/3 left-10 w-[350px] h-[300px] bg-amber-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* Full-Width Horizontal Banner Section with High-Res Community SVG */}
      <div className="relative w-full min-h-[500px] sm:min-h-[540px] md:min-h-[580px] flex flex-col justify-between pt-12 pb-8 px-4 sm:pt-16 sm:pb-10 md:pt-20 md:pb-12 sm:px-6 lg:px-8 overflow-hidden group">
        
        {/* Background Community SVG Banner */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src="/images/community_banner.svg"
            alt="Comunidad AWS Student Builder Group en Universidad de Guayaquil - AWS Community Day Ecuador"
            className="w-full h-full object-cover object-top opacity-90 sm:opacity-95 filter saturate-[1.18] contrast-[1.06]"
          />
          
          {/* Subtle edge fades to integrate smoothly with page background */}
          <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#070b14] to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#070b14] via-[#070b14]/80 to-transparent" />
          <div className="absolute inset-y-0 left-0 w-8 sm:w-20 bg-gradient-to-r from-[#070b14] to-transparent" />
          <div className="absolute inset-y-0 right-0 w-8 sm:w-20 bg-gradient-to-l from-[#070b14] to-transparent" />
        </div>

        {/* Main Content */}
        <div className="relative z-10 text-center max-w-3xl mx-auto px-4 w-full flex flex-col justify-between flex-grow">
          {/* Header block with ambient blur */}
          <div className="relative max-w-3xl mx-auto">
            <div className="absolute -inset-6 bg-[#070b14]/25 blur-xl rounded-full -z-10 pointer-events-none" />
            
            {/* Main Headline */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
              Te ayudamos a desbloquear cursos <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400">Premium</span>, créditos y <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-500">Vouchers</span> de AWS
            </h1>

            {/* Subheading positioned further down */}
            <p className="mt-5 sm:mt-6 md:mt-7 text-[13px] sm:text-sm md:text-[14px] text-slate-200 leading-relaxed max-w-2xl mx-auto font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
              Como comunidad de la <strong className="text-white font-semibold">Universidad de Guayaquil</strong>, te guiamos para que verifiques tu estatus en <strong className="text-cyan-400 font-semibold">AWS Builder Center</strong> y aproveches de los mejores beneficios disponibles para estudiantes.
            </p>
          </div>

          {/* CTA Group: Single button to explore benefits */}
          <div className="flex items-center justify-center mt-8 sm:mt-12 md:mt-14">
            <a
              href="#beneficios"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3 sm:px-8 sm:py-3.5 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-cyan-400 via-cyan-300 to-sky-400 hover:from-cyan-300 hover:to-sky-300 shadow-xl shadow-cyan-500/30 hover:shadow-cyan-400/50 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs sm:text-sm"
            >
              <span>Explorar Beneficios</span>
              <ArrowDown className="w-4 h-4" />
            </a>
          </div>

        </div>
      </div>

      {/* Quick Perks Highlights Bar with Badge on top */}
      <div id="beneficios" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 text-center scroll-mt-20">
        {/* Status Badge positioned directly above the cards */}
        <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-slate-900/90 border border-cyan-500/40 text-cyan-400 text-xs sm:text-sm font-medium shadow-lg shadow-cyan-950/50 mb-4">
          <span>Student Rewards en AWS Builder Center</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-left">
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-colors">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <GraduationCap className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-sm font-bold text-white leading-tight">12 Meses Premium</h4>
            </div>
            <p className="text-xs text-slate-400">Te da acceso a Skill Builder completo ($449 USD).</p>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 transition-colors">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                <CreditCard className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-sm font-bold text-white leading-tight">Hasta $30 USD</h4>
            </div>
            <p className="text-xs text-slate-400">Te premia con créditos al alcanzar 7 y 14 badges.</p>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-orange-500/40 transition-colors">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20 flex items-center justify-center shrink-0">
                <Award className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-sm font-bold text-white leading-tight">Voucher Oficial</h4>
            </div>
            <p className="text-xs text-slate-400">Te regala el examen Foundational ($100) a 21 badges.</p>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 transition-colors">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-sm font-bold text-white leading-tight">+900 Cursos & Labs</h4>
            </div>
            <p className="text-xs text-slate-400">Te permite practicar en consola real y Cloud Quest.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
