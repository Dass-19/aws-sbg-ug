import React, { useState } from 'react';
import BadgeCard from './BadgeCard';
import { SectionHeader } from '@components/ui';
import { BADGE_CATEGORIES, INITIAL_BADGES } from '@/data/badgesData';

export default function BadgesSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredBadges = activeCategory === 'all'
    ? INITIAL_BADGES
    : INITIAL_BADGES.filter((b) => b.category === activeCategory);

  return (
    <section id="badges" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Single soft ambient glow */}
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#42b4ff]/12 blur-[140px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        align="left"
        code={{ lang: 'json', line: "{ \"badges\": [\"Spark\", \"Ignite\", \"Surge\"] }" }}
        title="Badges del AWS Cloud Club & SBG UG"
        subtitle="Insignias oficiales de liderazgo comunitario otorgadas por Amazon Web Services a los líderes y capitanes de nuestra universidad."
        className="mb-8"
      />

      {/* Category Filter Tabs */}
      <div className="flex items-center justify-start sm:justify-center gap-2 mb-10 overflow-x-auto pb-2 custom-scrollbar">
        {BADGE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#42b4ff] text-[#161d26] font-bold'
                  : 'bg-[#141b24] text-slate-300 hover:text-white border border-[#253241] hover:border-[#42b4ff]/40'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBadges.map((badge) => (
          <BadgeCard key={badge.id} badge={badge} />
        ))}
      </div>
    </section>
  );
}
