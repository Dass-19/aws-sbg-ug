import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function BenefitsCta() {
  return (
    <div className="mt-10 sm:mt-12 text-center">
      <Link
        to="/rewards/verificacion"
        className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base text-slate-950 bg-gradient-to-r from-[#42b4ff] via-sky-300 to-[#6366f1] hover:brightness-110 shadow-xl shadow-[#42b4ff]/25 hover:shadow-[#42b4ff]/40 hover:scale-[1.02] active:scale-[0.98] transition-all group"
      >
        <span>Ver el paso a paso de verificación</span>
        <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
}
