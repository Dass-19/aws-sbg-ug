import React from 'react';
import { SectionHeader } from '@/components/ui';
import { INITIAL_VERIFICATION_STEPS } from '@/data/stepsData';
import { StepTimeline } from '@/components/sections/RedemptionGuide';

export default function VerificationSteps() {
  return (
    <section id="paso-a-paso" className="py-14 sm:py-20 bg-gradient-to-b from-[#101520] via-[#111722] to-[#0d1219] relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-1/3 -right-20 w-[500px] h-[350px] bg-blue-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <SectionHeader
          badge="Fase 1: Verificación de Estudiante"
          title="Te guiamos paso a paso en tu verificación"
          subtitle="Es un proceso 100% gratuito. Sigue estos 3 pasos para validar tu condición académica en AWS Builder Center y habilitar tu suscripción anual."
        />

        <StepTimeline steps={INITIAL_VERIFICATION_STEPS} />

      </div>
    </section>
  );
}
