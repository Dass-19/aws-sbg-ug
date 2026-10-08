import React from 'react';
import { Award, Sparkles, Terminal, CheckCircle, ExternalLink, User } from 'lucide-react';

const tint = (accent, pct) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;

export default function BadgeCard({ badge }) {
  const accent = badge.id?.includes('gold') 
    ? '#f59e0b' 
    : badge.id?.includes('silver') 
    ? '#94a3b8' 
    : badge.id?.includes('bronze') 
    ? '#d97706' 
    : badge.id?.includes('surge') 
    ? '#f59e0b' 
    : badge.id?.includes('ignite') 
    ? '#f97316' 
    : badge.id?.includes('spark') 
    ? '#38bdf8' 
    : badge.id?.includes('leader') 
    ? '#6366f1' 
    : '#42b4ff';

  const renderIcon = () => {
    switch (badge.badgeIcon) {
      case 'Terminal':
        return <Terminal className="w-6 h-6 text-[#42b4ff]" />;
      case 'Sparkles':
        return <Sparkles className="w-6 h-6 text-[#818cf8]" />;
      default:
        return <Award className="w-6 h-6 text-[#ff9900]" />;
    }
  };

  return (
    <div
      style={{ '--accent': accent }}
      className="relative p-6 rounded-2xl bg-[#141b24] border border-[#253241] shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
    >
      {/* Accent top strip & radial hover glow */}
      <div 
        className="absolute inset-x-0 top-0 h-1" 
        style={{ background: `linear-gradient(90deg, ${accent}, ${tint(accent, 15)})` }} 
      />
      <div
        className="absolute inset-x-0 top-0 h-36 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${tint(accent, 15)}, transparent 70%)` }}
      />
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ borderColor: tint(accent, 45) }}
      />

      <div className="relative">
        {/* Top Era / Category Header */}
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <span 
            className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-md border"
            style={{ color: accent, background: tint(accent, 10), borderColor: tint(accent, 30) }}
          >
            {badge.categoryLabel}
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            {badge.date}
          </span>
        </div>

        {/* Badge Header: Official Credly Image or Icon */}
        <div className="flex items-start gap-4 mb-3">
          {badge.imageUrl ? (
            <div className="w-16 h-16 shrink-0 relative flex items-center justify-center p-1 rounded-2xl bg-[#0f151e] border border-[#253241] group-hover:border-[#42b4ff]/50 transition-colors shadow-md">
              <img
                src={badge.imageUrl}
                alt={badge.title}
                className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-300 select-none"
                loading="lazy"
              />
            </div>
          ) : (
            <div 
              className="w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 group-hover:rotate-3 transition-transform"
              style={{ color: accent, background: tint(accent, 12), borderColor: tint(accent, 30) }}
            >
              {renderIcon()}
            </div>
          )}

          <div className="min-w-0">
            <h4 className="text-base font-bold text-white group-hover:text-white transition-colors leading-snug">
              {badge.title}
            </h4>
            <span className="text-xs font-mono text-[#818cf8] block mt-0.5">
              {badge.issuer}
            </span>
            {badge.earner && (
              <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-1 font-mono">
                <User className="w-3 h-3 text-slate-500" />
                <span>{badge.earner}</span>
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 mt-2 mb-4 leading-relaxed line-clamp-3">
          {badge.description}
        </p>

        {/* Skills Tags */}
        {badge.skills && badge.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {badge.skills.map((skill, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono text-slate-400 bg-[#0f151e] border border-[#253241] px-2 py-0.5 rounded-md"
              >
                #{skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Verified Link */}
      <div className="relative pt-3.5 border-t border-[#253241] flex items-center justify-between mt-auto">
        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
          <CheckCircle className="w-3.5 h-3.5" />
          <span className="text-[11px]">Credly Oficial</span>
        </div>

        {badge.verifyUrl && (
          <a
            href={badge.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f151e] border border-[#253241] hover:border-[#42b4ff] text-xs font-semibold text-white hover:bg-[#42b4ff]/15 transition-all shadow-sm"
          >
            <span>Verificar en Credly</span>
            <ExternalLink className="w-3 h-3 text-[#42b4ff]" />
          </a>
        )}
      </div>
    </div>
  );
}
