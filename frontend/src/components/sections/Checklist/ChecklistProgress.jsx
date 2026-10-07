import React from 'react';
import { Sparkles } from 'lucide-react';

export default function ChecklistProgress({ completedCount, totalCount, progressPercent }) {
  return (
    <div className="mb-4 bg-[#0f151e] p-3 rounded-xl border border-[#253241]">
      <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
        <span className="text-slate-300 font-mono">Progreso del Estudiante</span>
        <span className="text-[#42b4ff] font-mono text-sm font-bold">{progressPercent}%</span>
      </div>
      <div className="w-full h-2.5 bg-[#161d26] rounded-full overflow-hidden border border-[#253241]/60">
        <div
          className="h-full bg-gradient-to-r from-[#42b4ff] via-[#38bdf8] to-amber-400 rounded-full transition-all duration-500 shadow-sm shadow-[#42b4ff]/40"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5 flex-wrap">
        <span>{completedCount} de {totalCount} pasos completados</span>
        {progressPercent === 100 && (
          <span className="text-amber-300 font-semibold inline-flex items-center gap-1">
            — ¡Felicidades! Lograste desbloquear todos los beneficios junto a la comunidad
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </span>
        )}
      </p>
    </div>
  );
}
