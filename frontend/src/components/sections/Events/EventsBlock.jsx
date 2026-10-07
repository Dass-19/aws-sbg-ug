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
  const badgeBorder = badgeVariant === 'indigo' ? 'border-[#6366f1]/40 text-[#818cf8]' : 'border-[#42b4ff]/40 text-[#42b4ff]';

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-[#111722]/60 border border-[#253241] shadow-lg mb-12">
      {/* Block Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#253241]">
        <div className="flex items-start sm:items-center gap-3.5">
          {Icon && (
            <div className="w-12 h-12 rounded-2xl bg-[#161d26] border border-[#253241] flex items-center justify-center shrink-0 shadow-inner">
              <Icon className="w-6 h-6 text-[#42b4ff]" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0b0f15] border ${badgeBorder}`}>
                {badge}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {subtitle}
            </p>
          </div>
        </div>

        <span className="text-xs font-mono text-slate-400 bg-[#0b0f15] px-3 py-1.5 rounded-lg border border-[#253241] self-start sm:self-center">
          {events.length} Eventos Listados
        </span>
      </div>

      {/* Grid of Events */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((event) => (
          <EventCard key={event.id} event={event} isSupported={isSupported} />
        ))}
      </div>
    </div>
  );
}
