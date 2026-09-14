import React from 'react';

export default function PerkHighlightCard({ perk }) {
  const Icon = perk.icon;

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl bg-slate-900/60 border border-slate-800 ${perk.hoverBorder} transition-colors`}>
      <div className="flex items-center gap-2.5 mb-1.5">
        <div className={`w-7 h-7 rounded-lg ${perk.iconBg} flex items-center justify-center shrink-0`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <h4 className="text-sm font-bold text-white leading-tight">{perk.title}</h4>
      </div>
      <p className="text-xs text-slate-400">{perk.desc}</p>
    </div>
  );
}
