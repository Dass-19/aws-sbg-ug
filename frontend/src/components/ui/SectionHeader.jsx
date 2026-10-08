import React from 'react';

/**
 * SectionHeader - Encabezado limpio y unificado para todas las vistas y secciones.
 * Sin badges de chip superiores y con espaciado vertical optimizado sin padding excesivo.
 */
export default function SectionHeader({
  title,
  subtitle,
  align = 'center',
  maxWidth = 'max-w-3xl',
  className = '',
  titleClassName = '',
  subtitleClassName = '',
}) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`${alignClass} ${maxWidth} mb-6 sm:mb-8 ${className}`}>
      {title && (
        <h2 className={`text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight ${titleClassName}`}>
          {title}
        </h2>
      )}
      {subtitle && (
        <p className={`mt-2 text-xs sm:text-sm md:text-[15px] text-slate-300 leading-relaxed max-w-2xl mx-auto ${subtitleClassName}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
