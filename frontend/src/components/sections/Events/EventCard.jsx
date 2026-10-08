import React, { useState, useEffect } from 'react';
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
  LayoutGrid
} from 'lucide-react';

export default function EventCard({ event, isSupported = false }) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeZoomIndex, setActiveZoomIndex] = useState(null); // null = vista collage, number = vista ampliada

  const gallery = event.gallery || [];
  const hasGallery = gallery.length > 0;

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
  const getCollageItemClass = (index, total) => {
    if (total === 1) return 'col-span-12 h-80 sm:h-96';
    if (total === 2) return 'col-span-12 sm:col-span-6 h-64 sm:h-80';
    if (total === 3) {
      if (index === 0) return 'col-span-12 sm:col-span-7 sm:row-span-2 h-72 sm:h-96';
      return 'col-span-12 sm:col-span-5 h-44 sm:h-46';
    }
    if (total === 4) {
      if (index === 0) return 'col-span-12 sm:col-span-8 sm:row-span-2 h-72 sm:h-96';
      if (index === 1) return 'col-span-12 sm:col-span-4 h-44 sm:h-46';
      return 'col-span-6 sm:col-span-4 h-44 sm:h-46';
    }
    // Para 5 o más fotos (collage estilo Bento variado)
    if (index === 0) return 'col-span-12 sm:col-span-8 sm:row-span-2 h-72 sm:h-96';
    if (index === 1) return 'col-span-12 sm:col-span-4 h-44 sm:h-46';
    if (index === 2) return 'col-span-12 sm:col-span-4 h-44 sm:h-46';
    return 'col-span-6 sm:col-span-4 h-44 sm:h-48';
  };

  const accent = event.badgeColor?.includes('amber') 
    ? '#f59e0b' 
    : event.badgeColor?.includes('emerald') 
    ? '#10b981' 
    : event.badgeColor?.includes('purple') 
    ? '#a855f7' 
    : '#42b4ff';

  return (
    <>
      <div 
        style={{ '--accent': accent }}
        className="relative p-6 rounded-2xl bg-[#141b24] border border-[#253241] shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
      >
        {/* Accent top strip & radial hover glow */}
        <div 
          className="absolute inset-x-0 top-0 h-1" 
          style={{ background: `linear-gradient(90deg, ${accent}, color-mix(in srgb, ${accent} 15%, transparent))` }} 
        />
        <div
          className="absolute inset-x-0 top-0 h-36 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
          style={{ background: `radial-gradient(ellipse at top left, color-mix(in srgb, ${accent} 15%, transparent), transparent 70%)` }}
        />
        <div
          className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
          style={{ borderColor: `color-mix(in srgb, ${accent} 45%, transparent)` }}
        />

        <div className="relative">
          {/* Header Badges & Modality */}
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${event.badgeColor}`}>
              {event.badge}
            </span>
            <div className="flex items-center gap-1.5">
              {event.attendees && (
                <span className="text-[10.5px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded">
                  👥 {event.attendees} asistentes
                </span>
              )}
              <span className="text-[11px] font-mono text-slate-400 bg-[#0b0f15] px-2 py-0.5 rounded border border-[#253241]">
                {event.modality}
              </span>
            </div>
          </div>

          {/* Title */}
          <h4 className="text-base sm:text-lg font-bold text-white mb-2 group-hover:text-[#42b4ff] transition-colors leading-snug">
            {event.title}
          </h4>

          {/* Support Role if applicable */}
          {isSupported && event.role && (
            <div className="mb-3 text-xs font-mono text-[#818cf8] bg-[#6366f1]/10 px-2.5 py-1 rounded-md border border-[#6366f1]/20">
              Rol UG: {event.role}
            </div>
          )}

          {/* Meta info: Date, Time, Location */}
          <div className="space-y-1.5 text-xs text-slate-300 my-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#42b4ff] shrink-0" />
              <span>{event.date}</span>
            </div>
            {event.time && (
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#818cf8] shrink-0" />
                <span>{event.time}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-300 mt-2 mb-4 leading-relaxed">
            {event.description}
          </p>

          {/* Highlights */}
          {event.highlights && (
            <div className="space-y-1.5 mb-4 pt-3 border-t border-[#253241]/60">
              {event.highlights.slice(0, 3).map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#42b4ff] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer tags and action buttons */}
        <div className="pt-4 border-t border-[#253241] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {event.tags.map((tag, i) => (
              <span
                key={i}
                className="text-[10px] font-mono text-slate-400 bg-[#0b0f15] px-2 py-0.5 rounded"
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Botón Ver Galería / Collage */}
            {hasGallery && (
              <button
                type="button"
                onClick={handleOpenGallery}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161d26] border border-[#42b4ff]/40 hover:border-[#42b4ff] text-xs font-semibold text-[#42b4ff] hover:bg-[#42b4ff]/15 transition-all cursor-pointer shadow-sm group/btn"
                title="Abrir collage y galería del evento (Esc para cerrar)"
              >
                <Images className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                <span>Fotos ({gallery.length})</span>
              </button>
            )}

            {/* Enlace al evento externo */}
            <a
              href={event.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1c2430] border border-[#253241] hover:border-[#42b4ff] text-xs font-semibold text-white hover:bg-[#42b4ff]/10 transition-all shrink-0"
            >
              <span>{event.actionLabel || 'Ver Evento'}</span>
              <ExternalLink className="w-3 h-3 text-[#42b4ff]" />
            </a>
          </div>
        </div>
      </div>

      {/* Modal de Galería / Collage */}
      {galleryOpen && hasGallery && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={handleCloseModal}
          role="dialog"
          aria-modal="true"
        >
          <div 
            className="relative z-10 max-w-5xl w-full max-h-[92vh] bg-[#0e141f] border border-[#253241] rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del Modal */}
            <div className="flex items-center justify-between px-5 py-4 bg-[#080c14] border-b border-[#253241]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-[#42b4ff]/10 border border-[#42b4ff]/30 text-[#42b4ff] shrink-0">
                  {activeZoomIndex === null ? <LayoutGrid className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-white truncate">
                    {event.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                    <span className="text-[#42b4ff]">{gallery.length} fotos</span>
                    <span>•</span>
                    <span>{event.date}</span>
                    {activeZoomIndex !== null && (
                      <>
                        <span>•</span>
                        <span className="text-amber-300 font-bold">Foto {activeZoomIndex + 1} de {gallery.length}</span>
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
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#161d26] border border-[#253241] text-xs font-mono text-slate-300 hover:text-white hover:border-[#42b4ff]/50 transition-colors cursor-pointer"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-[#42b4ff]" />
                    <span>Ver Collage</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#161d26] border border-[#253241] text-slate-300 hover:text-white hover:border-[#42b4ff] hover:bg-[#42b4ff]/10 transition-colors cursor-pointer group"
                  aria-label="Cerrar modal (Esc)"
                  title="Cerrar (Esc)"
                >
                  <X className="w-4 h-4 text-slate-400 group-hover:text-[#42b4ff]" />
                  <span className="text-[10px] font-mono text-slate-400 group-hover:text-slate-200 hidden sm:inline">ESC</span>
                </button>
              </div>
            </div>

            {/* Contenido: Vista Collage vs Vista Zoom */}
            {activeZoomIndex === null ? (
              /* VISTA COLLAGE / GRID ASIMÉTRICA */
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-gradient-to-b from-[#0b0f15] to-[#0e141f]">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs text-slate-400 font-mono">
                    Haz clic sobre cualquier fotografía para expandirla en alta resolución:
                  </p>
                </div>

                <div className="grid grid-cols-12 gap-3 sm:gap-4">
                  {gallery.map((item, idx) => {
                    const itemClass = getCollageItemClass(idx, gallery.length);
                    return (
                      <div
                        key={idx}
                        onClick={() => setActiveZoomIndex(idx)}
                        className={`group relative rounded-2xl overflow-hidden border border-[#253241] hover:border-[#42b4ff]/70 bg-[#161d26] shadow-md hover:shadow-2xl hover:shadow-[#42b4ff]/15 cursor-pointer transition-all duration-300 hover:-translate-y-1 ${itemClass}`}
                      >
                        <img
                          src={item.image}
                          alt={item.title || `Foto ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none"
                        />

                        {/* Overlay con gradiente y caption */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-90 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3.5 sm:p-4">
                          <div className="flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              {item.title && (
                                <h4 className="text-xs sm:text-sm font-bold text-white leading-tight truncate drop-shadow-md">
                                  {item.title}
                                </h4>
                              )}
                              {item.caption && (
                                <p className="text-[11px] text-slate-300 line-clamp-2 mt-0.5 leading-snug drop-shadow">
                                  {item.caption}
                                </p>
                              )}
                            </div>

                            <div className="w-8 h-8 rounded-xl bg-[#0b0f15]/80 border border-white/20 group-hover:border-[#42b4ff] group-hover:bg-[#42b4ff] group-hover:text-[#0b0f15] text-white flex items-center justify-center shrink-0 transition-colors shadow-lg">
                              <Maximize2 className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* VISTA ZOOM INDIVIDUAL CON NAVEGACIÓN */
              <div className="flex-1 flex flex-col bg-black/90 overflow-hidden">
                <div className="relative flex-1 flex items-center justify-center p-3 sm:p-6 min-h-[300px] max-h-[62vh]">
                  <img
                    src={gallery[activeZoomIndex].image}
                    alt={gallery[activeZoomIndex].title || event.title}
                    className="max-h-[58vh] w-auto max-w-full object-contain rounded-xl shadow-2xl select-none"
                  />

                  {/* Botones de navegación Anterior / Siguiente */}
                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevPhoto}
                        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0b0f15]/80 hover:bg-[#161d26] border border-[#253241] hover:border-[#42b4ff] text-white flex items-center justify-center transition-all cursor-pointer shadow-xl active:scale-95"
                        aria-label="Foto anterior (Flecha izquierda)"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>

                      <button
                        type="button"
                        onClick={handleNextPhoto}
                        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0b0f15]/80 hover:bg-[#161d26] border border-[#253241] hover:border-[#42b4ff] text-white flex items-center justify-center transition-all cursor-pointer shadow-xl active:scale-95"
                        aria-label="Foto siguiente (Flecha derecha)"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </div>

                {/* Footer de la vista zoom */}
                <div className="p-4 sm:p-5 bg-[#080c14] border-t border-[#253241] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    {gallery[activeZoomIndex].title && (
                      <h4 className="text-sm sm:text-base font-bold text-white mb-0.5">
                        {gallery[activeZoomIndex].title}
                      </h4>
                    )}
                    {gallery[activeZoomIndex].caption && (
                      <p className="text-xs text-slate-300">
                        {gallery[activeZoomIndex].caption}
                      </p>
                    )}
                  </div>

                  {/* Selector de Thumbnails */}
                  {gallery.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 shrink-0">
                      {gallery.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveZoomIndex(idx)}
                          className={`w-12 h-9 rounded-lg overflow-hidden border transition-all shrink-0 cursor-pointer ${
                            idx === activeZoomIndex
                              ? 'border-[#42b4ff] ring-2 ring-[#42b4ff]/50 scale-105 opacity-100'
                              : 'border-[#253241] opacity-50 hover:opacity-100'
                          }`}
                        >
                          <img src={item.image} alt="thumbnail" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
