import React from 'react';

/**
 * SectionHeader - Encabezado limpio y unificado para todas las vistas y secciones.
 * Sin badges de chip superiores y con espaciado vertical optimizado sin padding excesivo.
 */
// Color por lenguaje para la línea de código, con la paleta Builder (ADR-011).
// El verde puro no se lee sobre fondo claro: se usa su tono oscuro.
const CODE_CLASS_MAP = {
  python: 'text-builder-blue',
  js: 'text-builder-orange',
  ts: 'text-builder-blue',
  java: 'text-builder-orange',
  go: 'text-builder-blue',
  rust: 'text-builder-orange',
  sql: 'text-builder-greenDark',
  nosql: 'text-builder-greenDark',
  bash: 'text-slate-500',
  zsh: 'text-slate-500',
  yaml: 'text-builder-purple',
  json: 'text-builder-pink',
};

const CLI_TOKEN_STYLES = {
  agy: 'text-builder-blue font-semibold',
  claude: 'text-builder-orange font-semibold',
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
  dark = false, // zona negra (ADR-011)
  codeColor, // si viene, pinta toda la línea de código de ese color (franja de PageHero)
}) {
  const alignClass =
    align === 'center'
      ? 'text-center mx-auto'
      : align === 'left'
      ? 'text-left'
      : align;
  const isResponsive = typeof align === 'string' && align.includes('md:text-left');
  const marginClass = className.includes('mb-') ? '' : 'mb-6 sm:mb-8';
  const syntaxClass = codeColor
    ? ''
    : dark && ['sql', 'nosql'].includes(code?.lang)
      ? 'text-builder-green'
      : dark && ['bash', 'zsh'].includes(code?.lang)
      ? 'text-white/60'
      : CODE_CLASS_MAP[code?.lang] || 'text-builder-blue';

  return (
    <div className={`${alignClass} ${maxWidth} ${marginClass} ${className}`.trim()}>
      {code && (
        <p className="mb-2 font-mono text-[11px] sm:text-xs tracking-tight" style={codeColor ? { color: codeColor } : undefined}>
          <span className={`${dark ? 'text-white/40' : 'text-slate-500'} mr-2`}>{code.lang}</span>
          {(code.lang === 'bash' || code.lang === 'zsh') && code.line.startsWith('$ ') ? (
            <>
              <span className={`font-bold ${codeColor ? '' : 'text-builder-blue'}`}>$ </span>
              <span className={syntaxClass}>{renderCodeLine(code.line.slice(2))}</span>
            </>
          ) : (
            <span className={syntaxClass}>{renderCodeLine(code.line)}</span>
          )}
        </p>
      )}
      {title && (
        <TitleTag className={`font-mono text-2xl sm:text-3xl font-normal ${dark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight ${titleClassName}`}>
          {title}
        </TitleTag>
      )}
      {subtitle && (
        <p className={`mt-2 text-xs sm:text-sm md:text-[15px] ${dark ? 'text-white/65' : 'text-slate-600'} leading-relaxed max-w-2xl ${align === 'center' ? 'mx-auto' : isResponsive ? 'mx-auto md:mx-0' : ''} ${subtitleClassName}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
