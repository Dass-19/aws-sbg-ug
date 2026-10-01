import React from 'react';
import { SectionHeader } from '@/components/ui';
import { POST_VERIFICATION_STEPS } from '@/data/stepsData';
import { StepTimeline } from '@/components/sections/RedemptionGuide';
import VerificationCtaCard from './VerificationCtaCard';

export default function PostVerificationSteps() {
  return (
    <section id="recompensas-ruta" className="py-14 sm:py-20 bg-gradient-to-b from-[#0d1219] via-[#16202e] to-[#0b1018] relative overflow-hidden">
      {/* Dynamic ambient glows */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-amber-500/14 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -right-20 w-[450px] h-[350px] bg-purple-600/14 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <SectionHeader
          badge="Fase 3: Comunidad, Badges y Premios"
          title="Continúa tu ruta: Suma Badges y Reclama Premios"
          subtitle="Una vez canjeado tu código de Skill Builder, sigue acumulando logros en AWS Builder Center junto a la comunidad UG para ganar créditos y vouchers oficiales."
        />

        <StepTimeline steps={POST_VERIFICATION_STEPS} />

        {/* Quick Info / CTA Card */}
        <div className="mt-16 sm:mt-20 max-w-sm mx-auto">
          <VerificationCtaCard />
        </div>
      </div>
    </section>
  );
}
