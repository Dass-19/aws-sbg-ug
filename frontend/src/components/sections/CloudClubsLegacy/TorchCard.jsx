import React from 'react';
import { Flame, Shield } from 'lucide-react';
import { CLOUD_CLUBS_LEGACY } from '@/data/cloudClubsData';

export default function TorchCard() {
  const { torchMessage } = CLOUD_CLUBS_LEGACY;

  return (
    <div className="relative p-6 sm:p-8 rounded-2xl bg-[#141b24] border border-[#253241] shadow-2xl overflow-hidden mb-14 group">
      {/* Top accent strip */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#ad5cff]" />
      <div
        className="absolute inset-x-0 top-0 h-48 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at top left, rgba(173,92,255,0.2), transparent 70%)' }}
      />
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border-[#ad5cff]/40"
      />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#ad5cff]/15 border border-[#ad5cff]/40 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300">
            <Flame className="w-7 h-7 text-[#ad5cff] animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ad5cff] px-2.5 py-0.5 rounded-md bg-[#ad5cff]/15 border border-[#ad5cff]/30">
                {torchMessage.leaderRole}
              </span>
              <span className="text-xs text-slate-400">· Homenaje & Legado</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              {torchMessage.title}
            </h3>

            <p className="mt-2.5 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {torchMessage.summary}
            </p>
          </div>
        </div>

        <div className="hidden lg:flex flex-col items-center justify-center p-3.5 rounded-xl bg-[#0f151e] border border-[#253241] shrink-0 text-center min-w-[170px] shadow-md">
          <Shield className="w-6 h-6 text-[#42b4ff] mb-1" />
          <span className="text-[11px] font-mono text-slate-200 font-bold uppercase">
            Continuidad UG
          </span>
          <span className="text-[10px] text-slate-400">Pasión Builder</span>
        </div>
      </div>
    </div>
  );
}
