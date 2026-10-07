import React from 'react';

export default function TimelineNode({ milestone, index, isLast }) {
  const Icon = milestone.icon;
  const isEven = index % 2 === 0;

  return (
    <div className="relative flex flex-col md:flex-row items-start group">
      {/* Central Cyber Node / Badge */}
      <div className="hidden md:flex flex-col items-center absolute left-1/2 -translate-x-1/2 top-0 bottom-0 z-20">
        <div className="w-10 h-10 rounded-full bg-[#0b0f15] border-2 border-[#6366f1] group-hover:border-[#42b4ff] flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)] group-hover:shadow-[0_0_20px_rgba(66,180,255,0.6)] group-hover:scale-110 transition-all duration-300">
          <Icon className="w-5 h-5 text-[#818cf8] group-hover:text-[#42b4ff] transition-colors" />
        </div>
        {!isLast && (
          <div className="w-[2px] flex-1 bg-gradient-to-b from-[#6366f1]/60 via-[#42b4ff]/40 to-[#6366f1]/20 my-2" />
        )}
      </div>

      {/* Card Content (Alternating Left / Right on Desktop) */}
      <div
        className={`w-full md:w-[45%] mb-8 md:mb-12 ${
          isEven ? 'md:mr-auto md:text-right' : 'md:ml-auto md:text-left'
        }`}
      >
        <div
          className={`p-6 rounded-2xl bg-[#161d26]/85 border ${milestone.accentColor} ${milestone.glow} transition-all duration-300 group-hover:border-[#42b4ff]/60`}
        >
          {/* Node Header on mobile */}
          <div className={`flex items-center gap-2.5 mb-2.5 ${isEven ? 'md:justify-end' : 'md:justify-start'}`}>
            <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${milestone.badgeColor}`}>
              {milestone.badge}
            </span>
            <span className="text-xs font-mono text-slate-400 font-semibold">
              {milestone.year}
            </span>
          </div>

          <h4 className="text-base sm:text-lg font-bold text-white group-hover:text-[#42b4ff] transition-colors">
            {milestone.title}
          </h4>

          <p className="text-xs font-mono text-[#818cf8] mt-1 mb-2">
            {milestone.subtitle}
          </p>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {milestone.description}
          </p>
        </div>
      </div>
    </div>
  );
}
