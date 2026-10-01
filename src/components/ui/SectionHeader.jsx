import React from 'react';

export default function SectionHeader({
  badge,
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
    <div className={`${alignClass} ${maxWidth} mb-8 sm:mb-12 ${className}`}>
      {badge && (
        <div className="sbg-chip-badge mb-3">
          <span className="w-1.5 h-1.5 bg-[#42b4ff] rounded-none shrink-0" />
          <span>{badge}</span>
        </div>
      )}
      {title && (
        <h2 className={`text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight ${titleClassName}`}>
          {title}
        </h2>
      )}
      {subtitle && (
        <p className={`mt-2.5 text-xs sm:text-sm md:text-[15px] text-slate-300 leading-relaxed max-w-2xl mx-auto ${subtitleClassName}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

