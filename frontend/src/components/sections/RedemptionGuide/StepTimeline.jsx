import React, { useState } from 'react';
import RedemptionStepCard from './RedemptionStepCard';
import LightboxModal from './LightboxModal';

export default function StepTimeline({ steps }) {
  const [lightboxImage, setLightboxImage] = useState(null);

  return (
    <>
      {/* Stepper with connecting line */}
      <div className="relative">
        {/* Vertical microchip trace line syncing with color journey */}
        <div className="hidden md:block absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-cyan-400 via-amber-400 to-emerald-400 rounded-full shadow-sm shadow-cyan-400/30" />

        <div className="space-y-14 md:space-y-20">
          {steps.map((stepData, index) => (
            <RedemptionStepCard
              key={stepData.step}
              stepData={stepData}
              index={index}
              totalSteps={steps.length}
              onOpenLightbox={setLightboxImage}
            />
          ))}
        </div>
      </div>

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </>
  );
}
