import React, { useState } from 'react';
import RedemptionStepCard from './RedemptionStepCard';
import LightboxModal from './LightboxModal';

// One solid accent per timeline (full class strings so Tailwind keeps them).
const ACCENTS = {
  blue: { line: 'bg-sbg-blue/40', block: 'bg-sbg-blue', text: 'text-sbg-blue', tint: 'bg-sbg-blue/10', border: 'border-sbg-blue/30' },
  purple: { line: 'bg-sbg-purple/40', block: 'bg-sbg-purple', text: 'text-sbg-purple', tint: 'bg-sbg-purple/10', border: 'border-sbg-purple/30' },
  orange: { line: 'bg-sbg-orange/40', block: 'bg-sbg-orange', text: 'text-sbg-orange', tint: 'bg-sbg-orange/10', border: 'border-sbg-orange/30' },
};

export default function StepTimeline({ steps, accent = 'blue' }) {
  const colors = ACCENTS[accent] || ACCENTS.blue;
  const [lightboxImage, setLightboxImage] = useState(null);

  return (
    <>
      {/* Stepper with connecting line */}
      <div className="relative">
        {/* Vertical trace line with glowing gradient */}
        <div className="hidden md:block absolute left-8 top-8 bottom-8 w-0.5 rounded-full bg-gradient-to-b from-[#0F47AD] via-purple-400 to-[#0F47AD] opacity-40 shadow-xs" />

        <div className="space-y-14 md:space-y-20">
          {steps.map((stepData, index) => (
            <RedemptionStepCard
              key={stepData.step}
              stepData={stepData}
              index={index}
              accent={colors}
              onOpenLightbox={setLightboxImage}
            />
          ))}
        </div>
      </div>

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </>
  );
}
