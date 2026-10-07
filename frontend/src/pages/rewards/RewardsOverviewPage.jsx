import React from 'react';
import { Hero } from '@components/sections/Hero';
import { Benefits } from '@components/sections/Benefits';

export default function RewardsOverviewPage() {
  return (
    <div className="animate-in fade-in duration-200">
      <Hero />
      <Benefits />
    </div>
  );
}
