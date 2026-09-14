import React from 'react';
import { ExternalLink, Award, ChevronRight, GraduationCap, CreditCard, Zap } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative pt-14 pb-6 md:pt-16 md:pb-8 overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[350px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-2/3 left-10 w-[350px] h-[300px] bg-amber-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* Full-Width Horizontal Banner Section with High-Res Community SVG */}
      <div className="relative w-full py-8 px-4 sm:py-10 md:py-12 sm:px-6 lg:px-8 overflow-hidden group">
        
        {/* Background Community SVG Banner */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src="/images/community_banner.svg"
            alt="Comunidad AWS Student Builder Group en Universidad de Guayaquil - AWS Community Day Ecuador"
            className="w-full h-full object-cover object-[center_35%] opacity-90 sm:opacity-95 filter saturate-[1.18] contrast-[1.06]"
          />
          
          {/* Subtle edge fades to integrate smoothly with page background */}
          <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#070b14] to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#070b14] to-transparent" />
          <div className="absolute inset-y-0 left-0 w-8 sm:w-20 bg-gradient-to-r from-[#070b14] to-transparent" />
          <div className="absolute inset-y-0 right-0 w-8 sm:w-20 bg-gradient-to-l from-[#070b14] to-transparent" />
        </div>

        {/* Main Content */}
        <div className="relative z-10 text-center max-w-3xl mx-auto px-4 py-2 sm:py-3 space-y-3.5 sm:space-y-4.5">
          {/* Soft ambient blur behind text only for perfect contrast */}
          <div className="absolute -inset-6 bg-[#070b14]/50 blur-2xl rounded-full -z-10 pointer-events-none" />
          
          {/* Main Headline */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
            Te ayudamos a desbloquear cursos <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400">Premium</span>, créditos y <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-500">Vouchers</span> de AWS
          </h1>

          {/* Subheading */}
          <p className="text-xs sm:text-sm md:text-base text-slate-200 leading-relaxed max-w-2xl mx-auto font-normal drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            Como comunidad de la <strong className="text-white font-semibold">Universidad de Guayaquil</strong>, te guiamos para que verifiques tu estatus en <strong className="text-cyan-400 font-semibold">AWS Builder Center</strong> y aproveches estos beneficios oficiales: domina Cloud Computing, Inteligencia Artificial y certifícate gratis con nosotros.
          </p>

          {/* CTA Group */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href="https://builder.aws.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-cyan-400 via-cyan-300 to-sky-400 hover:from-cyan-300 hover:to-sky-300 shadow-xl shadow-cyan-500/30 hover:shadow-cyan-400/50 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs sm:text-sm"
            >
              <span>Verificarme en Builder Center</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <a
              href="#recomendaciones"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-slate-200 bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 hover:border-cyan-500/50 shadow-lg transition-all text-xs sm:text-sm backdrop-blur-sm"
            >
              <span>Cursos que te Recomendamos</span>
              <ChevronRight className="w-4 h-4 text-cyan-400" />
            </a>
          </div>

        </div>
      </div>

      {/* Quick Perks Highlights Bar with Badge on top */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 text-center">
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
