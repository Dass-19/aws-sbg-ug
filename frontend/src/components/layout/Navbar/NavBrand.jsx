import React from 'react';
import { AwsChipIcon } from '@/components/icons';

export default function NavBrand() {
  return (
    <a href="#" className="flex items-center gap-2.5 group">
      <div className="relative">
        <AwsChipIcon className="w-8 h-8 rounded-lg bg-slate-900/80 p-1 border border-cyan-500/40 shadow-sm shadow-cyan-500/20 group-hover:scale-105 transition-transform" />
        <div className="absolute -inset-1 bg-cyan-500/20 rounded-lg blur-sm -z-10 group-hover:bg-cyan-500/40 transition-all" />
      </div>
      <div>
        <span className="nav-brand-title">
          AWS Student Builder Group
        </span>
        <p className="nav-brand-subtitle hidden sm:block">
          Universidad de Guayaquil
        </p>
      </div>
    </a>
  );
}
