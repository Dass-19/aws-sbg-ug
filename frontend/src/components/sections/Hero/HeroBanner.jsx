import React from 'react';
import HeroHeadline from './HeroHeadline';
import HeroCta from './HeroCta';

export default function HeroBanner() {
  return (
    <div className="relative w-full min-h-[500px] sm:min-h-[540px] md:min-h-[580px] flex flex-col justify-between pt-12 pb-8 px-4 sm:pt-16 sm:pb-10 md:pt-20 md:pb-12 sm:px-6 lg:px-8 overflow-hidden group">
      {/* Background Community SVG Banner */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="/images/community_banner.svg"
          alt="Comunidad AWS Student Builder Group en Universidad de Guayaquil - AWS Community Day Ecuador"
          width="1600"
          height="800"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          className="w-full h-full object-cover object-top opacity-90 sm:opacity-95 filter saturate-[1.18] contrast-[1.06]"
        />

        {/* Edge fades integrating seamlessly with page background */}
        <div className="absolute top-0 left-0 right-0 h-16 sm:h-20 bg-gradient-to-b from-[#070b14] to-transparent pointer-events-none z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-36 sm:h-48 md:h-56 banner-fade-bottom pointer-events-none z-10" />
        <div className="absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-[#070b14] to-transparent pointer-events-none z-10" />
        <div className="absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-[#070b14] to-transparent pointer-events-none z-10" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center max-w-3xl mx-auto px-4 w-full flex flex-col justify-between flex-grow">
        <HeroHeadline />
        <HeroCta />
      </div>
    </div>
  );
}
