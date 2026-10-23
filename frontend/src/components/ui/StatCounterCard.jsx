import React from 'react';
import { useCountUp } from '@/hooks/useCountUp';

/**
 * StatCounterCard
 * Card interactiva con animación count-up para métricas comunitarias.
 */
export default function StatCounterCard({ value, label, duration = 1600, className = '' }) {
  const { elementRef, displayValue } = useCountUp(value, duration);

  return (
    <div
      ref={elementRef}
      className={`relative p-4 sm:p-5 rounded-xl bg-white border border-slate-200 hover:border-[#0F47AD] shadow-sm hover:shadow-md transition-all duration-300 text-center group overflow-hidden hover:-translate-y-1 cursor-default ${className}`}
    >
      {/* Top accent line */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-[#0F47AD] opacity-40 group-hover:opacity-100 transition-opacity" />
      <div className="relative text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 group-hover:text-[#0F47AD] transition-colors tabular-nums">
        {displayValue}
      </div>
      <div className="relative text-xs sm:text-sm font-medium text-slate-600 mt-1">
        {label}
      </div>
    </div>
  );
}
