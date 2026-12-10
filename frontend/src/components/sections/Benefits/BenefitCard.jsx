import React from 'react';
import { Check } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { BUILDER } from '@/components/builder';

/**
 * Celda blanca de beneficio (zona clara, ADR-011). El color del beneficio solo pinta
 * rellenos (cuadro del ícono, marcadores): el texto siempre es negro para que se lea.
 */
export default function BenefitCard({ perk, index }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 3) * 120;
  const Icon = perk.icon;
  const accent = perk.accent || BUILDER.GREEN;

  return (
    // Ocupa las 3 filas del subgrid del padre para alinear cabecera, resumen y lista entre tarjetas.
    <article
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`group bg-white/90 backdrop-blur-[1px] border border-black/15 lg:row-span-3 grid lg:grid-rows-subgrid gap-0 transition-all duration-700 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      {/* Fila 1: etiqueta de ruta + cuadro de color con el ícono, y el título */}
      <div className="flex flex-col">
        <div className="flex items-start justify-between border-b border-black/10">
          <p className="px-6 pt-5 font-mono text-xs text-black/45">
            {String(index + 1).padStart(2, '0')} / {perk.id}
          </p>
          <div
            className="w-14 aspect-square grid place-items-center text-black transition-all duration-300 group-hover:w-20 motion-reduce:transition-none"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          >
            <Icon className="w-6 h-6" />
          </div>
        </div>
        <h3 className="px-6 pt-6 pb-3 font-mono font-normal text-lg sm:text-xl text-black leading-snug">{perk.title}</h3>
      </div>

      {/* Fila 2: descripción + valor */}
      <div className="px-6 pb-6">
        <p className="text-sm text-black/65 leading-relaxed mb-4">{perk.description}</p>
        <span className="inline-flex items-center gap-2 font-mono text-xs px-2.5 py-1.5 border border-black text-black">
          <span className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: accent }} aria-hidden="true" />
          {perk.tag}
        </span>
      </div>

      {/* Fila 3: lo que incluye */}
      <ul className="px-6 py-5 space-y-2.5 border-t border-black/10">
        {perk.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-black/75 leading-snug">
            <span className="w-4 h-4 grid place-items-center shrink-0 mt-px text-black" style={{ backgroundColor: accent }} aria-hidden="true">
              <Check className="w-3 h-3" strokeWidth={3} />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
