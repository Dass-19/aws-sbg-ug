import React from 'react';
import { BUILDER } from '@/components/builder';

// Color Builder por pilar (ADR-011): marcador sólido con el ícono en negro.
const PILLAR_COLORS = [BUILDER.BLUE, BUILDER.PURPLE, BUILDER.GREEN, BUILDER.ORANGE];

export default function PillarCard({ pillar, index = 0, isVisible = true, delay = 0 }) {
  const Icon = pillar.icon;
  const color = PILLAR_COLORS[index % PILLAR_COLORS.length];

  return (
    <div
      style={{ transitionDelay: `${delay}ms` }}
      className={`group bg-white flex flex-col transition-all duration-700 ease-out motion-reduce:transition-none ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 motion-reduce:translate-y-0 pointer-events-none'
      }`}
    >
      {/* Número del pilar + ícono en la esquina */}
      <div className="flex items-start justify-between border-b border-black/10">
        <span className="px-6 pt-5 font-mono text-xs text-black/45">{String(index + 1).padStart(2, '0')}</span>
        <span
          className="w-12 h-12 grid place-items-center transition-all duration-300 group-hover:w-16 motion-reduce:transition-none"
          style={{ backgroundColor: color }}
        >
          <Icon className="w-5 h-5 text-black" aria-hidden="true" />
        </span>
      </div>

      <div className="p-6 flex flex-col gap-2">
        <h3 className="font-mono font-normal text-lg text-black leading-snug">{pillar.title}</h3>
        <p className="text-sm text-black/65 leading-relaxed">{pillar.description}</p>
      </div>
    </div>
  );
}
