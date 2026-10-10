import React, { useState } from 'react';
import {
  Linkedin,
  Github,
  Mail,
  Award,
  Cloud,
  Quote,
  Film,
  Compass,
  GraduationCap,
} from 'lucide-react';
import InstagramIcon from '@/components/icons/InstagramIcon';
import TikTokIcon from '@/components/icons/TikTokIcon';

import MemberFunFactButtons from './MemberFunFactButtons';

const tint = (accent, pct) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;

const SOCIAL_LINKS = [
  { key: 'credly', label: 'Credly', icon: Award },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { key: 'github', label: 'GitHub', icon: Github },
  { key: 'instagram', label: 'Instagram', icon: InstagramIcon },
  { key: 'tiktok', label: 'TikTok', icon: TikTokIcon },
  { key: 'email', label: 'Correo', icon: Mail },
];

function Avatar({ member, accent, size }) {
  const { avatar, name, initials } = member;
  const box = `${size} rounded-2xl border-2 shadow-lg`;

  return avatar ? (
    <img
      src={avatar}
      alt={name}
      className={`${box} object-cover object-top`}
      style={{ borderColor: tint(accent, 55), boxShadow: `0 8px 30px -8px ${tint(accent, 50)}` }}
    />
  ) : (
    <div
      className={`${box} flex items-center justify-center font-bold font-mono`}
      style={{ color: accent, background: tint(accent, 12), borderColor: tint(accent, 35) }}
    >
      {initials || 'SBG'}
    </div>
  );
}

export default function MemberCard({ member, compact = false }) {
  const { name, role, career, bio, favoriteAws, quote, hobby, passion, socials = {} } = member;
  const accent = member.accentHex || '#42b4ff';

  const funFacts = [
    favoriteAws && { id: 'aws', label: 'AWS fav', icon: Cloud, title: 'Servicio AWS favorito', value: favoriteAws, color: '#ff9900' },
    quote && { id: 'quote', label: 'Frase', icon: Quote, title: 'Frase que lo inspira', value: `“${quote}”`, color: '#42b4ff' },
    hobby && { id: 'hobby', label: 'Hobby', icon: Film, title: 'Hobby', value: hobby, color: '#ad5cff' },
    passion && { id: 'passion', label: 'Le gusta', icon: Compass, title: 'Pasión e intereses', value: passion, color: '#00e582' },
  ].filter(Boolean);

  const socialLinks = SOCIAL_LINKS.filter((s) => socials[s.key]);

  return (
    <article
      style={{
        '--accent': accent,
        borderTopColor: accent,
      }}
      className={`relative rounded-3xl bg-white border border-slate-200 border-t-[4px] overflow-visible flex flex-col shadow-sm ${
        compact ? 'p-5' : 'p-5 sm:p-6'
      }`}
    >
      <div
        className="absolute inset-x-0 top-0 h-36 rounded-t-3xl pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top, ${tint(accent, 16)}, transparent 70%)` }}
      />

      {/* Floating ? fact buttons along card borders */}
      {!compact && <MemberFunFactButtons facts={funFacts} accent={accent} memberId={member.id} />}

      {/* Identity */}
      <div className="relative flex flex-col items-center text-center pt-2">
        <Avatar member={member} accent={accent} size={compact ? 'w-16 h-16 text-lg' : 'w-20 h-20 text-xl'} />
        <h3 className={`font-bold text-slate-900 leading-tight mt-4 ${compact ? 'text-base' : 'text-lg'}`}>{name}</h3>
        <p className="text-[11px] font-semibold font-mono uppercase tracking-wider mt-1.5" style={{ color: accent }}>
          {role}
        </p>
        {career && (
          <p className={`text-slate-600 mt-2.5 ${compact ? 'text-[11px] leading-snug' : 'inline-flex items-center gap-1.5 text-xs'}`}>
            {!compact && <GraduationCap className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />}
            {career}
          </p>
        )}
      </div>

      {!compact && (
        <>
          <p className="relative text-[13px] text-slate-600 leading-relaxed text-center mt-3">{bio}</p>

          {/* Socials */}
          {socialLinks.length > 0 && (
            <div className="relative flex items-center justify-center gap-2 mt-4 pt-4 border-t border-slate-100">
              {socialLinks.map(({ key, label, icon: Icon }) => (
                <a
                  key={key}
                  href={key === 'email' ? `mailto:${socials.email}` : socials[key]}
                  target={key === 'email' ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={`${label} de ${name}`}
                  title={label}
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#0F47AD] hover:border-[color:var(--accent)] hover:-translate-y-0.5 transition-all shadow-2xs"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          )}
        </>
      )}
    </article>
  );
}
