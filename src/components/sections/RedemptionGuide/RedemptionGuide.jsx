import React, { useState } from 'react';
import { REDEMPTION_STEPS } from '@/data/redemptionData';
import RedemptionHeader from './RedemptionHeader';
import RedemptionStepCard from './RedemptionStepCard';
import RedemptionHelpCard from './RedemptionHelpCard';
import LightboxModal from './LightboxModal';

export default function RedemptionGuide() {
  const [lightboxImage, setLightboxImage] = useState(null);

  const openLightbox = (img) => setLightboxImage(img);
  const closeLightbox = () => setLightboxImage(null);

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

        {/* Stepper with connecting line */}
        <div className="relative">
          {/* Vertical microchip trace line syncing with color journey */}
          <div className="hidden md:block absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-cyan-400 via-amber-400 to-emerald-400 rounded-full shadow-sm shadow-cyan-400/30" />

          <div className="space-y-14 md:space-y-20">
            {REDEMPTION_STEPS.map((stepData, index) => (
              <RedemptionStepCard
                key={stepData.step}
                stepData={stepData}
                index={index}
                totalSteps={REDEMPTION_STEPS.length}
                onOpenLightbox={openLightbox}
              />
            ))}
          </div>
        </div>

        {/* Support Help Card */}
        <RedemptionHelpCard />
      </div>

      {/* Lightbox Modal */}
      <LightboxModal
        image={lightboxImage}
        onClose={closeLightbox}
      />
    </section>
  );
}
