import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

export default function BenefitsCta() {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <div 
      ref={ref}
      className={`mt-10 sm:mt-12 text-center transition-all duration-700 ease-out ${
        isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-95'
      }`}
    >
      <Link
        to="/rewards/guide"
        className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base text-white bg-[#0F47AD] hover:bg-[#0c398a] active:scale-[0.98] transition-all duration-300 shadow-md hover:shadow-xl hover:shadow-[#0F47AD]/20 hover:-translate-y-0.5 group"
      >
        <span>Ver la guía paso a paso</span>
        <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1.5 transition-transform duration-300" />
      </Link>
    </div>
  );
}
