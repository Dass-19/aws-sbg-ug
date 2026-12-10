import React from 'react';
import { Benefits } from '@components/sections/Benefits';
import { DarkPage, PageHero, LightZone } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Franja negra con el título + zona clara de lectura con los beneficios (ADR-011).
export default function RewardsOverviewPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <PageHero
        code={{ lang: 'js', line: "const rewards = await builderCenter.unlock();" }}
        title="¿Qué recompensas te ayudamos a desbloquear?"
        subtitle={
          <>
            Desde el grupo organizamos esta guía para que no te pierdas ningún beneficio. A medida que actives tu perfil y sumes badges en <span className="text-builder-greenDark font-semibold">AWS Builder Center</span>, vas a conseguir estos 3 grandes premios:
          </>
        }
        identity={SECTION_IDENTITY.rewards}
      />
      <LightZone>
        <Benefits />
      </LightZone>
    </DarkPage>
  );
}
