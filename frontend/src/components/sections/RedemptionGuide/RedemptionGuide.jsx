import React from 'react';
import { REDEMPTION_STEPS } from '@/data/redemptionData';
import RedemptionHeader from './RedemptionHeader';
import StepTimeline from './StepTimeline';
import RedemptionHelpCard from './RedemptionHelpCard';

export default function RedemptionGuide() {
  return (
    <section
      id="canje-codigo"
      className="py-6 sm:py-10 bg-gradient-to-b from-[#0d1219]/70 via-[#101620]/70 to-[#0d1219]/70 relative overflow-hidden"
    >
      {/* Background circuit grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-35 pointer-events-none" />
      
      {/* Single soft ambient glow */}
      <div className="absolute -top-12 -right-20 w-[550px] h-[400px] bg-sbg-purple/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Abstracted Header */}
        <RedemptionHeader />

        <StepTimeline steps={REDEMPTION_STEPS} accent="purple" />

        {/* Support Help Card */}
        <RedemptionHelpCard />
      </div>

    </section>
  );
}
