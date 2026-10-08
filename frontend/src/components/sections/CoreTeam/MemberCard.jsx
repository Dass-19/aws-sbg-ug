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

  // The first fact is open by default so the card never shows an empty gap.
  const [activeFact, setActiveFact] = useState(funFacts[0]?.id);
  const selectedFact = funFacts.find((f) => f.id === activeFact);
  const socialLinks = SOCIAL_LINKS.filter((s) => socials[s.key]);

  return (
    <article
      style={{ '--accent': accent }}
      className={`relative rounded-3xl bg-gradient-to-b from-[#161e29] to-[#10161f] border border-[#253241] overflow-hidden flex flex-col ${
        compact ? 'p-5' : 'p-5 sm:p-6'
      }`}
    >
      {/* Accent strip with a light sweep + soft glow */}
      <div
        className="absolute inset-x-0 top-0 h-1 overflow-hidden"
        style={{ background: accent }}
      >
        {!compact && <div className="absolute top-0 h-full w-24 bg-white/90 animate-beam-sweep blur-[1px]" />}
      </div>
      <div
        className="absolute inset-x-0 top-0 h-36 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top, ${tint(accent, 16)}, transparent 70%)` }}
      />

      {/* Identity */}
      <div className="relative flex flex-col items-center text-center pt-2">
        <Avatar member={member} accent={accent} size={compact ? 'w-16 h-16 text-lg' : 'w-20 h-20 text-xl'} />
        <h3 className={`font-bold text-white leading-tight mt-4 ${compact ? 'text-base' : 'text-lg'}`}>{name}</h3>
        <p className="text-[11px] font-semibold font-mono uppercase tracking-wider mt-1.5" style={{ color: accent }}>
          {role}
        </p>
        {career && (
          <p className={`text-slate-400 mt-2.5 ${compact ? 'text-[11px] leading-snug' : 'inline-flex items-center gap-1.5 text-xs'}`}>
            {!compact && <GraduationCap className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />}
            {career}
          </p>
        )}
      </div>

      {!compact && (
        <>
          <p className="relative text-[13px] text-slate-300 leading-relaxed text-center mt-3">{bio}</p>

          {/* Fun facts: tabs + always-visible panel */}
          {selectedFact && (
            <div className="relative mt-4">
              <div role="tablist" aria-label={`Datos curiosos de ${name}`} className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#0b1017] border border-[#253241]">
                {funFacts.map((fact) => {
                  const isSelected = fact.id === activeFact;
                  return (
                    <button
                      key={fact.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveFact(fact.id)}
                      className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#1c2633] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <fact.icon className="w-3 h-3 shrink-0" style={{ color: fact.color }} />
                      <span className="whitespace-nowrap">{fact.label}</span>
                    </button>
                  );
                })}
              </div>

              <div
                key={selectedFact.id}
                role="tabpanel"
                className="mt-2 px-3.5 py-2.5 rounded-xl border-l-2 bg-[#0f151e]/80 min-h-[60px] animate-fact-in"
                style={{ borderColor: selectedFact.color }}
              >
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1" style={{ color: selectedFact.color }}>
                  {selectedFact.title}
                </div>
                <p className="text-xs text-slate-200 leading-snug">{selectedFact.value}</p>
              </div>
            </div>
          )}

          {/* Socials */}
          {socialLinks.length > 0 && (
            <div className="relative flex items-center justify-center gap-2 mt-4 pt-4 border-t border-[#253241]/70">
              {socialLinks.map(({ key, label, icon: Icon }) => (
                <a
                  key={key}
                  href={key === 'email' ? `mailto:${socials.email}` : socials[key]}
                  target={key === 'email' ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={`${label} de ${name}`}
                  title={label}
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#0f151e] border border-[#253241] text-slate-400 hover:text-white hover:border-[color:var(--accent)] hover:-translate-y-0.5 transition-all"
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
