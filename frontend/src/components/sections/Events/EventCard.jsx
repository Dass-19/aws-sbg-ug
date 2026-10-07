import React from 'react';
import { Calendar, Clock, MapPin, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function EventCard({ event, isSupported = false }) {
  return (
    <div className="p-6 rounded-2xl bg-[#161d26]/80 border border-[#253241] hover:border-[#42b4ff]/50 shadow-md hover:shadow-[0_0_20px_rgba(66,180,255,0.15)] transition-all duration-300 flex flex-col justify-between group">
      <div>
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

      {/* Footer tags and action button */}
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
  );
}
