import React from 'react';
import { HERO_CONTENT, HERO_PERKS } from '@/data/heroData';
import PerkHighlightCard from './PerkHighlightCard';

export default function PerksGrid() {
  return (
    <div id="beneficios" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 text-center scroll-mt-20">
      {/* Status Badge with pixel chip styling */}
      <div className="sbg-chip-badge mb-5">
        <span className="w-1.5 h-1.5 bg-[#42b4ff] rounded-none animate-pulse" />
        <span>{HERO_CONTENT.statusBadge}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 text-left">
        {HERO_PERKS.map((perk) => (
          <PerkHighlightCard key={perk.id} perk={perk} />
        ))}
      </div>
    </div>
  );
}
