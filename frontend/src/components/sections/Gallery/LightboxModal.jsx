import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Calendar, MapPin, Tag } from 'lucide-react';

export default function LightboxModal({
  items,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}) {
  const currentItem = items[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  if (!currentItem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Main Lightbox Container */}
      <div className="relative z-10 max-w-5xl w-full max-h-[90vh] bg-[#111722] border border-[#253241] rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#0b0f15] border-b border-[#253241]">
          <div className="flex items-center gap-2 text-xs font-mono text-[#42b4ff]">
            <span>Foto {currentIndex + 1} de {items.length}</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">{currentItem.categoryLabel}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#161d26] border border-[#253241] flex items-center justify-center text-slate-300 hover:text-white hover:border-[#42b4ff] transition-colors cursor-pointer"
            aria-label="Cerrar vista previa"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Image Area with Navigation Buttons */}
        <div className="relative flex-1 bg-black/60 flex items-center justify-center overflow-hidden min-h-[300px] max-h-[60vh]">
          <img
            src={currentItem.image}
            alt={currentItem.title}
            className="max-h-[58vh] w-auto max-w-full object-contain mx-auto"
          />

          {/* Navigation Controls */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0b0f15]/80 hover:bg-[#0b0f15] border border-[#253241] hover:border-[#42b4ff] flex items-center justify-center text-white transition-all cursor-pointer shadow-lg"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0b0f15]/80 hover:bg-[#0b0f15] border border-[#253241] hover:border-[#42b4ff] flex items-center justify-center text-white transition-all cursor-pointer shadow-lg"
                aria-label="Foto siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Footer Details */}
        <div className="p-4 sm:p-5 bg-[#0b0f15] border-t border-[#253241]">
          <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">
            {currentItem.title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 mb-3 leading-relaxed">
            {currentItem.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 pt-2 border-t border-[#253241]/60">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#42b4ff]" />
                <span>{currentItem.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#818cf8]" />
                <span>{currentItem.location}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {currentItem.tags?.map((t, i) => (
                <span
                  key={i}
                  className="text-[10px] font-mono text-slate-400 bg-[#161d26] px-2 py-0.5 rounded"
                >
                  #{t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
