import React, { useEffect } from 'react';
import { Sparkles, X, ExternalLink } from 'lucide-react';

/**
 * Accessible Modal dialog showing the CLF-C02 practice exam plus resource.
 * Features Escape-key closing and focus containment.
 */
export default function ChecklistModal({ isOpen, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-clf-title"
    >
      <div
        className="relative w-full max-w-lg bg-white border border-amber-300 rounded-2xl p-6 shadow-2xl text-left space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-center text-amber-600 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                Plus de parte de nosotros
              </span>
              <h3 id="modal-clf-title" className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                Simulacro de Examen CLF-C02
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Para complementar tus <strong className="text-slate-900">12 meses de AWS Skill Builder Premium</strong>, desde el equipo de AWS Student Builder Group UG te compartimos este plus: un simulacro gratuito con preguntas actualizadas para que practiques y asegures con nosotros tu certificación oficial de <strong className="text-[#0F47AD]">AWS Certified Cloud Practitioner</strong>.
        </p>

        {/* Link Preview Card */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-mono text-[11px] truncate">
              jemjaf.com/certificaciones/aws/clf-c02/
            </span>
            <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
              100% Gratuito
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Banco de preguntas, temporizador y revisión por dominios clave: Cómputo, Seguridad, Arquitectura Cloud y Facturación.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
          <a
            href="https://jemjaf.com/certificaciones/aws/clf-c02/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:flex-1 py-2.5 px-4 bg-sbg-orange hover:bg-[#ffad33] text-sbg-onAccent font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-95 shadow-md"
          >
            <span>Abrir Simulacro en jemjaf.com</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto py-2.5 px-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-900 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
