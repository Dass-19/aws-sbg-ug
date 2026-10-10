import React from 'react';

/**
 * ImageGalleryScroll
 * Componente transversal y reutilizable para galerías de imágenes con scroll horizontal,
 * snap interactivo, soporte pixel-corners y Lightbox modal.
 */
export default function ImageGalleryScroll({
  images = [],
  onOpenLightbox,
  className = '',
  itemClassName = '',
}) {
  if (!images || images.length === 0) return null;

  return (
    <div className={`w-full md:w-auto md:flex-1 overflow-hidden ${className}`}>
      <div
        className={`flex items-start ${
          images.length > 1
            ? 'overflow-x-auto pb-4 snap-x snap-mandatory gap-4 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent'
            : 'gap-4'
        }`}
      >
        {images.map((img, idx) => (
          <div
            key={idx}
            className={`pixel-corners relative rounded-xl overflow-hidden border border-slate-200 shrink-0 w-full sm:w-[360px] md:w-[400px] h-60 sm:h-64 cursor-pointer group shadow-md transition-transform duration-300 hover:scale-[1.02] hover:border-[#0F47AD]/60 snap-center ${itemClassName}`}
            onClick={() => onOpenLightbox && onOpenLightbox(img)}
          >
            <img
              src={img.src}
              alt={img.alt || 'Imagen de la comunidad'}
              className="w-full h-full object-cover select-none"
              loading="lazy"
            />

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-[#0F47AD]/0 group-hover:bg-[#0F47AD]/15 transition-colors duration-300 flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 bg-white/95 text-slate-900 px-4 py-2 rounded-lg backdrop-blur-sm transition-opacity duration-300 font-medium text-xs sm:text-sm shadow-xl border border-slate-200">
                Ampliar foto
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
