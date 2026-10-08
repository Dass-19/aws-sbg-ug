import React, { useState } from 'react';
import BadgeCard from './BadgeCard';
import UploadBadgeModal from './UploadBadgeModal';
import { SectionHeader } from '@components/ui';
import { BADGE_CATEGORIES, INITIAL_BADGES } from '@data';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { Plus } from 'lucide-react';

export default function BadgesSection() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customBadges, setCustomBadges] = useLocalStorage('aws-sbg-custom-badges', []);

  // Merge predefined badges with custom uploaded ones
  const allBadges = [...INITIAL_BADGES, ...customBadges];

  const filteredBadges = activeCategory === 'all'
    ? allBadges
    : allBadges.filter((b) => b.category === activeCategory);

  const handleAddBadge = (newBadge) => {
    setCustomBadges((prev) => [newBadge, ...prev]);
  };

  return (
    <section id="badges" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-amber-500/12 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#42b4ff]/12 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute -bottom-10 left-1/3 w-[400px] h-[300px] bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      {/* Header and Add Badge Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <SectionHeader
          align="left"
          title="Badges del AWS Cloud Club & SBG UG"
          subtitle="Insignias oficiales de liderazgo comunitario otorgadas por Amazon Web Services a los líderes y capitanes de nuestra universidad."
          className="mb-0 sm:mb-0"
        />

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-[#0b0f15] font-extrabold text-xs sm:text-sm shadow-[0_0_20px_rgba(66,180,255,0.25)] hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] transition-all cursor-pointer shrink-0 self-start md:self-auto mb-2 md:mb-0"
        >
          <Plus className="w-4 h-4 text-[#0b0f15]" />
          <span>Registrar Nueva Badge</span>
        </button>
      </div>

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
                  ? 'bg-[#42b4ff] text-[#0b0f15] font-bold shadow-[0_0_15px_rgba(66,180,255,0.35)] scale-105'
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

      {/* Upload Badge Modal */}
      <UploadBadgeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddBadge={handleAddBadge}
      />
    </section>
  );
}
