import React from 'react';
import { ArrowDown } from 'lucide-react';

export default function BenefitsCta() {
  return (
    <div className="mt-10 sm:mt-12 text-center">
      <a
        href="#paso-a-paso"
        className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base text-slate-950 bg-gradient-to-r from-cyan-400 via-cyan-300 to-sky-400 hover:from-cyan-300 hover:to-sky-300 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all group"
      >
        <span>Ver el paso a paso de verificación</span>
        <ArrowDown className="w-4 h-4 text-slate-950 group-hover:translate-y-0.5 transition-transform" />
      </a>
    </div>
  );
}
