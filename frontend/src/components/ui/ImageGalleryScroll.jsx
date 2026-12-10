import React from 'react';

/**
 * ImageGalleryScroll
 * Componente transversal y reutilizable para galerías de imágenes con scroll horizontal,
 * snap interactivo y Lightbox modal. Estilo Builder (ADR-011): cuadrado, marco de 1px, sin sombras.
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
          <button
            type="button"
            key={idx}
            className={`relative text-left overflow-hidden border border-black/15 shrink-0 w-full sm:w-[360px] md:w-[400px] h-60 sm:h-64 cursor-pointer group transition-colors duration-300 hover:border-black snap-center focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${itemClassName}`}
            onClick={() => onOpenLightbox && onOpenLightbox(img)}
            aria-label={img.alt ? `Ampliar foto: ${img.alt}` : 'Ampliar imagen de la comunidad'}
          >
            <img
              src={img.src}
              alt=""
              className="w-full h-full object-cover select-none"
              loading="lazy"
            />

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 bg-white text-black px-4 py-2 transition-opacity duration-300 font-mono text-xs sm:text-sm border border-black">
                Ampliar foto
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
