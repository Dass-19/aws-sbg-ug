import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ImageGalleryScroll } from '@components/ui';
import { useInView } from '@/hooks/useInView';

export default function TimelineNode({ milestone, index, totalMilestones, onOpenLightbox }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 4) * 120;

  const Icon = milestone.icon;
  const hasImages = milestone.images?.length > 0;
  const isLast = index === totalMilestones - 1;

  const accentColor = milestone.accentColor || (isLast ? 'text-emerald-600' : 'text-[#0F47AD]');
  const accentBg = milestone.accentBg || (isLast ? 'bg-emerald-50' : 'bg-blue-50');
  const accentBorder = milestone.accentBorder || (isLast ? 'border-emerald-200' : 'border-blue-200');

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`relative flex flex-col md:flex-row gap-6 md:gap-10 items-start group transition-all duration-700 ease-out ${
        isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
      }`}
    >
      {/* Node Number & Icon with interactive hover float */}
      <div className="flex items-center md:items-start gap-4 md:w-16 md:shrink-0 relative z-10">
        <div className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 border ${accentBg} ${accentBorder} shadow-sm bg-white transition-all duration-300 group-hover:scale-110 group-hover:shadow-md group-hover:border-[#0F47AD]/50`}>
          <span className="absolute top-0 left-0 w-6 h-6 grid place-items-center bg-[#0F47AD] text-white font-mono text-[10px] font-semibold transition-transform duration-300 group-hover:scale-110">
            {milestone.step || String(index + 1).padStart(2, '0')}
          </span>
          <Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${accentColor} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`} />
        </div>
      </div>

      {/* Content (Title, Phase & Bullets) */}
      <div className={`${hasImages ? 'md:w-1/3' : 'md:flex-1 max-w-2xl'} pt-1`}>
        <div className={`text-xs sm:text-sm font-bold font-mono tracking-widest ${accentColor} mb-1.5 flex items-center gap-2`}>
          <span>{milestone.phase || `HITO ${milestone.step || index + 1}`}</span>
          {milestone.badge && (
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${milestone.badgeColor || 'border-slate-200 text-slate-500 bg-slate-50'}`}>
              {milestone.badge}
            </span>
          )}
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 leading-snug group-hover:text-[#0F47AD] transition-colors duration-300">
          {milestone.title}
        </h3>

        {milestone.bullets && milestone.bullets.length > 0 ? (
          <ul className="space-y-2.5">
            {milestone.bullets.map((bullet, bIdx) => (
              <li
                key={bIdx}
                className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 leading-relaxed group/item hover:text-slate-900 transition-colors"
              >
                <ChevronRight className={`w-3.5 h-3.5 ${accentColor} shrink-0 mt-1 transition-transform group-hover/item:translate-x-1 duration-200`} />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {milestone.description}
          </p>
        )}
      </div>

      {/* Abstracted Images Gallery */}
      {hasImages && (
        <ImageGalleryScroll
          images={milestone.images}
          onOpenLightbox={onOpenLightbox}
        />
      )}
    </div>
  );
}
