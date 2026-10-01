import React from 'react';
import { Check } from 'lucide-react';

// Each perk paints the card with its own accent via the --accent CSS variable.
const tint = (pct) => `color-mix(in srgb, var(--accent) ${pct}%, transparent)`;

export default function BenefitCard({ perk, index }) {
  const Icon = perk.icon;

  return (
    // Spans the 3 subgrid rows of the parent so header, summary and list align across cards.
    <article
      style={{ '--accent': perk.accent || '#42b4ff' }}
      className="relative lg:row-span-3 grid lg:grid-rows-subgrid gap-0 rounded-2xl bg-[#141b24] border border-[#253241] overflow-hidden transition-all duration-300 hover:-translate-y-1.5 shadow-xl group"
    >
      {/* Accent strip, top glow and hover border */}
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, var(--accent), ${tint(15)})` }} />
      <div
        className="absolute inset-x-0 top-0 h-40 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${tint(16)}, transparent 70%)` }}
      />
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ borderColor: tint(45) }}
      />

      {/* Row 1: header */}
      <div className="relative px-6 pt-7 pb-4 flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:rotate-3 transition-transform"
          style={{ color: 'var(--accent)', background: tint(12), borderColor: tint(30) }}
        >
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
            {String(index + 1).padStart(2, '0')} · {perk.badge}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">{perk.title}</h3>
        </div>
      </div>

      {/* Row 2: description + value */}
      <div className="relative px-6 pb-5">
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">{perk.description}</p>
        <span
          className="inline-flex text-xs font-bold px-3 py-1.5 rounded-lg border"
          style={{ color: 'var(--accent)', background: tint(10), borderColor: tint(30) }}
        >
          {perk.tag}
        </span>
      </div>

      {/* Row 3: features */}
      <ul className="relative mx-3 mb-3 p-4 space-y-2.5 rounded-xl bg-[#0f151e]/80 border border-[#253241]">
        {perk.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-xs text-slate-200 leading-snug">
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-px"
              style={{ background: tint(18), color: 'var(--accent)' }}
            >
              <Check className="w-2.5 h-2.5" strokeWidth={3} />
            </span>
            {feature}
          </li>
        ))}
      </ul>
    </article>
  );
}
