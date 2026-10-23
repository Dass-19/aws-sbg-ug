import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';

export default function ChecklistProgress({ completedCount, totalCount, progressPercent, onReset }) {
  const canReset = completedCount >= 1;

  return (
    <div className="mb-4 bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-sm transition-all duration-300 hover:shadow-md">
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

      <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
        <p className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
          <span className="font-mono">{completedCount} de {totalCount} pasos completados</span>
          {progressPercent === 100 && (
            <span className="text-amber-700 font-semibold inline-flex items-center gap-1 animate-bounce">
              — ¡Felicidades! Lograste desbloquear todos los beneficios junto a la comunidad
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            </span>
          )}
        </p>

        {canReset && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg transition-all cursor-pointer hover:border-slate-300 active:scale-95"
            title="Reiniciar lista"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reiniciar progreso</span>
          </button>
        )}
      </div>
    </div>
  );
}
