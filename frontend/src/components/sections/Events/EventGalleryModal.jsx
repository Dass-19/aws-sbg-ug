import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Images, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  LayoutGrid 
} from 'lucide-react';
import { useModal } from '@/hooks/useModal';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Asignar clases de grid collage según posición y total de fotos
function getCollageItemClass(itemIndex, total) {
  if (total === 1) return 'col-span-12 h-80 sm:h-96';
  if (total === 2) return 'col-span-12 sm:col-span-6 h-64 sm:h-80';
  if (total === 3) {
    if (itemIndex === 0) return 'col-span-12 sm:col-span-7 sm:row-span-2 h-72 sm:h-96';
    return 'col-span-12 sm:col-span-5 h-44 sm:h-[11.5rem]';
  }
  if (total === 4) {
    if (itemIndex === 0) return 'col-span-12 sm:col-span-8 sm:row-span-2 h-72 sm:h-96';
    if (itemIndex === 1) return 'col-span-12 sm:col-span-4 h-44 sm:h-[11.5rem]';
    return 'col-span-6 sm:col-span-4 h-44 sm:h-[11.5rem]';
  }
  // Para 5 o más fotos (collage estilo Bento variado)
  if (itemIndex === 0) return 'col-span-12 sm:col-span-8 sm:row-span-2 h-72 sm:h-96';
  if (itemIndex === 1) return 'col-span-12 sm:col-span-4 h-44 sm:h-[11.5rem]';
  if (itemIndex === 2) return 'col-span-12 sm:col-span-4 h-44 sm:h-[11.5rem]';
  return 'col-span-6 sm:col-span-4 h-44 sm:h-48';
}

export default function EventGalleryModal({ event, isOpen, onClose, accent = SECTION_IDENTITY.events.color }) {
  const [activeZoomIndex, setActiveZoomIndex] = useState(null);
  const activeThumbRef = useRef(null);

  const gallery = event?.gallery || [];

  // Manejo de scroll-lock y cierre por Escape
  useModal({
    isOpen,
    onClose: () => {
      if (activeZoomIndex !== null) {
        setActiveZoomIndex(null);
      } else {
        onClose();
      }
    },
  });

  // Auto-scroll al thumbnail activo
  useEffect(() => {
    if (activeZoomIndex !== null && activeThumbRef.current) {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeZoomIndex]);

  // Teclas izquierda / derecha en vista Zoom
  useEffect(() => {
    if (!isOpen || activeZoomIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        setActiveZoomIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveZoomIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeZoomIndex, gallery.length]);

  if (!isOpen || gallery.length === 0 || typeof document === 'undefined') return null;

  const handlePrevPhoto = (e) => {
    e?.stopPropagation();
    setActiveZoomIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1));
  };

  const handleNextPhoto = (e) => {
    e?.stopPropagation();
    setActiveZoomIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0));
  };

  // Modal en zona negra (ADR-011): cuadrado, sin sombras ni desenfoques, líneas de 1px.
  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-3 sm:p-6 animate-in fade-in duration-200 motion-reduce:animate-none select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="relative z-10 max-w-5xl w-full max-h-[92vh] bg-black text-white border border-white/25 border-t-4 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 motion-reduce:animate-none"
        style={{ borderTopColor: accent }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del modal */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-black border-b border-white/15 z-10">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 border border-white/25 flex items-center justify-center shrink-0">
              <Images className="w-5 h-5" style={{ color: accent }} />
            </div>
            <div className="min-w-0">
              <h3 className="font-mono font-normal text-sm sm:text-base text-white truncate">
                {event.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2 mt-0.5 font-mono text-[11px] text-white/55 [&>span]:whitespace-nowrap">
                <span>{event.date}</span>
                <span>•</span>
                <span className="text-white">
                  {gallery.length} fotos
                </span>
                {activeZoomIndex !== null && (
                  <>
                    <span>•</span>
                    <span style={{ color: accent }}>
                      Foto {activeZoomIndex + 1} de {gallery.length}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeZoomIndex !== null && (
              <button
                type="button"
                onClick={() => setActiveZoomIndex(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/70 hover:bg-neutral-900 text-xs font-mono text-white transition-colors cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ver Collage</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white text-black hover:bg-builder-green transition-colors cursor-pointer group"
              aria-label="Cerrar modal (Esc)"
              title="Cerrar (Esc)"
            >
              <X className="w-4 h-4 transition-transform group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0" />
              <span className="text-[10px] font-mono hidden sm:inline">ESC</span>
            </button>
          </div>
        </div>

        {/* Contenido: Vista Collage vs Vista Zoom */}
        {activeZoomIndex === null ? (
          /* VISTA COLLAGE / GRID ASIMÉTRICA */
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-black">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-mono text-xs text-white/55 flex items-center gap-2">
                <span className="text-builder-green">aws</span>
                <span>s3 ls s3://sbg-ug-events/{event.id}/gallery/</span>
              </p>
            </div>

            <div className="grid grid-cols-12 gap-2 sm:gap-3">
              {gallery.map((item, idx) => {
                const itemClass = getCollageItemClass(idx, gallery.length);
                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setActiveZoomIndex(idx)}
                    className={`group relative overflow-hidden border border-white/15 hover:border-white bg-neutral-900 cursor-pointer transition-colors text-left ${itemClass}`}
                  >
                    <img
                      src={item.image}
                      alt={item.title || `Foto ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 motion-reduce:transition-none motion-reduce:group-hover:scale-100 select-none"
                    />

                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3.5 pointer-events-none">
                      <div className="w-8 h-8 bg-black text-white flex items-center justify-center border border-white/30">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* VISTA ZOOM INDIVIDUAL CON NAVEGACIÓN */
          <div className="flex-1 flex flex-col bg-black overflow-hidden">
            <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 min-h-[320px] max-h-[64vh]">
              <img
                src={gallery[activeZoomIndex].image}
                alt={gallery[activeZoomIndex].title || event.title}
                className="max-h-[58vh] w-auto max-w-full object-contain select-none animate-in fade-in zoom-in-95 duration-200 motion-reduce:animate-none border border-white/15"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-black hover:bg-white hover:text-black border border-white/70 text-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Foto anterior (Flecha izquierda)"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-black hover:bg-white hover:text-black border border-white/70 text-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Foto siguiente (Flecha derecha)"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            {/* Pie de la vista zoom: selector de miniaturas */}
            {gallery.length > 1 && (
              <div className="bg-black border-t border-white/15 py-2.5 px-3 sm:px-5">
                <div className="flex items-center gap-2 overflow-x-auto py-1 px-1 custom-scrollbar scroll-smooth">
                  {gallery.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      ref={idx === activeZoomIndex ? activeThumbRef : null}
                      onClick={() => setActiveZoomIndex(idx)}
                      className={`w-14 sm:w-16 h-10 sm:h-11 overflow-hidden border-2 transition-opacity shrink-0 cursor-pointer ${
                        idx === activeZoomIndex
                          ? 'opacity-100'
                          : 'border-white/15 opacity-50 hover:opacity-90 hover:border-white/50'
                      }`}
                      style={idx === activeZoomIndex ? { borderColor: accent } : undefined}
                      aria-label={`Ver foto ${idx + 1}`}
                    >
                      <img 
                        src={item.image} 
                        alt={`Thumbnail ${idx + 1}`} 
                        className="w-full h-full object-cover select-none" 
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
