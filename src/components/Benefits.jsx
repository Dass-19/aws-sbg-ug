import React from 'react';
import { Check, ArrowDown } from 'lucide-react';
import { BENEFITS_DATA } from '../data/benefitsData';

export default function Benefits() {
  return (
    <section id="beneficios-detalles" className="py-14 sm:py-20 bg-gradient-to-b from-[#070b14] via-[#0d1629] to-[#040711] relative overflow-hidden">
      {/* Subtle ambient accent glow */}
      <div className="absolute top-1/2 right-10 -translate-y-1/2 w-[450px] h-[300px] bg-cyan-500/[0.04] blur-3xl rounded-full pointer-events-none -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            ¿Qué recompensas te ayudamos a desbloquear?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Desde el grupo organizamos esta guía para que no te pierdas ningún beneficio. A medida que actives tu perfil y sumes badges en <span className="text-cyan-400 font-medium">AWS Builder Center</span>, vas a conseguir estos 3 grandes premios:
          </p>
        </div>

        {/* Benefits Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {BENEFITS_DATA.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.id}
                className={`relative rounded-2xl bg-[#10192d] border border-slate-700/70 p-6 flex flex-col transition-all duration-300 hover:-translate-y-1.5 shadow-xl ${perk.borderGlow} group`}
              >
                {/* Accent top gradient line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl bg-gradient-to-r ${perk.accentColor}`}
                />

                {/* Icon & Title */}
                <div className="flex items-center gap-3 mb-3.5">
                  <div className={`p-2 rounded-xl border ${perk.iconBg} shadow-sm group-hover:scale-110 transition-transform shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {perk.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                  {perk.description}
                </p>

                {/* Features checklist */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Incluye:
                  </p>
                  {perk.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Central CTA Button to Step-by-Step */}
        <div className="mt-10 sm:mt-12 text-center">
          <a
            href="#paso-a-paso"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base text-slate-950 bg-gradient-to-r from-cyan-400 via-cyan-300 to-sky-400 hover:from-cyan-300 hover:to-sky-300 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all group"
          >
            <span>Ver el paso a paso de verificación</span>
            <ArrowDown className="w-4 h-4 text-slate-950 group-hover:translate-y-0.5 transition-transform" />
          </a>
        </div>

      </div>
    </section>
  );
}
