import React from 'react';
import { RotateCcw } from 'lucide-react';
import { SectionHeader } from '@/components/ui';

export default function ChecklistHeader({ onReset }) {
  return (
    <div className="mb-6">
      <SectionHeader
        code={{ lang: 'bash', line: "$ ./verificar-progreso.sh --estudiante-ug" }}
        title="Tu Checklist de Verificación"
        subtitle="Te preparamos esta lista para que marques tu avance en orden y desbloquees cada beneficio con nosotros."
        className="mb-4"
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-xs hover:border-slate-300 active:scale-95"
          title="Reiniciar lista"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reiniciar progreso</span>
        </button>
      </div>
    </div>
  );
}
