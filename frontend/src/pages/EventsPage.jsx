import React from 'react';
import { EventsSection } from '@components/sections/Events';
import { DarkPage } from '@/components/builder';

// Zona negra (ADR-011): DarkPage pinta el lienzo negro y los íconos flotantes.
export default function EventsPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <EventsSection />
    </DarkPage>
  );
}
