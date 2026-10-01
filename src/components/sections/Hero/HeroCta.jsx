import React from 'react';
import { ArrowDown } from 'lucide-react';
import { HERO_CONTENT } from '@/data/heroData';

export default function HeroCta() {
  return (
    <div className="flex items-center justify-center mt-8 sm:mt-12 md:mt-14">
      <a href={HERO_CONTENT.ctaHref} className="btn-gradient-cyan">
        <span>{HERO_CONTENT.ctaText}</span>
        <ArrowDown className="w-4 h-4" />
      </a>
    </div>
  );
}
