import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const VARIANT_CONFIGS = {
  blue: {
    borderHover: 'hover:border-[#0F47AD]/60',
    iconBg: 'bg-blue-50',
    iconBorder: 'border-blue-200',
    iconColor: 'text-[#0F47AD]',
    titleHover: 'group-hover:text-[#0F47AD]',
    footerColor: 'text-[#0F47AD]',
    footerBorder: 'border-slate-100',
  },
  purple: {
    borderHover: 'hover:border-[#9333ea]/60',
    iconBg: 'bg-purple-50',
    iconBorder: 'border-purple-200',
    iconColor: 'text-[#9333ea]',
    titleHover: 'group-hover:text-[#9333ea]',
    footerColor: 'text-[#9333ea]',
    footerBorder: 'border-purple-100',
  },
};

export default function EcosystemCard({
  to,
  title,
  description,
  actionText = 'Conocer más',
  icon: Icon,
  variant = 'blue',
  isVisible = true,
  delay = 0,
  className = '',
}) {
  const styles = VARIANT_CONFIGS[variant] || VARIANT_CONFIGS.blue;

  return (
    <Link
      to={to}
      style={{
        transitionDelay: `${delay}ms`,
      }}
      className={`group p-6 rounded-2xl bg-white border border-slate-200 ${styles.borderHover} shadow-sm hover:shadow-md transition-all duration-700 ease-out flex flex-col justify-between ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-8 scale-[0.98] pointer-events-none'
      } ${className}`}
    >
      <div>
        <div
          className={`w-12 h-12 rounded-xl ${styles.iconBg} border ${styles.iconBorder} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
        >
          {Icon && <Icon className={`w-6 h-6 ${styles.iconColor}`} />}
        </div>
        <h3
          className={`text-xl font-bold text-slate-900 ${styles.titleHover} transition-colors mb-2`}
        >
          {title}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">
          {description}
        </p>
      </div>
      <div
        className={`flex items-center gap-2 text-xs font-mono font-semibold ${styles.footerColor} pt-4 border-t ${styles.footerBorder}`}
      >
        <span>{actionText}</span>
        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}
