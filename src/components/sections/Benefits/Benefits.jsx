import React from 'react';
import { SectionHeader } from '@/components/ui';
import { BENEFITS_DATA } from '@/data/benefitsData';
import BenefitCard from './BenefitCard';
import BenefitsCta from './BenefitsCta';

export default function Benefits() {
  return (
    <section id="beneficios-detalles" className="py-14 sm:py-20 bg-gradient-to-b from-[#0e131c] via-[#111722] to-[#101520] relative overflow-hidden">
      {/* Dynamic ambient accent glows matching the 3 reward cards */}
      <div className="absolute top-1/4 -left-20 w-[450px] h-[350px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#ff9900]/10 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute -bottom-10 left-1/3 w-[400px] h-[300px] bg-purple-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionHeader
          badge="Beneficios SBG UG"
          title="¿Qué recompensas te ayudamos a desbloquear?"
          subtitle={
            <>
              Desde el grupo organizamos esta guía para que no te pierdas ningún beneficio. A medida que actives tu perfil y sumes badges en <span className="text-[#42b4ff] font-semibold">AWS Builder Center</span>, vas a conseguir estos 3 grandes premios:
            </>
          }
        />

        {/* Benefits Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {BENEFITS_DATA.map((perk, index) => (
            <BenefitCard key={perk.id} perk={perk} index={index} />
          ))}
        </div>

        {/* Central CTA Button to Step-by-Step */}
        <BenefitsCta />
      </div>
    </section>
  );
}
