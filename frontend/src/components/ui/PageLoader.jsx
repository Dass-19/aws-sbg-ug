import React from 'react';
import AwsChipIcon from '@/components/icons/AwsChipIcon';

export default function PageLoader() {
  return (
    <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center p-6 animate-in fade-in duration-150">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing spinner ring */}
        <div className="w-14 h-14 rounded-2xl bg-[#42b4ff]/15 animate-spin border border-[#42b4ff]/40 shadow-[0_0_25px_rgba(66,180,255,0.3)]" />
        {/* Inner chip icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <AwsChipIcon className="w-6 h-6 text-[#42b4ff] animate-pulse" />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#42b4ff] animate-ping" />
        <span className="text-xs font-mono uppercase tracking-widest text-slate-400 font-semibold">
          Cargando vista...
        </span>
      </div>
    </div>
  );
}
