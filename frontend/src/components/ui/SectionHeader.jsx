import React from 'react';

/**
 * SectionHeader - Encabezado limpio y unificado para todas las vistas y secciones.
 * Sin badges de chip superiores y con espaciado vertical optimizado sin padding excesivo.
 */
// Color por lenguaje para la línea de código del encabezado usando clases de Tailwind.
const CODE_CLASS_MAP = {
  python: 'text-blue-500',
  js: 'text-amber-500',
  ts: 'text-sky-600',
  java: 'text-orange-500',
  go: 'text-cyan-600',
  rust: 'text-orange-600',
  sql: 'text-emerald-500',
  nosql: 'text-emerald-600',
  bash: 'text-slate-500',
  zsh: 'text-slate-500',
  yaml: 'text-sbg-purple',
  json: 'text-pink-500',
};

const CLI_TOKEN_STYLES = {
  agy: 'text-blue-600 font-semibold',
  claude: 'text-orange-500 font-semibold',
};

function renderCodeLine(text) {
  const parts = text.split(/(\b(?:agy|claude)\b)/g);
  return parts.map((part, idx) =>
    CLI_TOKEN_STYLES[part] ? (
      <span key={idx} className={CLI_TOKEN_STYLES[part]}>
        {part}
      </span>
    ) : (
      part
    )
  );
}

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
  const alignClass =
    align === 'center'
      ? 'text-center mx-auto'
      : align === 'left'
      ? 'text-left'
      : align;
  const isResponsive = typeof align === 'string' && align.includes('md:text-left');
  const marginClass = className.includes('mb-') ? '' : 'mb-6 sm:mb-8';
  const syntaxClass = CODE_CLASS_MAP[code?.lang] || 'text-sbg-blue';

  return (
    <div className={`${alignClass} ${maxWidth} ${marginClass} ${className}`.trim()}>
      {code && (
        <p className="mb-2 font-mono text-[11px] sm:text-xs tracking-tight">
          <span className="text-slate-500 mr-2">{code.lang}</span>
          {(code.lang === 'bash' || code.lang === 'zsh') && code.line.startsWith('$ ') ? (
            <>
              <span className="font-bold text-sbg-blue">$ </span>
              <span className={syntaxClass}>{renderCodeLine(code.line.slice(2))}</span>
            </>
          ) : (
            <span className={syntaxClass}>{renderCodeLine(code.line)}</span>
          )}
        </p>
      )}
      {title && (
        <TitleTag className={`text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight ${titleClassName}`}>
          {title}
        </TitleTag>
      )}
      {subtitle && (
        <p className={`mt-2 text-xs sm:text-sm md:text-[15px] text-slate-600 leading-relaxed max-w-2xl ${align === 'center' ? 'mx-auto' : isResponsive ? 'mx-auto md:mx-0' : ''} ${subtitleClassName}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
