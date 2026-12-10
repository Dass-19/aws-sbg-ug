import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useModal } from '@/hooks/useModal';

export default function LightboxModal({ image, onClose }) {
  useModal({ isOpen: !!image, onClose });

  if (!image || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/90 animate-fadeIn select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Vista ampliada de imagen"
    >
      {/* Close button */}
      <button
        className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 bg-black hover:bg-white hover:text-black border border-white/40 text-white flex items-center justify-center transition-colors z-20 cursor-pointer"
        onClick={onClose}
        aria-label="Cerrar imagen ampliada"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Image container */}
      <div
        className="relative max-w-6xl max-h-[90vh] w-full flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={image.src}
          alt={image.alt}
          className="max-w-full max-h-[85vh] object-contain border border-white/20"
        />
      </div>
    </div>,
    document.body
  );
}
