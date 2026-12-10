import React from 'react';
import { FaqSection } from '@components/sections/Faq';
import { DarkPage, PageHero, LightZone } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Franja negra con el título + zona clara con el acordeón (ADR-011).
export default function FaqPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <PageHero
        code={{ lang: 'python', line: "if tienes_dudas: preguntar()" }}
        title="FAQ"
        subtitle="Reunimos las respuestas a las dudas más comunes que nos hacen los compañeros al iniciar su verificación."
        identity={SECTION_IDENTITY.faq}
      />
      <LightZone>
        <FaqSection />
      </LightZone>
    </DarkPage>
  );
}
