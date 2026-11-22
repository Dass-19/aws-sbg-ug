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
  Ticket
} from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { getAccentStyle } from '@/utils/styleUtils';
import EventGalleryModal from './EventGalleryModal';

export default function EventCard({ event, isSupported = false, index = 0 }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 4) * 100;
  const [galleryOpen, setGalleryOpen] = useState(false);

  const gallery = event.gallery || [];
  const hasGallery = gallery.length > 0;
  const isUpcoming = Boolean(event.isUpcoming);
  const isMeetupLink = Boolean(event.link && /meetup\.com/i.test(event.link));
  const isTicketInLink = Boolean(event.link && /ticketin\.ec/i.test(event.link));
  const linkLabel =
    event.actionLabel ||
    (isMeetupLink ? 'Ver en Meetup' : isTicketInLink ? 'Ver en TicketIn' : 'Ver evento');

  const accent = isUpcoming
    ? '#ff9900'
    : event.badgeColor?.includes('amber') 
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
          ...getAccentStyle(accent),
          transitionDelay: `${delayMs}ms`,
        }}
        className={`pixel-corners relative rounded-2xl bg-white border ${
          isUpcoming 
            ? 'border-amber-400/70 ring-2 ring-amber-400/15 shadow-lg shadow-amber-500/10' 
            : 'border-slate-200 shadow-sm'
        } hover:shadow-xl hover:shadow-sbg-blue/5 hover:-translate-y-1.5 flex flex-col justify-between group overflow-hidden transition-all duration-700 ease-out border-t-[3.5px] ${
          isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.97]'
        }`}
      >
        <div
          className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
          style={{ borderColor: `color-mix(in srgb, ${accent} 40%, transparent)` }}
        />

        {/* Event Cover Image */}
        {event.image && (
          <div 
            className="relative w-full h-48 sm:h-52 overflow-hidden border-b border-slate-200/80 bg-slate-900 group-hover:border-sbg-blue/40 transition-colors cursor-pointer"
            onClick={hasGallery ? () => setGalleryOpen(true) : undefined}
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
          {/* Title row with Meetup icon button */}
          <div className="flex items-start justify-between gap-3 -mb-1.5">
            <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-sbg-blue transition-colors leading-snug flex-1">
              {event.title}
            </h4>

            {event.link && (
              <a
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl hover:bg-slate-100/80 transition-all group/link hover:scale-110 active:scale-95 shrink-0 -mt-0.5"
                title={linkLabel}
                aria-label={linkLabel}
              >
                {isMeetupLink ? (
                  <img 
                    src="/images/meetup_logo.png" 
                    alt="Meetup" 
                    className="w-7 h-7 sm:w-8 sm:h-8 object-contain transition-transform select-none" 
                  />
                ) : isTicketInLink ? (
                  <span
                    className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0d1321] text-[#d4f233] shadow-sm"
                    aria-hidden="true"
                  >
                    <Ticket className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 text-sbg-blue"
                    aria-hidden="true"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </span>
                )}
              </a>
            )}
          </div>

          {/* Support Role if applicable */}
          {isSupported && event.role && (
            <p className="text-xs mt-1.5 mb-1 leading-relaxed">
              <span className="font-bold text-sbg-blue">Nuestro rol: </span>
              <span className="font-normal text-slate-900">{event.role}</span>
            </p>
          )}

          {/* Location row */}
          {event.location && (
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-2 mb-2.5">
              <MapPin className="w-3.5 h-3.5 text-slate-900 shrink-0" />
              {event.locationUrl ? (
                <a
                  href={event.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sbg-blue hover:underline font-mono text-[11.5px] inline-flex items-center gap-1 font-semibold"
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
          <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 my-1.5 p-2.5 rounded-xl border ${
            isUpcoming 
              ? 'bg-amber-50/60 border-amber-200/70' 
              : 'bg-slate-50/70 border-slate-100'
          }`}>
            <div className="flex items-center gap-2">
              <Calendar className={`w-3.5 h-3.5 shrink-0 ${isUpcoming ? 'text-amber-600' : 'text-sbg-blue'}`} />
              <span className="font-medium text-slate-800 font-mono text-[11.5px]">{event.date}</span>
            </div>
            {event.time && (
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-sbg-purple shrink-0" />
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
              {event.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isUpcoming ? 'text-amber-500' : 'text-sbg-blue'}`} />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}

          {/* Call to action button for Upcoming Event */}
          {isUpcoming && event.link && (
            <div className="mt-auto pt-3">
              <a
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueHover text-white font-semibold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
              >
                <span>{event.actionLabel || (isMeetupLink ? 'Registrarse en Meetup' : 'Registrarse en el evento')}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Galería extraído */}
      <EventGalleryModal
        event={event}
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        accent={accent}
      />
    </>
  );
}
