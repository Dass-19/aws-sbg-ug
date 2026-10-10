import React from 'react';

const tint = (accent, pct) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;

export default function PillarCard({ pillar, index = 0, isVisible = true, delay = 0 }) {
  const Icon = pillar.icon;
  const accent = pillar.accentColorHex || (index % 2 === 0 ? '#0F47AD' : '#9333ea');

  return (
    <div
      style={{
        '--accent': accent,
        transitionDelay: `${delay}ms`,
      }}
      className={`relative p-6 pt-14 rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1.5 flex flex-col justify-between group ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-8 scale-[0.98] pointer-events-none'
      }`}
    >
      {/* Solid number block with subtle hover push */}
      <span
        className="absolute top-0 left-0 w-10 h-10 rounded-tl-2xl rounded-br-xl grid place-items-center bg-[#0F47AD] font-mono text-xs font-semibold text-white shadow-xs group-hover:scale-105 transition-transform duration-300"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <div
        className="absolute inset-x-0 top-0 h-36 opacity-30 group-hover:opacity-60 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${tint(accent, 15)}, transparent 70%)` }}
      />
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ borderColor: tint(accent, 45) }}
      />

      <div className="relative">
        {/* Icon & Badge Header */}
        <div 
          className="w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm"
          style={{ color: accent, background: tint(accent, 12), borderColor: tint(accent, 30) }}
        >
          <Icon className="w-6 h-6" />
        </div>

        <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 group-hover:text-[#0F47AD] transition-colors leading-snug">
          {pillar.title}
        </h3>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {pillar.description}
        </p>
      </div>
    </div>
  );
}
