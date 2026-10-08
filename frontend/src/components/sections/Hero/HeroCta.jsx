import React from 'react';
import { ArrowDown } from 'lucide-react';
import { HERO_CONTENT } from '@/data/heroData';

export default function HeroCta() {
  return (
    <div className="flex items-center justify-center mt-8 sm:mt-12 md:mt-14">
      <a href={HERO_CONTENT.ctaHref} className="inline-flex items-center justify-center gap-2.5 px-7 py-3 sm:px-8 sm:py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#42b4ff] text-[#161d26] hover:bg-[#60c3ff] active:scale-[0.98] transition-colors">
        <span>{HERO_CONTENT.ctaText}</span>
        <ArrowDown className="w-4 h-4" />
      </a>
    </div>
  );
}
