import React from 'react';
import AwsChipIcon from '@/components/icons/AwsChipIcon';

export default function PageLoader() {
  return (
    <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center p-6 animate-in fade-in duration-150">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing spinner ring */}
        <div className="w-14 h-14 rounded-2xl bg-blue-50 animate-spin border border-blue-300 shadow-[0_0_20px_rgba(15,71,173,0.15)]" />
        {/* Inner chip icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <AwsChipIcon className="w-6 h-6 animate-pulse" />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#0F47AD] animate-ping" />
        <span className="text-xs font-mono uppercase tracking-widest text-slate-500 font-semibold">
          Cargando vista...
        </span>
      </div>
    </div>
  );
}
