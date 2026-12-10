import React, { useState } from 'react';
import RedemptionStepCard from './RedemptionStepCard';
import LightboxModal from './LightboxModal';

// Un color Builder por línea de pasos (clases completas para que Tailwind las conserve).
// fill = relleno (cuadro del ícono, marcadores); text = tono oscuro, legible sobre blanco.
const ACCENTS = {
  blue: { fill: 'bg-builder-blue', text: 'text-builder-blueDark', edge: 'border-l-builder-blue' },
  purple: { fill: 'bg-builder-purple', text: 'text-builder-purpleDark', edge: 'border-l-builder-purple' },
  orange: { fill: 'bg-builder-orange', text: 'text-builder-orangeDark', edge: 'border-l-builder-orange' },
};

export default function StepTimeline({ steps, accent = 'blue' }) {
  const colors = ACCENTS[accent] || ACCENTS.blue;
  const [lightboxImage, setLightboxImage] = useState(null);

  return (
    <>
      {/* Cada paso separado con aire para dejar ver los servicios AWS del fondo.
          grid-cols-1 (minmax(0,1fr)) impide que la galería horizontal ensanche la columna. */}
      <ol className="grid grid-cols-1 gap-6 px-4 sm:px-6">
        {steps.map((stepData, index) => (
          <li key={stepData.step} className="bg-white/90 backdrop-blur-[1px] border border-black/15">
            <RedemptionStepCard
              stepData={stepData}
              index={index}
              accent={colors}
              onOpenLightbox={setLightboxImage}
            />
          </li>
        ))}
      </ol>

      <LightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </>
  );
}
