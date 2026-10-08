import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function TimelineNode({ milestone, index, totalMilestones, onOpenLightbox }) {
  const Icon = milestone.icon;
  const hasImages = milestone.images?.length > 0;
  const isLast = index === totalMilestones - 1;

  const accentColor = milestone.accentColor || (isLast ? 'text-emerald-400' : 'text-[#42b4ff]');
  const accentBg = milestone.accentBg || (isLast ? 'bg-emerald-500/10' : 'bg-[#42b4ff]/10');
  const accentBorder = milestone.accentBorder || (isLast ? 'border-emerald-500/30' : 'border-[#42b4ff]/30');

  return (
    <div className="relative flex flex-col md:flex-row gap-6 md:gap-10 items-start">
      {/* Node Number & Icon */}
      <div className="flex items-center md:items-start gap-4 md:w-16 md:shrink-0 relative z-10">
        <div className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 border ${accentBg} ${accentBorder} backdrop-blur-sm shadow-xl bg-[#0f151e]`}>
          <span className="absolute top-0 left-0 w-6 h-6 grid place-items-center bg-[#42b4ff] text-[#161d26] font-mono text-[10px] font-semibold">
            {milestone.step || String(index + 1).padStart(2, '0')}
          </span>
          <Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${accentColor}`} />
        </div>
      </div>

      {/* Content (Title, Phase & Bullets) */}
      <div className={`${hasImages ? 'md:w-1/3' : 'md:flex-1 max-w-2xl'} pt-1`}>
        <div className={`text-xs sm:text-sm font-bold font-mono tracking-widest ${accentColor} mb-1.5`}>
          {milestone.phase || `HITO ${milestone.step || index + 1}`}
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-snug">
          {milestone.title}
        </h3>

        {milestone.bullets && milestone.bullets.length > 0 ? (
          <ul className="space-y-2.5">
            {milestone.bullets.map((bullet, bIdx) => (
              <li key={bIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <ChevronRight className={`w-3.5 h-3.5 ${accentColor} shrink-0 mt-1`} />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {milestone.description}
          </p>
        )}

        {milestone.tip && (
          <div className="mt-4 p-3 rounded-xl bg-[#0f151e] border border-[#253241] text-xs sm:text-sm text-[#60c3ff] leading-relaxed">
            {milestone.tip}
          </div>
        )}
      </div>

      {/* Images gallery (Right Column) */}
      {hasImages && (
        <div className="w-full md:w-auto md:flex-1 overflow-hidden">
          <div className="flex gap-4">
            {milestone.images.map((img, imgIdx) => (
              <div
                key={imgIdx}
                className="pixel-corners relative rounded-xl overflow-hidden border border-[#253241] shrink-0 w-full md:w-[400px] cursor-pointer group shadow-2xl transition-transform duration-300 hover:scale-[1.02] hover:border-[#42b4ff]/60 snap-center bg-[#0f151e]"
                onClick={() => onOpenLightbox(img)}
              >
                <img
                  src={img.src}
                  alt={img.alt || milestone.title}
                  className="w-full h-auto object-cover max-h-72 select-none"
                  loading="lazy"
                />

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-[#42b4ff]/0 group-hover:bg-[#42b4ff]/15 transition-colors duration-300 flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 bg-[#161d26]/90 text-white px-4 py-2 rounded-lg backdrop-blur-sm transition-opacity duration-300 font-medium text-xs sm:text-sm shadow-xl border border-[#42b4ff]/50">
                    Ampliar foto
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
