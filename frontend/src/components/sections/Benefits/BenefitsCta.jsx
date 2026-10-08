import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function BenefitsCta() {
  return (
    <div className="mt-10 sm:mt-12 text-center">
      <Link
        to="/rewards/guide"
        className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base text-[#161d26] bg-[#42b4ff] hover:bg-[#60c3ff] active:scale-[0.98] transition-colors group"
      >
        <span>Ver la guía paso a paso</span>
        <ArrowRight className="w-4 h-4 text-[#161d26] group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
}
