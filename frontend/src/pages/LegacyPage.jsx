import React from 'react';
import { CloudClubsLegacy } from '@components/sections/CloudClubsLegacy';
import { DarkPage } from '@/components/builder';

// Zona negra del rebranding Builder (ADR-011).
export default function LegacyPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <CloudClubsLegacy />
    </DarkPage>
  );
}
