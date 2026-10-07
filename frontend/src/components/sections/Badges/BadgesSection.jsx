import React, { useState } from 'react';
import BadgeCard from './BadgeCard';
import UploadBadgeModal from './UploadBadgeModal';
import { SectionHeader } from '@components/ui';
import { BADGE_CATEGORIES, INITIAL_BADGES } from '@data';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { Award, Plus, Sparkles } from 'lucide-react';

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
    <section id="badges" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header and Add Badge Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161d26] border border-[#42b4ff]/30 text-xs font-mono text-[#42b4ff] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Insignias & Logros</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Badges del AWS Cloud Club & SBG UG
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-2xl">
            Insignias oficiales de liderazgo, certificaciones internacionales y reconocimientos técnicos obtenidos por nuestra comunidad universitaria.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-[#0b0f15] font-extrabold text-xs sm:text-sm shadow-[0_0_20px_rgba(66,180,255,0.25)] hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] transition-all cursor-pointer shrink-0 self-start md:self-auto"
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
                  : 'bg-[#161d26] text-slate-300 hover:text-white border border-[#253241] hover:border-[#42b4ff]/40'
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
