import React from 'react';
import { CoreTeamSection } from '@components/sections/CoreTeam';
import { DarkPage } from '@/components/builder';

// Zona negra del rebranding Builder (ADR-011).
export default function TeamPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <CoreTeamSection />
    </DarkPage>
  );
}
