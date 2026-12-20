import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  ExternalLink, 
  CheckCircle2, 
  Maximize2, 
  Users,
  ArrowUpRight,
  Ticket,
  PlayCircle
} from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import EventGalleryModal from './EventGalleryModal';
import EventVideoModal from './EventVideoModal';
import { BUILDER } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Celda blanca de evento en la zona clara (ADR-011): sin redondeos ni sombras, líneas de 1px.
// Acento: naranja Builder para el evento próximo, rosa de la sección para el resto.
const SECTION_ACCENT = SECTION_IDENTITY.events.color;

export default function EventCard({ event, isSupported = false, index = 0 }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 4) * 100;
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  const gallery = event.gallery || [];
  const hasGallery = gallery.length > 0;
  const hasVideo = Boolean(event.videoEmbedUrl);
  const isUpcoming = Boolean(event.isUpcoming);
  const isMeetupLink = Boolean(event.link && /meetup\.com/i.test(event.link));
  const isTicketInLink = Boolean(event.link && /ticketin\.ec/i.test(event.link));
  const linkLabel =
    event.actionLabel ||
    (isMeetupLink ? 'Ver en Meetup' : isTicketInLink ? 'Ver en TicketIn' : 'Ver evento');

  const accent = isUpcoming ? BUILDER.ORANGE : SECTION_ACCENT;

  return (
    <>
      {/* Tarjeta translúcida con borde de 1px sobre el fondo con servicios flotantes */}
      <div className="bg-white/90 backdrop-blur-[1px] border border-black/15 flex flex-col border-t-4" style={{ borderTopColor: accent }}>
        <div
          ref={ref}
          style={{ transitionDelay: `${delayMs}ms` }}
          className={`flex-1 flex flex-col group transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
            isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Portada del evento */}
          {event.image && (
            <div 
              className="relative w-full h-48 sm:h-52 overflow-hidden border-b border-black/15 bg-neutral-900 cursor-pointer"
              onClick={hasGallery ? () => setGalleryOpen(true) : undefined}
            >
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none motion-reduce:group-hover:scale-100 select-none"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5">
                <span className="font-mono text-xs text-white bg-black px-3 py-1.5 border border-white/30">
                  {hasGallery ? `Ver galería (${gallery.length} fotos)` : 'Ver afiche'}
                </span>
                <Maximize2 className="w-4 h-4 text-white" />
              </div>
            </div>
          )}

          <div className="relative flex-1 flex flex-col p-6 sm:p-7">
            {/* Título con el ícono de la plataforma del evento */}
            <div className="flex items-start justify-between gap-3 -mb-1.5">
              <h4 className="font-mono font-normal text-base sm:text-lg text-black leading-snug flex-1 transition-colors group-hover:text-builder-pinkDark">
                {event.title}
              </h4>

              {event.link && (
                <a
                  href={event.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 border border-black/20 hover:border-black transition-colors shrink-0 -mt-0.5"
                  title={linkLabel}
                  aria-label={linkLabel}
                >
                  {isMeetupLink ? (
                    <img 
                      src="/images/meetup_logo.png" 
                      alt="Meetup" 
                      className="w-6 h-6 sm:w-7 sm:h-7 object-contain select-none" 
                    />
                  ) : isTicketInLink ? (
                    <Ticket className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-black" aria-hidden="true" />
                  ) : (
                    <ExternalLink className="w-4 h-4 text-black" aria-hidden="true" />
                  )}
                </a>
              )}
            </div>

            {/* Rol de la comunidad (solo en participación) */}
            {isSupported && event.role && (
              <p className="text-xs mt-1.5 mb-1 leading-relaxed">
                <span className="font-mono text-builder-pinkDark">Nuestro rol: </span>
                <span className="text-black/75">{event.role}</span>
              </p>
            )}

            {/* Ubicación */}
            {event.location && (
              <div className="flex items-center gap-1.5 text-xs text-black/60 mt-2 mb-2.5">
                <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
                {event.locationUrl ? (
                  <a
                    href={event.locationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-black underline underline-offset-4 decoration-black/40 hover:text-builder-pinkDark hover:decoration-current font-mono text-[11.5px] inline-flex items-center gap-1"
                    title="Abrir ubicación en Google Maps"
                  >
                    <span>{event.location}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70" />
                  </a>
                ) : (
                  <span className="text-black/60 font-mono text-[11.5px]">{event.location}</span>
                )}
              </div>
            )}

            {/* Datos: fecha, hora, asistentes (líneas de 1px; la última celda impar ocupa la fila entera) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2 gap-px bg-black/15 border border-black/15 my-1.5 font-mono text-[11.5px]">
              <div className="flex items-center gap-2 bg-white px-3 py-2">
                <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
                <span className="text-black">{event.date}</span>
              </div>
              {event.time && (
                <div className="flex items-center gap-2 bg-white px-3 py-2">
                  <Clock className="w-3.5 h-3.5 text-builder-purple shrink-0" />
                  <span className="text-black/75">{event.time}</span>
                </div>
              )}
              {!isSupported && event.attendees ? (
                <div className="flex items-center gap-2 bg-white px-3 py-2">
                  <Users className="w-3.5 h-3.5 text-builder-greenDark shrink-0" />
                  <span className="text-black/75">
                    {event.attendees} asistentes
                  </span>
                </div>
              ) : null}
            </div>

            {/* Descripción */}
            <p className="text-xs sm:text-[13px] text-black/70 mt-3 mb-4 leading-relaxed">
              {event.description}
            </p>

            {/* Puntos destacados */}
            {event.highlights && (
              <div className="space-y-1.5 mb-2 pt-3 border-t border-black/10">
                {event.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-black/70">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accent }} />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Botón de registro del evento próximo o grabación disponible */}
            {isUpcoming && event.link ? (
              <div className="mt-auto pt-3">
                <a
                  href={event.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-black text-white hover:bg-neutral-800 font-mono text-xs sm:text-sm transition-colors"
                >
                  <span>{event.actionLabel || (isMeetupLink ? 'Registrarse en Meetup' : 'Registrarse en el evento')}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            ) : hasVideo ? (
              <div className="mt-auto pt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-black text-white hover:bg-neutral-800 font-mono text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" style={{ color: accent }} aria-hidden="true" />
                  <span>Ver grabación</span>
                </button>
                {event.videoUrl && (
                  <a
                    href={event.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 border border-black/20 hover:border-black text-black font-mono text-xs transition-colors"
                    title="Abrir grabación en Google Drive"
                    aria-label="Abrir grabación en Google Drive"
                  >
                    <span>Drive</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Modal de galería */}
      <EventGalleryModal
        event={event}
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        accent={accent}
      />

      {/* Modal de grabación */}
      {hasVideo && (
        <EventVideoModal
          event={event}
          isOpen={videoOpen}
          onClose={() => setVideoOpen(false)}
          accent={accent}
        />
      )}
    </>
  );
}
