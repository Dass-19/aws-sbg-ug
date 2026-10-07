import React from 'react';

export default function PillarCard({ pillar }) {
  const Icon = pillar.icon;

  return (
    <div
      className={`p-6 rounded-2xl bg-[#161d26]/80 border ${pillar.borderColor} hover:border-[#42b4ff]/50 shadow-md ${pillar.glow} transition-all duration-300 flex flex-col justify-between group`}
    >
      <div>
        {/* Icon & Badge Header */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1c2430] to-[#0b0f15] border border-[#253241] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
          <Icon className={`w-6 h-6 ${pillar.accentColor}`} />
        </div>

        <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#42b4ff] transition-colors">
          {pillar.title}
        </h3>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {pillar.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-[#253241]/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>Pilar Formativo</span>
        <span className={pillar.accentColor}>AWS SBG UG</span>
      </div>
    </div>
  );
}
