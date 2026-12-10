import React from 'react';
import { Maximize2 } from 'lucide-react';

export default function RedemptionImagePreview({ image, onOpenLightbox }) {
  return (
    <div
      className="relative overflow-hidden border border-black/15 hover:border-black shrink-0 w-full md:w-[420px] cursor-pointer group transition-colors snap-center bg-black"
      onClick={() => onOpenLightbox(image)}
    >
      <img
        src={image.src}
        alt={image.alt}
        className="w-full h-auto object-cover select-none"
        loading="lazy"
      />

      {/* Capa al pasar el cursor: etiqueta y botón cuadrados */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 motion-reduce:transition-none flex items-end justify-between p-4 pointer-events-none">
        <span className="bg-black text-white px-3.5 py-1.5 font-mono text-xs">
          Ampliar captura
        </span>
        <div className="w-8 h-8 bg-white text-black flex items-center justify-center">
          <Maximize2 className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
