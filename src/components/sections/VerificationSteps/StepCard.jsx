import React from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';

export default function StepCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="pixel-corners relative bg-[#161d26] border border-[#253241] rounded-2xl p-5 sm:p-6 flex flex-col justify-between hover:border-[#42b4ff]/40 hover:bg-[#1a232f] transition-all duration-300 group shadow-xl">
      {/* Micro-pixel corner accent */}
      <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#42b4ff]/20 group-hover:bg-[#42b4ff] transition-colors" />

      <div>
        {/* Step number, Title, and Icon */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-base sm:text-lg font-black font-mono text-[#42b4ff] shrink-0 leading-none">
              {item.step}
            </span>
            <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
              {item.title}
            </h3>
          </div>
          <div className="w-8 h-8 rounded-xl bg-[#42b4ff]/10 text-[#42b4ff] border border-[#42b4ff]/20 shrink-0 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        {/* Content: Bullets with SVG icons */}
        {item.bullets && item.bullets.length > 0 ? (
          <ul className="space-y-2 mb-4">
            {item.bullets.map((bullet, bIdx) => (
              <li key={bIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <ChevronRight className="w-3.5 h-3.5 text-[#42b4ff] shrink-0 mt-1" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : item.description ? (
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
            {item.description}
          </p>
        ) : null}

        {/* Optional Tip */}
        {item.tip && (
          <div className="mt-3 p-2.5 rounded-xl bg-[#0f151e] border border-[#253241] text-xs text-[#60c3ff] leading-relaxed shadow-inner">
            <span className="leading-relaxed">{item.tip}</span>
          </div>
        )}
      </div>

      {/* Optional Action Link */}
      {item.actionText && (
        <div className="mt-4 pt-3.5 border-t border-[#253241]">
          <a
            href={item.actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#42b4ff] hover:text-[#60c3ff] group-hover:translate-x-1 transition-all"
          >
            <span>{item.actionText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
