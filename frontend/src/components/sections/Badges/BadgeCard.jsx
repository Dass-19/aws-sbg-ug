import React from 'react';
import { Award, Sparkles, Terminal, ShieldCheck, ExternalLink, CheckCircle } from 'lucide-react';

export default function BadgeCard({ badge }) {
  const renderIcon = () => {
    switch (badge.badgeIcon) {
      case 'Terminal':
        return <Terminal className="w-6 h-6 text-[#42b4ff]" />;
      case 'Sparkles':
        return <Sparkles className="w-6 h-6 text-[#818cf8]" />;
      default:
        return <Award className="w-6 h-6 text-[#6366f1]" />;
    }
  };

  return (
    <div
      className={`p-6 rounded-2xl bg-[#161d26]/80 border ${badge.accentColor} ${badge.glowColor} hover:border-[#42b4ff]/70 shadow-md transition-all duration-300 flex flex-col justify-between group`}
    >
      <div>
        {/* Top Era / Category Header */}
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0b0f15] border border-[#253241] text-[#42b4ff]">
            {badge.categoryLabel}
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            {badge.date}
          </span>
        </div>

        {/* Icon & Title */}
        <div className="flex items-start gap-3.5 mb-3">
          <div className="w-12 h-12 rounded-xl bg-[#0b0f15] border border-[#253241] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
            {renderIcon()}
          </div>

          <div>
            <h4 className="text-base font-bold text-white group-hover:text-[#42b4ff] transition-colors leading-snug">
              {badge.title}
            </h4>
            <span className="text-xs font-mono text-[#818cf8] block mt-0.5">
              {badge.issuer}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-300 mt-2 mb-4 leading-relaxed">
          {badge.description}
        </p>
      </div>

      {/* Footer Verified Link */}
      <div className="pt-3.5 border-t border-[#253241] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Insignia Verificable</span>
        </div>

        {badge.verifyUrl && (
          <a
            href={badge.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#1c2430] border border-[#253241] hover:border-[#42b4ff] text-xs font-semibold text-white hover:bg-[#42b4ff]/10 transition-colors"
          >
            <span>Verificar</span>
            <ExternalLink className="w-3 h-3 text-[#42b4ff]" />
          </a>
        )}
      </div>
    </div>
  );
}
