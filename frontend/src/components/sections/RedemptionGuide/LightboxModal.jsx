import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function LightboxModal({ image, onClose }) {
  useEffect(() => {
    if (!image) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Vista ampliada de imagen"
    >
      {/* Close button */}
      <button
        className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-white rounded-full flex items-center justify-center transition-colors z-10 cursor-pointer shadow-lg"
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
          className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-slate-800"
        />
      </div>
    </div>
  );
}
