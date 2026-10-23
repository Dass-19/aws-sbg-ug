import React from 'react';
import { Maximize2 } from 'lucide-react';

export default function RedemptionImagePreview({ image, onOpenLightbox }) {
  return (
    <div
      className="pixel-corners relative rounded-2xl overflow-hidden border border-slate-200 shrink-0 w-full md:w-[420px] cursor-pointer group shadow-sm hover:shadow-xl hover:shadow-[#0F47AD]/10 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#0F47AD]/60 snap-center bg-slate-900"
      onClick={() => onOpenLightbox(image)}
    >
      <img
        src={image.src}
        alt={image.alt}
        className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700 ease-out select-none"
        loading="lazy"
      />

      {/* Hover Overlay with smooth fade & scale */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-between p-4 pointer-events-none">
        <span className="bg-slate-950/80 text-white px-3.5 py-1.5 rounded-xl backdrop-blur-md font-sans text-xs font-semibold shadow-lg border border-white/10 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
          Ampliar captura
        </span>
        <div className="w-8 h-8 rounded-xl bg-white/20 text-white flex items-center justify-center backdrop-blur-md border border-white/30 shadow-md">
          <Maximize2 className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
