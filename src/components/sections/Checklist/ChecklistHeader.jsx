import React from 'react';
import { RotateCcw } from 'lucide-react';

export default function ChecklistHeader({ onReset }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
      <div>
        <h3 className="text-xl sm:text-2xl font-bold text-white">
          Tu Checklist de Verificación
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Te preparamos esta lista para que marques tu avance en orden y desbloquees cada beneficio con nosotros.
        </p>
      </div>

      <button
        onClick={onReset}
        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-lg self-start sm:self-auto transition-colors cursor-pointer"
        title="Reiniciar lista"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Reiniciar</span>
      </button>
    </div>
  );
}
