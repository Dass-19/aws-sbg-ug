import React from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, ExternalLink } from 'lucide-react';
import { useModal } from '@/hooks/useModal';

/**
 * Accessible Modal dialog showing the CLF-C02 practice exam plus resource.
 * Features Escape-key closing and focus containment.
 */
export default function ChecklistModal({ isOpen, onClose }) {
  useModal({ isOpen, onClose });

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 transition-all duration-300 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-clf-title"
    >
      <div
        className="relative w-full max-w-lg bg-white border border-black p-6 text-left space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-builder-orange flex items-center justify-center text-black shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-builder-orangeDark px-2 py-0.5 border border-builder-orange">
                Plus de parte de nosotros
              </span>
              <h3 id="modal-clf-title" className="font-mono font-normal text-base sm:text-lg text-black mt-1">
                Simulacro de Examen CLF-C02
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-white border border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
          Para complementar tus <strong className="text-black">12 meses de AWS Skill Builder Premium</strong>, desde el equipo de AWS Student Builder Group UG te compartimos este plus: un simulacro gratuito con preguntas actualizadas para que practiques y asegures con nosotros tu certificación oficial de <strong className="text-builder-blueDark">AWS Certified Cloud Practitioner</strong>.
        </p>

        {/* Link Preview Card */}
        <div className="p-3.5 bg-builder-paper border border-black/15 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-black/70 font-mono text-[11px] truncate">
              jemjaf.com/certificaciones/aws/clf-c02/
            </span>
            <span className="font-mono text-[10px] text-black bg-builder-green px-2 py-0.5 shrink-0">
              100% Gratuito
            </span>
          </div>
          <p className="text-xs text-black/55">
            Banco de preguntas, temporizador y revisión por dominios clave: Cómputo, Seguridad, Arquitectura Cloud y Facturación.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
          <a
            href="https://jemjaf.com/certificaciones/aws/clf-c02/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:flex-1 py-2.5 px-4 bg-black hover:bg-neutral-800 text-white font-mono text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Abrir Simulacro en jemjaf.com</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto py-2.5 px-4 bg-white hover:bg-black border border-black text-black hover:text-white font-mono text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
