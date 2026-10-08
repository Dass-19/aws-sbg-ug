import React, { useState } from 'react';
import TorchCard from './TorchCard';
import TimelineNode from './TimelineNode';
import { SectionHeader } from '@components/ui';
import { CLOUD_CLUBS_LEGACY } from '@data';
import LightboxModal from '@/components/sections/RedemptionGuide/LightboxModal';

export default function CloudClubsLegacy() {
  const { sectionSubtitle, description, milestones } = CLOUD_CLUBS_LEGACY;
  const [lightboxImage, setLightboxImage] = useState(null);

  return (
    <section id="legado" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/4 -right-20 w-[500px] h-[350px] bg-indigo-600/15 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 -left-20 w-[450px] h-[350px] bg-[#ff9900]/12 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-1/3 w-[400px] h-[300px] bg-[#42b4ff]/12 blur-[130px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Historia & Raíces"
        title={sectionSubtitle}
        subtitle={description}
      />

      {/* Passing of the Torch Honor Card */}
      <div className="mb-14">
        <TorchCard />
      </div>

      {/* Timeline con el mismo diseño que Verificación */}
      <div className="relative max-w-6xl mx-auto">
        {/* Vertical microchip trace line syncing with color journey */}
        <div className="hidden md:block absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-cyan-400 via-indigo-500 to-emerald-400 rounded-full shadow-sm shadow-cyan-400/30" />

        <div className="space-y-14 md:space-y-20">
          {milestones.map((milestone, idx) => (
            <TimelineNode
              key={milestone.id}
              milestone={milestone}
              index={idx}
              totalMilestones={milestones.length}
              onOpenLightbox={setLightboxImage}
            />
          ))}
        </div>
      </div>

      {/* Lightbox para fotos del legado */}
      <LightboxModal 
        image={lightboxImage} 
        onClose={() => setLightboxImage(null)} 
      />
    </section>
  );
}
