import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  ExternalLink, 
  CheckCircle2, 
  Images, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  LayoutGrid,
  Users
} from 'lucide-react';
import { useInView } from '@/hooks/useInView';

export default function EventCard({ event, isSupported = false, index = 0 }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 4) * 100;

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeZoomIndex, setActiveZoomIndex] = useState(null); // null = vista collage, number = vista ampliada
  const activeThumbRef = useRef(null);

  const gallery = event.gallery || [];
  const hasGallery = gallery.length > 0;

  // Auto-scroll al thumbnail activo
  useEffect(() => {
    if (activeZoomIndex !== null && activeThumbRef.current) {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [activeZoomIndex]);

  // Manejo de la tecla Escape y flechas de teclado
  useEffect(() => {
    if (!galleryOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activeZoomIndex !== null) {
          setActiveZoomIndex(null); // Regresa de la foto individual al collage
        } else {
          setGalleryOpen(false); // Cierra el modal de galería
        }
      }

      if (activeZoomIndex !== null) {
        if (e.key === 'ArrowLeft') {
          setActiveZoomIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1));
        } else if (e.key === 'ArrowRight') {
          setActiveZoomIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [galleryOpen, activeZoomIndex, gallery.length]);

  const handleOpenGallery = () => {
    setActiveZoomIndex(null); // Abre en vista collage por defecto
    setGalleryOpen(true);
  };

  const handleCloseModal = () => {
    setGalleryOpen(false);
    setActiveZoomIndex(null);
  };

  const handlePrevPhoto = (e) => {
    e?.stopPropagation();
    setActiveZoomIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1));
  };

  const handleNextPhoto = (e) => {
    e?.stopPropagation();
    setActiveZoomIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0));
  };

  // Asignar clases de grid collage según posición y total de fotos
  const getCollageItemClass = (itemIndex, total) => {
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
  };

  const accent = event.badgeColor?.includes('amber') 
    ? '#f59e0b' 
    : event.badgeColor?.includes('emerald') 
    ? '#10b981' 
    : (event.badgeColor?.includes('purple') || event.badgeColor?.includes('#ad5cff'))
    ? '#ad5cff' 
    : '#0F47AD';

  return (
    <>
      <div 
        ref={ref}
        style={{
          '--accent': accent,
          transitionDelay: `${delayMs}ms`,
        }}
        className={`pixel-corners relative rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-[#0F47AD]/5 hover:-translate-y-1.5 flex flex-col justify-between group overflow-hidden transition-all duration-700 ease-out border-t-[3.5px] ${
          isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.97]'
        }`}
      >
        <div
          className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
          style={{ borderColor: `color-mix(in srgb, ${accent} 40%, transparent)` }}
        />

        {/* Event Cover Image flush at top if present */}
        {event.image && (
          <div 
            className="relative w-full h-48 sm:h-52 overflow-hidden border-b border-slate-200/80 bg-slate-900 group-hover:border-[#0F47AD]/40 transition-colors cursor-pointer"
            onClick={hasGallery ? handleOpenGallery : undefined}
          >
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5">
              <span className="text-xs font-sans font-semibold text-white/95 bg-black/60 px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10 shadow-sm">
                {hasGallery ? `Ver galería (${gallery.length} fotos)` : 'Ver afiche'}
              </span>
              <Maximize2 className="w-4 h-4 text-white" />
            </div>
          </div>
        )}

        <div className="relative flex-1 flex flex-col p-6 sm:p-7">

          {/* Title row with Meetup icon button on the right */}
          <div className="flex items-start justify-between gap-3 -mb-1.5">
            <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0F47AD] transition-colors leading-snug flex-1">
              {event.title}
            </h4>

            {event.link && (
              <a
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl hover:bg-slate-100/80 transition-all group/link hover:scale-110 active:scale-95 shrink-0 -mt-0.5"
                title={event.actionLabel || 'Ver en Meetup'}
                aria-label="Ver en Meetup"
              >
                <img 
                  src="/images/meetup_logo.png" 
                  alt="Meetup" 
                  className="w-7 h-7 sm:w-8 sm:h-8 object-contain transition-transform select-none" 
                />
              </a>
            )}
          </div>

          {/* Support Role if applicable */}
          {isSupported && event.role && (
            <p className="text-xs mt-1.5 mb-1 leading-relaxed">
              <span className="font-bold text-[#0F47AD]">Nuestro rol: </span>
              <span className="font-normal text-slate-900">{event.role}</span>
            </p>
          )}

          {/* Location row under role/title */}
          {event.location && (
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-2 mb-2.5">
              <MapPin className="w-3.5 h-3.5 text-slate-900 shrink-0" />
              {event.locationUrl ? (
                <a
                  href={event.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0F47AD] hover:underline font-mono text-[11.5px] inline-flex items-center gap-1 font-semibold"
                  title="Abrir ubicación en Google Maps"
                >
                  <span>{event.location}</span>
                  <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70" />
                </a>
              ) : (
                <span className="text-slate-600 font-mono text-[11.5px]">{event.location}</span>
              )}
            </div>
          )}

          {/* Meta info: Date, Time, Attendees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 my-1.5 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#0F47AD] shrink-0" />
              <span className="font-medium text-slate-800 font-mono text-[11.5px]">{event.date}</span>
            </div>
            {event.time && (
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#9333ea] shrink-0" />
                <span className="font-mono text-[11.5px] text-slate-700">{event.time}</span>
              </div>
            )}
            {!isSupported && event.attendees ? (
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-mono text-[11.5px] text-slate-700">
                  {event.attendees} asistentes
                </span>
              </div>
            ) : null}
          </div>

          {/* Description */}
          <p className="text-xs sm:text-[13px] text-slate-600 mt-2 mb-4 leading-relaxed">
            {event.description}
          </p>

          {/* Highlights */}
          {event.highlights && (
            <div className="space-y-1.5 mb-2 pt-3 border-t border-slate-100">
              {event.highlights.slice(0, 3).map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F47AD] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Galería / Collage */}
      {galleryOpen && hasGallery && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-200 select-none"
          onClick={handleCloseModal}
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
                  <Images className="w-5 h-5 text-[#0F47AD]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                    {event.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 font-sans">
                    <span>{event.date}</span>
                    <span>•</span>
                    <span className="font-mono text-[11px] text-[#0F47AD] font-semibold">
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-[#0F47AD]/50 text-xs font-mono font-medium text-slate-700 hover:text-[#0F47AD] transition-all cursor-pointer shadow-2xs active:scale-95"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-[#0F47AD]" />
                    <span className="hidden sm:inline">Ver Collage</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCloseModal}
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
                {/* Tech code line subtitle */}
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-mono text-xs text-slate-500 flex items-center gap-2">
                    <span className="text-[#0F47AD] font-bold">aws</span>
                    <span>s3 ls s3://sbg-ug-events/{event.id}/gallery/</span>
                  </p>
                </div>

                <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
                  {gallery.map((item, idx) => {
                    const itemClass = getCollageItemClass(idx, gallery.length);
                    return (
                      <div
                        key={idx}
                        onClick={() => setActiveZoomIndex(idx)}
                        className={`group relative rounded-2xl overflow-hidden border border-slate-200 hover:border-[#0F47AD] bg-slate-900 shadow-sm hover:shadow-xl hover:shadow-[#0F47AD]/10 cursor-pointer transition-all duration-300 hover:-translate-y-1 ${itemClass}`}
                      >
                        <img
                          src={item.image}
                          alt={item.title || `Foto ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 select-none"
                        />

                        {/* Hover Overlay con solo icono de ampliación */}
                        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3.5 pointer-events-none">
                          <div className="w-8 h-8 rounded-xl bg-black/60 text-white flex items-center justify-center backdrop-blur-md border border-white/20 shadow-lg">
                            <Maximize2 className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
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

                  {/* Botones de navegación Anterior / Siguiente */}
                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevPhoto}
                        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/90 hover:bg-[#0F47AD] border border-slate-700 hover:border-[#0F47AD] text-white flex items-center justify-center transition-all cursor-pointer shadow-2xl hover:scale-110 active:scale-95 backdrop-blur-md group/arrow"
                        aria-label="Foto anterior (Flecha izquierda)"
                      >
                        <ChevronLeft className="w-6 h-6 group-hover/arrow:-translate-x-0.5 transition-transform" />
                      </button>

                      <button
                        type="button"
                        onClick={handleNextPhoto}
                        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-900/90 hover:bg-[#0F47AD] border border-slate-700 hover:border-[#0F47AD] text-white flex items-center justify-center transition-all cursor-pointer shadow-2xl hover:scale-110 active:scale-95 backdrop-blur-md group/arrow"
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
                              ? 'border-[#0F47AD] ring-2 ring-[#0F47AD]/50 scale-105 opacity-100 z-10'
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
      )}
    </>
  );
}
