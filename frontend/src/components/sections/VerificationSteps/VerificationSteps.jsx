import React from 'react';
import { SectionHeader } from '@/components/ui';
import { INITIAL_VERIFICATION_STEPS } from '@/data/stepsData';
import { StepTimeline } from '@/components/sections/RedemptionGuide';

export default function VerificationSteps() {
  return (
    <section id="paso-a-paso" className="py-6 sm:py-10 bg-gradient-to-b from-[#101520]/70 via-[#111722]/70 to-[#0d1219]/70 relative overflow-hidden">
      {/* Single soft ambient glow */}
      <div className="absolute top-1/3 -right-20 w-[500px] h-[350px] bg-sbg-blue/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <SectionHeader
          badge="Fase 1: Verificación de Estudiante"
          code={{ lang: 'yaml', line: "fase: 1  # verificación" }}
          title="Te guiamos paso a paso en tu verificación"
          subtitle="Es un proceso 100% gratuito. Sigue estos 3 pasos para validar tu condición académica en AWS Builder Center y habilitar tu suscripción anual."
        />

        <StepTimeline steps={INITIAL_VERIFICATION_STEPS} accent="blue" />

      </div>
    </section>
  );
}
