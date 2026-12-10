import React, { useState } from 'react';
import TimelineNode from './TimelineNode';
import { CLOUD_CLUBS_LEGACY } from '@data/cloudClubsData';
import { LightboxModal } from '@/components/sections/RedemptionGuide';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import { PageHero, LightZone } from '@/components/builder';

export default function CloudClubsLegacy() {
  const { sectionSubtitle, description, milestones } = CLOUD_CLUBS_LEGACY;
  const [lightboxImage, setLightboxImage] = useState(null);

  return (
    <div id="legado">
      {/* Banda negra con el glifo de la sección */}
      <PageHero
        code={{ lang: 'bash', line: '$ git log --oneline cloud-club-ug' }}
        title={sectionSubtitle}
        subtitle={description}
        identity={SECTION_IDENTITY.legacy}
      />

      {/* Zona clara: hitos separados con aire para dejar ver los servicios AWS del fondo */}
      <LightZone className="py-10 sm:py-14">
        <ol className="space-y-6 sm:space-y-8 px-4 sm:px-6">
          {milestones.map((milestone, idx) => (
            <TimelineNode
              key={milestone.id}
              milestone={milestone}
              index={idx}
              totalMilestones={milestones.length}
              onOpenLightbox={setLightboxImage}
            />
          ))}
        </ol>
      </LightZone>

      {/* Lightbox para fotos del legado */}
      <LightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
