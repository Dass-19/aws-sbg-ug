import React from 'react';

/**
 * SectionHeader - Encabezado limpio y unificado para todas las vistas y secciones.
 * Sin badges de chip superiores y con espaciado vertical optimizado sin padding excesivo.
 */
// Color por lenguaje para la línea de código del encabezado (paleta de marca).
const CODE_COLORS = {
  python: '#ff9900',
  js: '#42b4ff',
  sql: '#00e582',
  bash: '#94a3b8',
  yaml: '#ad5cff',
  json: '#ff57e9',
};

export default function SectionHeader({
  code,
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
      {code && (
        <p className="mb-2 font-mono text-[11px] sm:text-xs tracking-tight">
          <span className="text-slate-500 mr-2">{code.lang}</span>
          <span style={{ color: CODE_COLORS[code.lang] || '#42b4ff' }}>{code.line}</span>
        </p>
      )}
      {title && (
        <h2 className={`text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight ${titleClassName}`}>
          {title}
        </h2>
      )}
      {subtitle && (
        <p className={`mt-2 text-xs sm:text-sm md:text-[15px] text-slate-300 leading-relaxed max-w-2xl ${align === 'center' ? 'mx-auto' : ''} ${subtitleClassName}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
