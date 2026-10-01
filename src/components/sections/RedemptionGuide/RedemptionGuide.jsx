import React from 'react';
import { REDEMPTION_STEPS } from '@/data/redemptionData';
import RedemptionHeader from './RedemptionHeader';
import StepTimeline from './StepTimeline';
import RedemptionHelpCard from './RedemptionHelpCard';

export default function RedemptionGuide() {
  return (
    <section
      id="canje-codigo"
      className="py-16 sm:py-24 bg-gradient-to-b from-[#0d1219] via-[#101620] to-[#0d1219] relative overflow-hidden"
    >
      {/* Background circuit grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-35 pointer-events-none" />
      
      {/* Dynamic chromatic ambient orbs */}
      {/* 1. Top - Electric Cyan (Email & Start) */}
      <div className="absolute -top-12 -right-20 w-[550px] h-[400px] bg-cyan-500/15 blur-[140px] rounded-full pointer-events-none" />
      
      {/* 2. Middle - Warm AWS Amber/Orange (Code Redemption & Transition) */}
      <div className="absolute top-1/2 -left-28 -translate-y-1/2 w-[600px] h-[450px] bg-[#ff9900]/10 blur-[150px] rounded-full pointer-events-none" />
      
      {/* 3. Bottom - Emerald Success (Active Membership & Celebration) */}
      <div className="absolute -bottom-10 right-10 w-[500px] h-[400px] bg-emerald-500/15 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Abstracted Header */}
        <RedemptionHeader />

        <StepTimeline steps={REDEMPTION_STEPS} />

        {/* Support Help Card */}
        <RedemptionHelpCard />
      </div>

    </section>
  );
}
