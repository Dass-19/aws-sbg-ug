import React from 'react';
import HeroBanner from './HeroBanner';
import PerksGrid from './PerksGrid';

export default function Hero() {
  return (
    <section className="relative pt-14 pb-6 md:pt-16 md:pb-8 overflow-hidden bg-gradient-to-b from-[#0b0f15] to-[#0e131c]">
      {/* Background radial glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[350px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-2/3 left-10 w-[350px] h-[300px] bg-amber-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* Main Banner Visual */}
      <HeroBanner />

      {/* Quick Highlights Bar */}
      <PerksGrid />
    </section>
  );
}
