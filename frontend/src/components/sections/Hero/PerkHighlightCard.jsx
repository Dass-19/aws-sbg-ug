import React from 'react';

export default function PerkHighlightCard({ perk }) {
  const Icon = perk.icon;

  return (
    <div className={`pixel-corners relative flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200 ${perk.hoverBorder || 'hover:border-[#0F47AD]/50'} transition-all duration-300 shadow-sm hover:shadow-md hover:bg-slate-50/50 hover:-translate-y-0.5 group`}>
      {/* Micro-pixel accent dot in corner */}
      <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-none bg-[#0F47AD]/30 group-hover:bg-[#0F47AD] transition-colors" />

      <div className={`p-2 rounded-lg border ${perk.iconBg || 'bg-blue-50 text-[#0F47AD] border-blue-200'} shrink-0 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform`}>
        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-slate-900 text-xs sm:text-sm leading-snug">
          {perk.title}
        </p>
        <p className="text-xs text-slate-600 leading-relaxed mt-1 font-normal">
          {perk.desc}
        </p>
      </div>
    </div>
  );
}
