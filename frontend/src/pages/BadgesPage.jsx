import React from 'react';
import { BadgesSection } from '@components/sections/Badges';
import { DarkPage } from '@/components/builder';

// Zona negra del rebranding Builder (ADR-011).
export default function BadgesPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <BadgesSection />
    </DarkPage>
  );
}
