import React from 'react';
import { Linkedin, Github, Mail, Sparkles, UserCheck, Award } from 'lucide-react';

const tint = (accent, pct) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;

export default function MemberCard({ member }) {
  const {
    name,
    role,
    category,
    bio,
    avatar,
    initials,
    tags = [],
    badge = 'Core',
    socials = {},
  } = member;

  const accent = member.accentHex || (badge === 'Lead' ? '#f59e0b' : '#42b4ff');

  return (
    <div
      style={{ '--accent': accent }}
      className="group relative rounded-2xl bg-[#141b24] border border-[#253241] overflow-hidden p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 shadow-xl"
    >
      {/* Accent strip + soft glow from the top */}
      <div 
        className="absolute inset-x-0 top-0 h-1" 
        style={{ background: `linear-gradient(90deg, ${accent}, ${tint(accent, 15)})` }} 
      />
      <div
        className="absolute inset-x-0 top-0 h-36 opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${tint(accent, 15)}, transparent 70%)` }}
      />
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ borderColor: tint(accent, 45) }}
      />

      {/* Card Header: Avatar + Status Badge */}
      <div className="relative">
        <div className="flex items-start justify-between gap-4 mb-5">
          {/* Avatar / Fallback Placeholder */}
          <div className="relative">
            {avatar ? (
              <img
                src={avatar}
                alt={name}
                className="w-16 h-16 rounded-2xl object-cover border-2 shadow-md group-hover:scale-105 transition-transform duration-300"
                style={{ borderColor: tint(accent, 40) }}
              />
            ) : (
              <div 
                className="w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-xl font-bold font-mono shadow-inner group-hover:scale-105 transition-transform duration-300"
                style={{ color: accent, background: tint(accent, 12), borderColor: tint(accent, 35) }}
              >
                <span>{initials || 'SBG'}</span>
              </div>
            )}
            
            {/* Online/Active Badge Indicator */}
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#0b0f15] border-2 border-[#141b24] flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>

          {/* Role Badge */}
          <span 
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider border shadow-sm"
            style={{ color: accent, background: tint(accent, 10), borderColor: tint(accent, 30) }}
          >
            <Sparkles className="w-3 h-3" style={{ color: accent }} />
            {badge}
          </span>
        </div>

        {/* Member Details */}
        <h4 className="text-base sm:text-lg font-bold text-white group-hover:text-white transition-colors leading-tight mb-1">
          {name}
        </h4>
        <p 
          className="text-xs font-semibold font-mono uppercase tracking-wide mb-3"
          style={{ color: accent }}
        >
          {role}
        </p>

        {/* Bio / Description */}
        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 mb-4">
          {bio}
        </p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-[#0f151e] border border-[#253241] text-[10px] text-slate-400 font-mono"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Social Links */}
      <div className="relative pt-4 border-t border-[#253241]/70 flex items-center justify-between mt-auto">
        <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
          {category}
        </span>

        <div className="flex items-center gap-2">
          {socials.credly && (
            <a
              href={socials.credly}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Credly de ${name}`}
              title="Ver Badges en Credly"
              className="p-1.5 rounded-lg bg-[#0f151e] border border-amber-500/30 text-amber-400 hover:text-white hover:border-amber-400 hover:bg-amber-500/20 transition-all shadow-sm"
            >
              <Award className="w-3.5 h-3.5" />
            </a>
          )}
          {socials.linkedin && (
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn de ${name}`}
              className="p-1.5 rounded-lg bg-[#0f151e] border border-[#253241] text-slate-400 hover:text-white hover:border-[#0a66c2] hover:bg-[#0a66c2]/20 transition-all shadow-sm"
            >
              <Linkedin className="w-3.5 h-3.5" />
            </a>
          )}
          {socials.github && (
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub de ${name}`}
              className="p-1.5 rounded-lg bg-[#0f151e] border border-[#253241] text-slate-400 hover:text-white hover:border-slate-400 hover:bg-white/10 transition-all shadow-sm"
            >
              <Github className="w-3.5 h-3.5" />
            </a>
          )}
          {socials.email && (
            <a
              href={`mailto:${socials.email}`}
              aria-label={`Enviar correo a ${name}`}
              className="p-1.5 rounded-lg bg-[#0f151e] border border-[#253241] text-slate-400 hover:text-white hover:border-[#42b4ff] hover:bg-[#42b4ff]/20 transition-all shadow-sm"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
