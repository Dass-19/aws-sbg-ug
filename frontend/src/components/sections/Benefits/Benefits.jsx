import React from 'react';
import { SectionHeader } from '@/components/ui';
import { BENEFITS_DATA } from '@/data/benefitsData';
import BenefitCard from './BenefitCard';
import BenefitsCta from './BenefitsCta';

export default function Benefits() {
  return (
    <section id="beneficios-detalles" className="pt-6 sm:pt-8 pb-12 sm:pb-16 bg-transparent relative overflow-hidden">
      {/* Single soft ambient glow */}
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#ff9900]/10 blur-[140px] rounded-full pointer-events-none -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionHeader
          as="h1"
          badge="Beneficios SBG UG"
          code={{ lang: 'js', line: "const rewards = await builderCenter.unlock();" }}
          title="¿Qué recompensas te ayudamos a desbloquear?"
          subtitle={
            <>
              Desde el grupo organizamos esta guía para que no te pierdas ningún beneficio. A medida que actives tu perfil y sumes badges en <span className="text-[#0F47AD] font-semibold">AWS Builder Center</span>, vas a conseguir estos 3 grandes premios:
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
