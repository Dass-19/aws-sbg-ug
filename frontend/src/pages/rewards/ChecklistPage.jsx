import React from 'react';
import { InteractiveChecklist } from '@components/sections/Checklist';
import { DarkPage, PageHero, LightZone } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Franja negra con el título + zona clara con el progreso y los pasos (ADR-011).
export default function ChecklistPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <PageHero
        code={{ lang: 'bash', line: "$ ./verificar-progreso.sh --estudiante-ug" }}
        title="Tu Checklist de Verificación"
        subtitle="Te preparamos esta lista para que marques tu avance en orden y desbloquees cada beneficio con nosotros."
        identity={SECTION_IDENTITY.checklist}
      />
      <LightZone>
        <InteractiveChecklist />
      </LightZone>
    </DarkPage>
  );
}
