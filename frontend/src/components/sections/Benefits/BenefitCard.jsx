import React from 'react';
import { Check } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

// Each perk paints the card with its own accent via the --accent CSS variable.
const tint = (pct) => `color-mix(in srgb, var(--accent) ${pct}%, transparent)`;

export default function BenefitCard({ perk, index }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 3) * 120;
  const Icon = perk.icon;

  return (
    // Spans the 3 subgrid rows of the parent so header, summary and list align across cards.
    <article
      ref={ref}
      style={{ 
        '--accent': perk.accent || '#0F47AD',
        transitionDelay: `${delayMs}ms` 
      }}
      className={`relative lg:row-span-3 grid lg:grid-rows-subgrid gap-0 rounded-2xl bg-white border border-slate-200 overflow-hidden transition-all duration-700 ease-out hover:-translate-y-2 shadow-md hover:shadow-xl hover:shadow-[#0F47AD]/5 group ${
        isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
      }`}
    >
      {/* Solid accent strip, sequence number block and hover border */}
      <div className="absolute inset-x-0 top-0 h-1.5 transition-all duration-300 group-hover:h-2" style={{ background: 'var(--accent)' }} />
      <span className="absolute top-0 left-0 z-10 w-10 h-10 grid place-items-center text-white font-mono text-xs font-bold rounded-br-xl shadow-xs transition-transform duration-300 group-hover:scale-105" style={{ background: 'var(--accent)' }}>
        {String(index + 1).padStart(2, '0')}
      </span>
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ borderColor: tint(45) }}
      />

      {/* Row 1: header */}
      <div className="relative px-6 pt-14 pb-4 flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm"
          style={{ color: 'var(--accent)', background: tint(12), borderColor: tint(30) }}
        >
          <Icon className="w-6 h-6 transition-transform duration-300" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
            {perk.badge}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-[#0F47AD] transition-colors duration-300">{perk.title}</h3>
        </div>
      </div>

      {/* Row 2: description + value */}
      <div className="relative px-6 pb-5">
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">{perk.description}</p>
        <span
          className="inline-flex text-xs font-bold px-3 py-1.5 rounded-lg border shadow-xs transition-transform duration-300 group-hover:scale-105"
          style={{ color: 'var(--accent)', background: tint(10), borderColor: tint(30) }}
        >
          {perk.tag}
        </span>
      </div>

      {/* Row 3: features */}
      <ul className="relative mx-3 mb-3 p-4 space-y-2.5 rounded-xl bg-slate-50/80 border border-slate-200">
        {perk.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-xs text-slate-700 leading-snug group/feat hover:text-slate-950 transition-colors">
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-px transition-transform duration-200 group-hover/feat:scale-110"
              style={{ background: tint(18), color: 'var(--accent)' }}
            >
              <Check className="w-2.5 h-2.5" strokeWidth={3} />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
