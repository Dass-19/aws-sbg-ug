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

// Asignar clases de grid collage según posición y total de fotos
function getCollageItemClass(itemIndex, total) {
  if (total === 1) return 'col-span-12 h-80 sm:h-96';
  if (total === 2) return 'col-span-12 sm:col-span-6 h-64 sm:h-80';
  if (total === 3) {
    if (itemIndex === 0) return 'col-span-12 sm:col-span-7 sm:row-span-2 h-72 sm:h-96';
    return 'col-span-12 sm:col-span-5 h-44 sm:h-46';
  }
  if (total === 4) {
    if (itemIndex === 0) return 'col-span-12 sm:col-span-8 sm:row-span-2 h-72 sm:h-96';
    if (itemIndex === 1) return 'col-span-12 sm:col-span-4 h-44 sm:h-46';
    return 'col-span-6 sm:col-span-4 h-44 sm:h-46';
  }
  // Para 5 o más fotos (collage estilo Bento variado)
  if (itemIndex === 0) return 'col-span-12 sm:col-span-8 sm:row-span-2 h-72 sm:h-96';
  if (itemIndex === 1) return 'col-span-12 sm:col-span-4 h-44 sm:h-46';
  if (itemIndex === 2) return 'col-span-12 sm:col-span-4 h-44 sm:h-46';
  return 'col-span-6 sm:col-span-4 h-44 sm:h-48';
}

export default function EventGalleryModal({ event, isOpen, onClose, accent = '#0F47AD' }) {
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

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-200 select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="relative z-10 max-w-5xl w-full max-h-[92vh] bg-white border border-slate-200 border-t-[3.5px] rounded-3xl overflow-hidden shadow-2xl shadow-slate-950/40 flex flex-col animate-in zoom-in-95 duration-200"
        style={{ borderTopColor: accent }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del Modal */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-slate-100 z-10">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
              <Images className="w-5 h-5 text-sbg-blue" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                {event.title}
              </h3>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 font-sans">
                <span>{event.date}</span>
                <span>•</span>
                <span className="font-mono text-[11px] text-sbg-blue font-semibold">
                  {gallery.length} fotos
                </span>
                {activeZoomIndex !== null && (
                  <>
                    <span>•</span>
                    <span className="font-mono text-[11px] text-amber-700 font-bold">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-sbg-blue/50 text-xs font-mono font-medium text-slate-700 hover:text-sbg-blue transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-sbg-blue" />
                <span className="hidden sm:inline">Ver Collage</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-300 text-slate-600 hover:text-red-600 transition-all cursor-pointer group shadow-2xs active:scale-95"
              aria-label="Cerrar modal (Esc)"
              title="Cerrar (Esc)"
            >
              <X className="w-4 h-4 transition-transform group-hover:rotate-90" />
              <span className="text-[10px] font-mono text-slate-500 group-hover:text-red-600 hidden sm:inline font-bold">ESC</span>
            </button>
          </div>
        </div>

        {/* Contenido: Vista Collage vs Vista Zoom */}
        {activeZoomIndex === null ? (
          /* VISTA COLLAGE / GRID ASIMÉTRICA */
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-slate-50/60">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-mono text-xs text-slate-500 flex items-center gap-2">
                <span className="text-sbg-blue font-bold">aws</span>
                <span>s3 ls s3://sbg-ug-events/{event.id}/gallery/</span>
              </p>
            </div>

            <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
              {gallery.map((item, idx) => {
                const itemClass = getCollageItemClass(idx, gallery.length);
                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setActiveZoomIndex(idx)}
                    className={`group relative rounded-2xl overflow-hidden border border-slate-200 hover:border-sbg-blue bg-slate-900 shadow-sm hover:shadow-xl hover:shadow-sbg-blue/10 cursor-pointer transition-all duration-300 hover:-translate-y-1 text-left ${itemClass}`}
                  >
                    <img
                      src={item.image}
                      alt={item.title || `Foto ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 select-none"
                    />

                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3.5 pointer-events-none">
                      <div className="w-8 h-8 rounded-xl bg-black/60 text-white flex items-center justify-center backdrop-blur-md border border-white/20 shadow-lg">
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
          <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
            <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 min-h-[320px] max-h-[64vh]">
              <img
                src={gallery[activeZoomIndex].image}
                alt={gallery[activeZoomIndex].title || event.title}
                className="max-h-[58vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl select-none animate-in fade-in zoom-in-95 duration-200 border border-slate-800"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/90 hover:bg-sbg-blue border border-slate-700 hover:border-sbg-blue text-white flex items-center justify-center transition-all cursor-pointer shadow-2xl hover:scale-110 active:scale-95 backdrop-blur-md group/arrow"
                    aria-label="Foto anterior (Flecha izquierda)"
                  >
                    <ChevronLeft className="w-6 h-6 group-hover/arrow:-translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/90 hover:bg-sbg-blue border border-slate-700 hover:border-sbg-blue text-white flex items-center justify-center transition-all cursor-pointer shadow-2xl hover:scale-110 active:scale-95 backdrop-blur-md group/arrow"
                    aria-label="Foto siguiente (Flecha derecha)"
                  >
                    <ChevronRight className="w-6 h-6 group-hover/arrow:translate-x-0.5 transition-transform" />
                  </button>
                </>
              )}
            </div>

            {/* Footer de la vista zoom: Selector de Thumbnails */}
            {gallery.length > 1 && (
              <div className="bg-white border-t border-slate-200 py-2.5 px-3 sm:px-5">
                <div className="flex items-center gap-2 overflow-x-auto py-1 px-1 custom-scrollbar scroll-smooth">
                  {gallery.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      ref={idx === activeZoomIndex ? activeThumbRef : null}
                      onClick={() => setActiveZoomIndex(idx)}
                      className={`w-14 sm:w-16 h-10 sm:h-11 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer shadow-2xs ${
                        idx === activeZoomIndex
                          ? 'border-sbg-blue ring-2 ring-sbg-blue/50 scale-105 opacity-100 z-10'
                          : 'border-slate-200 opacity-50 hover:opacity-90 hover:border-slate-400'
                      }`}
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
