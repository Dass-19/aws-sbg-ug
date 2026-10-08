import React from 'react';

const tint = (accent, pct) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;

export default function PillarCard({ pillar, index = 0 }) {
  const Icon = pillar.icon;
  const accent = pillar.accentColorHex || '#42b4ff';

  return (
    <div
      style={{ '--accent': accent }}
      className="relative p-6 pt-14 rounded-2xl bg-[#141b24] border border-[#253241] overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between group"
    >
      {/* Solid number block */}
      <span
        className="absolute top-0 left-0 w-10 h-10 rounded-tl-2xl grid place-items-center bg-[#42b4ff] font-mono text-xs font-semibold text-[#161d26]"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <div
        className="absolute inset-x-0 top-0 h-36 opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${tint(accent, 15)}, transparent 70%)` }}
      />
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ borderColor: tint(accent, 45) }}
      />

      <div className="relative">
        {/* Icon & Badge Header */}
        <div 
          className="w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300 shadow-md"
          style={{ color: accent, background: tint(accent, 12), borderColor: tint(accent, 30) }}
        >
          <Icon className="w-6 h-6" />
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white mb-2 group-hover:text-white transition-colors leading-snug">
          {pillar.title}
        </h3>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {pillar.description}
        </p>
      </div>

      <div className="relative mt-5 pt-3 border-t border-[#253241]/70 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span 
          className="px-2 py-0.5 rounded-md border text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: accent, background: tint(accent, 10), borderColor: tint(accent, 25) }}
        >
          Pilar Formativo
        </span>
        <span className="font-semibold" style={{ color: accent }}>AWS SBG UG</span>
      </div>
    </div>
  );
}
