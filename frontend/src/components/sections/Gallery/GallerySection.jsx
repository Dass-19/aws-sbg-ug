import React, { useState } from 'react';
import GalleryGrid from './GalleryGrid';
import LightboxModal from './LightboxModal';
import { SectionHeader } from '@components/ui';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from '@data';

export default function GallerySection() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filteredItems = activeCategory === 'all'
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const handleOpenLightbox = (index) => {
    setLightboxIndex(index);
  };

  const handlePrev = () => {
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
  };

  const handleNext = () => {
    setLightboxIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
  };

  return (
    <section id="galeria" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="Momentos & Memoria"
        title="Galería de la Comunidad"
        subtitle="Recorridos visuales de nuestros talleres en laboratorios FCMF, charlas, ponencias y participación en conferencias nacionales."
      />

      {/* Category Filter Tabs */}
      <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
        {GALLERY_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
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

      {/* Gallery Grid */}
      <GalleryGrid items={filteredItems} onOpenLightbox={handleOpenLightbox} />

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <LightboxModal
          items={filteredItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}
    </section>
  );
}
