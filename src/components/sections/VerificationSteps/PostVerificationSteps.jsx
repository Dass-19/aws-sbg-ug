import React from 'react';
import { SectionHeader } from '@/components/ui';
import { POST_VERIFICATION_STEPS } from '@/data/stepsData';
import StepCard from './StepCard';
import VerificationCtaCard from './VerificationCtaCard';

export default function PostVerificationSteps() {
  return (
    <section id="recompensas-ruta" className="py-14 sm:py-20 bg-gradient-to-b from-[#0d1219] via-[#16202e] to-[#0b1018] relative overflow-hidden">
      {/* Dynamic ambient glows */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-amber-500/14 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -right-20 w-[450px] h-[350px] bg-purple-600/14 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <SectionHeader
          badge="Fase 2: Comunidad, Badges y Premios"
          title="Continúa tu ruta: Suma Badges y Reclama Premios"
          subtitle="Una vez canjeado tu código de Skill Builder, sigue acumulando logros en AWS Builder Center junto a la comunidad UG para ganar créditos y vouchers oficiales."
        />

        {/* Steps Grid: Pasos 04, 05 y Card de Acción */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 relative">
          {POST_VERIFICATION_STEPS.map((item, idx) => (
            <StepCard key={idx} item={item} />
          ))}

          {/* Quick Info / CTA Card */}
          <VerificationCtaCard />
        </div>
      </div>
    </section>
  );
}
