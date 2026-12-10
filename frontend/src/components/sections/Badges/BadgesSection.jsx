import React, { useState } from 'react';
import BadgeCard from './BadgeCard';
import { BADGE_CATEGORIES, INITIAL_BADGES } from '@/data/badgesData';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import { PageHero, LightZone } from '@/components/builder';

export default function BadgesSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredBadges = activeCategory === 'all'
    ? INITIAL_BADGES
    : INITIAL_BADGES.filter((b) => b.category === activeCategory);

  return (
    <div id="badges">
      {/* Banda negra con el glifo de la sección y las pestañas de categoría */}
      <PageHero
        code={{ lang: 'python', line: "credly.get_badges(issuer='AWS Community', status='verified')" }}
        title="Badges obtenidas en la Comunidad"
        subtitle="Insignias oficiales de liderazgo comunitario otorgadas por Amazon Web Services a los líderes y capitanes de nuestra universidad."
        identity={SECTION_IDENTITY.badges}
      >
      {/* Pestañas de categoría */}
      <div role="tablist" aria-label="Categorías de insignias" className="flex items-center gap-2 overflow-x-auto custom-scrollbar">
        {BADGE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 font-mono text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer border ${
                isActive
                  ? 'bg-white text-black border-white'
                  : 'bg-black text-white/70 border-white/30 hover:text-white hover:bg-neutral-900'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
      </PageHero>

      {/* Zona clara: tarjetas de badges separadas para dejar ver los servicios AWS del fondo */}
      <LightZone className="py-10 sm:py-14">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4 sm:px-6">
        {filteredBadges.map((badge, idx) => (
          <BadgeCard key={badge.id} badge={badge} index={idx} />
        ))}
      </div>
      </LightZone>
    </div>
  );
}
