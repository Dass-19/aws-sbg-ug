import React from 'react';
import { Check } from 'lucide-react';

export default function BenefitCard({ perk }) {
  const Icon = perk.icon;

  return (
    <div
      className={`pixel-corners relative rounded-2xl bg-[#161d26] border border-[#253241] p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 shadow-xl hover:border-[#42b4ff]/40 hover:shadow-2xl hover:shadow-[#42b4ff]/10 group`}
    >
      {/* Top accent line */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r ${perk.accentColor || 'from-[#42b4ff] to-[#008be3]'}`}
      />

      {/* Header with Icon & Title */}
      <div>
        <div className="flex items-center gap-3.5 mb-4">
          <div className={`p-2.5 rounded-xl border ${perk.iconBg || 'bg-[#42b4ff]/10 text-[#42b4ff] border-[#42b4ff]/20'} shadow-sm group-hover:scale-110 transition-transform shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
            {perk.title}
          </h3>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5 font-normal">
          {perk.description}
        </p>
      </div>

      {/* Features checklist with SVG icons */}
      <div className="space-y-2.5 pt-4 border-t border-[#253241]">
        <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#94a3b8] uppercase tracking-wider mb-2">
          <span className="w-1.5 h-1.5 bg-[#42b4ff] inline-block" />
          <span>Incluye</span>
        </div>
        {perk.features.map((feature, idx) => (
          <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-200">
            <Check className="w-4 h-4 text-[#42b4ff] shrink-0 mt-0.5" />
            <span className="leading-snug">{feature}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
