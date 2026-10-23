import React from 'react';
import {
  Linkedin,
  Github,
  Mail,
  Award,
  Cloud,
  Quote,
  Film,
  Compass,
} from 'lucide-react';
import InstagramIcon from '@/components/icons/InstagramIcon';
import TikTokIcon from '@/components/icons/TikTokIcon';
import { tint, getAccentStyle } from '@/utils/styleUtils';

import MemberFunFactButtons from './MemberFunFactButtons';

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
  const box = `${size} rounded-2xl sm:rounded-3xl border-2 shadow-lg transition-transform duration-300`;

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

function toPascalCase(str) {
  if (!str) return 'Member';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

export default function MemberCard({ member, compact = false }) {
  const { name, role, career, degree, bio, favoriteAws, quote, hobby, passion, socials = {} } = member;
  const studentOrProfessional = career || degree;
  const currently = career ? 'career' : 'degree';
  const accent = member.accentHex || '#42b4ff';
  const classNameIdentifier = toPascalCase(name);

  const funFacts = [
    favoriteAws && { id: 'aws', label: 'AWS fav', icon: Cloud, title: 'Servicio AWS favorito', value: favoriteAws, color: '#ff9900' },
    quote && { id: 'quote', label: 'Frase', icon: Quote, title: 'Frase que lo inspira', value: `“${quote}”`, color: '#42b4ff' },
    hobby && { id: 'hobby', label: 'Hobby', icon: Film, title: 'Hobby', value: hobby, color: '#ad5cff' },
    passion && { id: 'passion', label: 'Le gusta', icon: Compass, title: 'Pasión e intereses', value: passion, color: '#00e582' },
  ].filter(Boolean);

  const socialLinks = SOCIAL_LINKS.filter((s) => socials[s.key]);

  return (
    <article
      style={getAccentStyle(accent)}
      className={`sbg-card-accent ${compact ? 'p-5' : 'p-5 sm:p-6'}`}
    >
      <div className="sbg-card-halo" />

      {/* Floating ? fact buttons along card borders */}
      {!compact && <MemberFunFactButtons facts={funFacts} accent={accent} memberId={member.id} />}

      {/* Identity & Code Block */}
      <div className="relative flex flex-col items-center pt-2">
        <Avatar member={member} accent={accent} size={compact ? 'w-16 h-16 text-lg' : 'w-28 h-28 sm:w-32 sm:h-32 text-2xl sm:text-3xl'} />

        {/* Python OOP Class Representation */}
        <div
          className={`w-full font-mono transition-all mt-4 ${
            compact
              ? 'text-center text-xs sm:text-[13px] px-1 pb-2'
              : 'text-left text-xs sm:text-[12.5px] leading-relaxed space-y-1'
          }`}
        >
          {/* class ClassName(Builder): */}
          <div className={`break-words ${compact ? 'text-center' : ''}`}>
            <span className="text-purple-600 font-semibold">class </span>
            <span className="text-sbg-blue font-bold">{classNameIdentifier}</span>
            <span className="text-slate-400">(</span>
            <span className="text-emerald-600 font-semibold">Builder</span>
            <span className="text-slate-400">):</span>
          </div>

          {!compact && (
            <>
              {/* def __init__(self): */}
              <div className="pl-3 sm:pl-3.5 break-words">
                <span className="text-purple-600 font-semibold">def </span>
                <span className="text-sky-600 font-semibold">__init__</span>
                <span className="text-slate-400">(</span>
                <span className="text-amber-600 font-medium">self</span>
                <span className="text-slate-400">):</span>
              </div>

              {/* role = '...' */}
              <div className="pl-6 sm:pl-7 break-words">
                <span className="text-slate-700 font-medium">role</span>
                <span className="text-slate-400"> = </span>
                <span className="text-amber-500 font-normal">&apos;</span>
                <span className="font-bold" style={{ color: accent }}>{role}</span>
                <span className="text-amber-500 font-normal">&apos;</span>
              </div>

              {/* data = { */}
              <div className="pl-6 sm:pl-7 break-words">
                <span className="text-emerald-600 font-semibold">data</span>
                <span className="text-slate-400"> = </span>
                <span className="text-slate-400 font-bold">&#123;</span>
              </div>

              {/* dictionary items */}
              <div className="pl-9 sm:pl-10 space-y-1 my-0.5">
                
                {studentOrProfessional && (
                  <div className="break-words">
                    <span className="text-sky-600 font-medium">{currently}</span>
                    <span className="text-slate-400">: </span>
                    <span className="text-amber-500">&apos;</span>
                    <span className="text-slate-700 font-medium">{studentOrProfessional}</span>
                    <span className="text-amber-500">&apos;</span>
                    {bio ? <span className="text-slate-400">,</span> : null}
                  </div>
                )}
                {bio && (
                  <div className="break-words">
                    <span className="text-sky-600 font-medium">&apos;bio&apos;</span>
                    <span className="text-slate-400">: </span>
                    <span className="text-amber-500">&apos;</span>
                    <span className="text-slate-600 leading-relaxed font-normal">{bio}</span>
                    <span className="text-amber-500">&apos;</span>
                  </div>
                )}
              </div>

              {/* closing brace } */}
              <div className="pl-6 sm:pl-7 text-slate-400 font-bold">&#125;</div>
            </>
          )}
        </div>
      </div>

      {!compact && (
        <>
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
                  className="sbg-social-icon-btn"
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
