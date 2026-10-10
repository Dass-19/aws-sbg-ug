import React from 'react';

/**
 * SectionHeader - Encabezado limpio y unificado para todas las vistas y secciones.
 * Sin badges de chip superiores y con espaciado vertical optimizado sin padding excesivo.
 */
// Color por lenguaje para la línea de código del encabezado (paleta de marca).
const CODE_COLORS = {
  python: '#3b82f6',
  js: '#eab308',
  ts: '#3178c6',
  java: '#f97316',
  sql: '#00e582',
  nosql: '#10b981',
  bash: '#64748b',
  yaml: '#ad5cff',
  json: '#ff57e9',
};

export default function SectionHeader({
  code,
  title,
  subtitle,
  align = 'center',
  maxWidth = 'max-w-3xl',
  as: TitleTag = 'h2',
  className = '',
  titleClassName = '',
  subtitleClassName = '',
}) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`${alignClass} ${maxWidth} mb-6 sm:mb-8 ${className}`}>
      {code && (
        <p className="mb-2 font-mono text-[11px] sm:text-xs tracking-tight">
          <span className="text-slate-500 mr-2">{code.lang}</span>
          <span style={{ color: CODE_COLORS[code.lang] || '#0F47AD' }}>{code.line}</span>
        </p>
      )}
      {title && (
        <TitleTag className={`text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight ${titleClassName}`}>
          {title}
        </TitleTag>
      )}
      {subtitle && (
        <p className={`mt-2 text-xs sm:text-sm md:text-[15px] text-slate-600 leading-relaxed max-w-2xl ${align === 'center' ? 'mx-auto' : ''} ${subtitleClassName}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
