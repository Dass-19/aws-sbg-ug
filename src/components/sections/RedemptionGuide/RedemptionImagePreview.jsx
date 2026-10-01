import React from 'react';

export default function RedemptionImagePreview({ image, onOpenLightbox }) {
  return (
    <div
      className="pixel-corners relative rounded-xl overflow-hidden border border-[#253241] shrink-0 w-full md:w-[400px] cursor-pointer group shadow-2xl transition-transform duration-300 hover:scale-[1.02] hover:border-[#42b4ff]/60 snap-center bg-[#0f151e]"
      onClick={() => onOpenLightbox(image)}
    >
      <img
        src={image.src}
        alt={image.alt}
        className="w-full h-auto object-cover"
        loading="lazy"
      />

      {/* Hover Overlay with pixel tech styling */}
      <div className="absolute inset-0 bg-[#42b4ff]/0 group-hover:bg-[#42b4ff]/15 transition-colors duration-300 flex items-center justify-center">
        <span className="opacity-0 group-hover:opacity-100 bg-[#161d26]/90 text-white px-4 py-2 rounded-lg backdrop-blur-sm transition-opacity duration-300 font-medium text-xs sm:text-sm shadow-xl border border-[#42b4ff]/50">
          Ampliar imagen
        </span>
      </div>
    </div>
  );
}
