import React from 'react';
import TorchCard from './TorchCard';
import TimelineNode from './TimelineNode';
import { SectionHeader } from '@components/ui';
import { CLOUD_CLUBS_LEGACY } from '@data';

export default function CloudClubsLegacy() {
  const { sectionTitle, sectionSubtitle, description, milestones } = CLOUD_CLUBS_LEGACY;

  return (
    <section id="legado" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="Historia & Raíces"
        title={sectionSubtitle}
        subtitle={description}
      />

      {/* Passing of the Torch Honor Card */}
      <TorchCard />

      {/* Interactive Timeline Container */}
      <div className="relative max-w-5xl mx-auto pt-6">
        {/* Mobile vertical guideline */}
        <div className="absolute left-4 top-6 bottom-6 w-[2px] bg-gradient-to-b from-[#6366f1] via-[#42b4ff] to-transparent md:hidden" />

        <div className="space-y-4 md:space-y-0 relative">
          {milestones.map((milestone, idx) => (
            <TimelineNode
              key={milestone.id}
              milestone={milestone}
              index={idx}
              isLast={idx === milestones.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
