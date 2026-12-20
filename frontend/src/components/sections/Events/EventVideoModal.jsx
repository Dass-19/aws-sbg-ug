import React from 'react';
import { createPortal } from 'react-dom';
import { PlayCircle, X, ArrowUpRight } from 'lucide-react';
import { useModal } from '@/hooks/useModal';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Modal de grabación en zona negra (ADR-011): cuadrado, sin sombras, líneas de 1px.
export default function EventVideoModal({ event, isOpen, onClose, accent = SECTION_IDENTITY.events.color }) {
  useModal({ isOpen, onClose });

  if (!isOpen || !event?.videoEmbedUrl || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-3 sm:p-6 animate-in fade-in duration-200 motion-reduce:animate-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Grabación de ${event.title}`}
    >
      <div
        className="relative z-10 max-w-5xl w-full bg-black text-white border border-white/25 border-t-4 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 motion-reduce:animate-none"
        style={{ borderTopColor: accent }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-black border-b border-white/15">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 border border-white/25 flex items-center justify-center shrink-0">
              <PlayCircle className="w-5 h-5" style={{ color: accent }} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-mono font-normal text-sm sm:text-base text-white truncate">
                {event.title}
              </h3>
              <p className="font-mono text-[11px] text-white/55 truncate">
                Grabación · {event.date}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {event.videoUrl && (
              <a
                href={event.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/70 hover:bg-neutral-900 text-xs font-mono text-white transition-colors"
              >
                Abrir en Drive
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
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

        <div className="aspect-video w-full bg-black">
          <iframe
            title={`Grabación · ${event.title}`}
            src={event.videoEmbedUrl}
            className="w-full h-full border-0"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
