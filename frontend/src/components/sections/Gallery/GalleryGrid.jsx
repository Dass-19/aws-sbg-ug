import React from 'react';
import { ZoomIn, Calendar, MapPin } from 'lucide-react';

export default function GalleryGrid({ items, onOpenLightbox }) {
  if (items.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-[#161d26]/40 border border-[#253241]">
        <p className="text-sm text-slate-400">
          No hay fotos disponibles para esta categoría en este momento.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item, index) => (
        <div
          key={item.id}
          onClick={() => onOpenLightbox(index)}
          className="group relative rounded-2xl overflow-hidden bg-[#161d26] border border-[#253241] hover:border-[#42b4ff]/60 shadow-lg hover:shadow-[0_0_25px_rgba(66,180,255,0.2)] transition-all duration-300 cursor-pointer flex flex-col"
        >
          {/* Image Container with Hover Zoom */}
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0f15]">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f15] via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

            {/* Hover Icon Pill */}
            <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-[#0b0f15]/80 backdrop-blur-md border border-[#253241] group-hover:border-[#42b4ff] flex items-center justify-center text-slate-300 group-hover:text-[#42b4ff] opacity-0 group-hover:opacity-100 transition-all duration-200">
              <ZoomIn className="w-4 h-4" />
            </div>

            {/* Category Tag on Image */}
            <div className="absolute bottom-3 left-3">
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0b0f15]/90 border border-[#42b4ff]/30 text-[#42b4ff] backdrop-blur-md">
                {item.categoryLabel}
              </span>
            </div>
          </div>

          {/* Info Card Content */}
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
            <div>
              <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-[#42b4ff] transition-colors line-clamp-1 mb-1.5">
                {item.title}
              </h4>
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#253241]/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-[#42b4ff]" />
                <span>{item.date}</span>
              </div>
              <span className="text-slate-500 truncate max-w-[120px]">
                {item.location}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
