import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';

export default function ChecklistProgress({ completedCount, totalCount, progressPercent, onReset }) {
  const canReset = completedCount >= 1;

  return (
    <div className="bg-white px-6 sm:px-10 py-5 border-y border-black/15">
      <div className="flex justify-between items-center text-xs mb-1.5">
        <span className="text-black font-mono">Progreso del Estudiante</span>
        <span className="text-black font-mono text-sm tabular-nums">{progressPercent}%</span>
      </div>

      {/* Barra cuadrada: relleno verde de la sección Rewards */}
      <div
        className="w-full h-3 bg-builder-paper border border-black/15"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progreso del checklist"
      >
        <div
          className="h-full bg-builder-green transition-all duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
        <p className="text-[11px] text-black/55 flex items-center gap-1.5 flex-wrap">
          <span className="font-mono">{completedCount} de {totalCount} pasos completados</span>
          {progressPercent === 100 && (
            <span className="text-builder-greenDark font-semibold inline-flex items-center gap-1 animate-bounce motion-reduce:animate-none">
              — ¡Felicidades! Lograste desbloquear todos los beneficios junto a la comunidad
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            </span>
          )}
        </p>

        {canReset && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-black bg-white hover:bg-black hover:text-white border border-black px-2.5 py-1 transition-colors cursor-pointer"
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
