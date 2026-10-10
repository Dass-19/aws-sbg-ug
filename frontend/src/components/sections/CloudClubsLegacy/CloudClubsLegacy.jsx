import React, { useState } from 'react';
import TimelineNode from './TimelineNode';
import { SectionHeader } from '@components/ui';
import { CLOUD_CLUBS_LEGACY } from '@/data/cloudClubsData';
import LightboxModal from '@/components/sections/RedemptionGuide/LightboxModal';

export default function CloudClubsLegacy() {
  const { sectionSubtitle, description, milestones } = CLOUD_CLUBS_LEGACY;
  const [lightboxImage, setLightboxImage] = useState(null);

  return (
    <section id="legado" className="relative pt-6 sm:pt-8 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/3 -left-20 w-[300px] h-[250px] bg-[#ff9900]/8 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-1/3 -right-20 w-[300px] h-[250px] bg-[#0F47AD]/8 blur-[120px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Historia & Raíces"
        code={{ lang: 'bash', line: "$ git log --oneline cloud-club-ug" }}
        title={sectionSubtitle}
        subtitle={description}
      />

      {/* Timeline con diseño conectado y fluido */}
      <div className="relative max-w-6xl mx-auto mt-8">
        {/* Vertical microchip trace line syncing with color journey */}
        <div className="hidden md:block absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-[#42b4ff]/40 via-[#ad5cff]/40 to-emerald-400/40 rounded-full" />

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
