import React from 'react';
import HeroBanner from './HeroBanner';
import PerksGrid from './PerksGrid';

export default function Hero() {
  return (
    <section className="relative pt-14 pb-6 md:pt-16 md:pb-8 overflow-hidden bg-gradient-to-b from-[#0b0f15]/70 to-[#0e131c]/70">
      {/* Main Banner Visual */}
      <HeroBanner />

      {/* Quick Highlights Bar */}
      <PerksGrid />
    </section>
  );
}
