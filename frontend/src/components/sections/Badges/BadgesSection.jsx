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
    <section id="badges" className="relative pt-6 sm:pt-8 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Single soft ambient glow */}
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#0F47AD]/5 blur-[140px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        as="h1"
        code={{ lang: 'python', line: "credly.get_badges(issuer='AWS Community', status='verified')" }}
        title="Badges obtenidas en la Comunidad"
        subtitle="Insignias oficiales de liderazgo comunitario otorgadas por Amazon Web Services a los líderes y capitanes de nuestra universidad."
        className="mb-8"
      />

      {/* Category Filter Tabs */}
      <div role="tablist" aria-label="Categorías de insignias" className="flex items-center justify-center gap-2 mb-10 overflow-x-auto pb-2 custom-scrollbar">
        {BADGE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-sbg-blue text-white font-bold shadow-sm'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-sbg-blue/40 shadow-xs'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBadges.map((badge, idx) => (
          <BadgeCard key={badge.id} badge={badge} index={idx} />
        ))}
      </div>
    </section>
  );
}
