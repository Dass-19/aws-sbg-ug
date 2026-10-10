import React from 'react';
import EventCard from './EventCard';

export default function EventsBlock({
  badge,
  badgeVariant = 'sky',
  title,
  subtitle,
  icon: Icon,
  events,
  isSupported = false,
}) {
  const badgeBorder = badgeVariant === 'purple' ? 'border-[#ad5cff]/40 text-[#ad5cff]' : 'border-[#0F47AD]/30 text-[#0F47AD]';

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm mb-12">
      {/* Block Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div className="flex items-start sm:items-center gap-3.5">
          {Icon && (
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 shadow-xs">
              <Icon className="w-6 h-6 text-[#0F47AD]" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-50 border ${badgeBorder}`}>
                {badge}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {subtitle}
            </p>
          </div>
        </div>

        <span className="text-xs font-mono text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-center">
          {events.length} Eventos Listados
        </span>
      </div>

      {/* Grid of Events */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((event, idx) => (
          <EventCard key={event.id} event={event} isSupported={isSupported} index={idx} />
        ))}
      </div>
    </div>
  );
}
