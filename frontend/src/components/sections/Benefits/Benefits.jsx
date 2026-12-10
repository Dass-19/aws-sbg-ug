import React from 'react';
import { BENEFITS_DATA } from '@/data/benefitsData';
import BenefitCard from './BenefitCard';
import BenefitsCta from './BenefitsCta';

// Cuerpo de la zona clara: el título vive en el PageHero de RewardsOverviewPage.
export default function Benefits() {
  return (
    <section id="beneficios-detalles" className="pt-10 sm:pt-14 pb-14">
      {/* Tarjetas separadas para dejar ver los servicios AWS del fondo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-4 sm:px-6">
        {BENEFITS_DATA.map((perk, index) => (
          <BenefitCard key={perk.id} perk={perk} index={index} />
        ))}
      </div>

      {/* CTA hacia la guía paso a paso */}
      <BenefitsCta />
    </section>
  );
}
