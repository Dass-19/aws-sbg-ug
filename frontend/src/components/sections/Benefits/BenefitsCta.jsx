import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { Tile } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

export default function BenefitsCta() {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const { color, shape } = SECTION_IDENTITY.rewards;

  return (
    // Franja blanca pegada a la cuadrícula de beneficios, con la figura de la sección Rewards.
    <div
      ref={ref}
      className={`flex items-stretch bg-white border-b border-black/15 transition-all duration-700 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      <div className="w-16 sm:w-20 shrink-0"><Tile color={color} shape={shape} /></div>
      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-8 py-4">
        <p className="font-mono text-xs text-black/45" aria-hidden="true">/rewards/guide</p>
        <Link
          to="/rewards/guide"
          className="inline-flex items-center justify-center gap-2.5 px-5 py-3 w-fit bg-black text-white font-mono text-sm hover:bg-neutral-800 transition-colors group"
        >
          <span>Ver la guía paso a paso</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform motion-reduce:transition-none" />
        </Link>
      </div>
    </div>
  );
}
