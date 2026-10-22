import React from 'react';
import { Sparkles } from 'lucide-react';

export default function ChecklistProgress({ completedCount, totalCount, progressPercent }) {
  return (
    <div className="mb-4 bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm transition-all duration-300 hover:shadow-md">
      <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
        <span className="text-slate-700 font-mono">Progreso del Estudiante</span>
        <span className="text-[#0F47AD] font-mono text-sm font-bold transition-all duration-500">{progressPercent}%</span>
      </div>
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200 p-0.5">
        <div
          className="h-full bg-gradient-to-r from-[#0F47AD] via-blue-500 to-[#0F47AD] bg-[length:200%_100%] animate-gradient rounded-full transition-all duration-700 ease-out shadow-xs"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1.5 flex-wrap">
        <span className="font-mono">{completedCount} de {totalCount} pasos completados</span>
        {progressPercent === 100 && (
          <span className="text-amber-700 font-semibold inline-flex items-center gap-1 animate-bounce">
            — ¡Felicidades! Lograste desbloquear todos los beneficios junto a la comunidad
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          </span>
        )}
      </p>
    </div>
  );
}
