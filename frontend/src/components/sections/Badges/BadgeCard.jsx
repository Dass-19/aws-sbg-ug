import React from 'react';
import { Award, Sparkles, Terminal, ExternalLink, User, Calendar } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { tint } from '@/utils/styleUtils';

export default function BadgeCard({ badge, index = 0 }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 6) * 100;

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
    ? '#ad5cff' 
    : '#42b4ff';

  const renderIcon = () => {
    switch (badge.badgeIcon) {
      case 'Terminal':
        return <Terminal className="w-6 h-6 text-[#42b4ff]" />;
      case 'Sparkles':
        return <Sparkles className="w-6 h-6 text-[#ad5cff]" />;
      default:
        return <Award className="w-6 h-6 text-[#ff9900]" />;
    }
  };

  return (
    <div
      ref={ref}
      style={{
        '--accent': accent,
        transitionDelay: `${delayMs}ms`,
      }}
      className={`pixel-corners relative p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:shadow-sbg-blue/5 hover:-translate-y-1.5 flex flex-col justify-between group overflow-hidden transition-all duration-700 ease-out ${
        isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.97]'
      }`}
    >
      {/* Solid accent top strip with smooth glow */}
      <div 
        className="absolute inset-x-0 top-0 h-[3px]" 
        style={{ background: accent }} 
      />
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ borderColor: tint(accent, 40) }}
      />

      <div className="relative flex-1 flex flex-col">
        {/* Top Header: Badge Title Centered */}
        <div className="mb-3.5 min-h-[44px] flex items-center justify-center text-center">
          <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-sbg-blue transition-colors leading-snug line-clamp-2">
            {badge.title}
          </h4>
        </div>

        {/* Badge Visual + Key Metadata Side-by-Side */}
        <div className="flex items-center gap-3.5 mb-4 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 group-hover:border-slate-300/80 transition-colors">
          {badge.imageUrl ? (
            <div className="w-16 h-16 sm:w-18 sm:h-18 shrink-0 relative flex items-center justify-center p-0.5">
              <img
                src={badge.imageUrl}
                alt={badge.title}
                className="w-full h-full object-contain filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300 select-none"
                loading="lazy"
              />
            </div>
          ) : (
            <div 
              className="w-16 h-16 sm:w-18 sm:h-18 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:rotate-3 transition-transform"
              style={{ color: accent }}
            >
              {renderIcon()}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-1.5">
            {badge.earner && (
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-xs sm:text-[13px] font-bold text-slate-900 tracking-tight">
                  {badge.earner}
                </span>
              </div>
            )}
            {badge.date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-[11px] sm:text-xs font-mono text-slate-600 font-medium">
                  {badge.date}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 mb-3 leading-relaxed line-clamp-3">
          {badge.description}
        </p>

        {/* Skills Validadas por Credly */}
        {badge.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {badge.skills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200/60"
              >
                #{skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Verified Link */}
      <div className="relative pt-3.5 border-t border-slate-100 flex items-center justify-center mt-auto">
        {badge.verifyUrl && (
          <a
            href={badge.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group/link inline-flex items-center justify-center gap-2 w-full py-2 px-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-sbg-blue text-xs font-semibold text-slate-700 hover:bg-sbg-blue hover:text-white transition-all duration-200 shadow-2xs"
          >
            <span>Verificar en Credly</span>
            <ExternalLink className="w-3.5 h-3.5 text-sbg-blue group-hover/link:text-white group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-all duration-200" />
          </a>
        )}
      </div>
    </div>
  );
}
