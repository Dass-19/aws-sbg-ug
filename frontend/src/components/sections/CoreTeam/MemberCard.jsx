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
import { BUILDER, Tile } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

import MemberFunFactButtons from './MemberFunFactButtons';

const SOCIAL_LINKS = [
  { key: 'credly', label: 'Credly', icon: Award },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { key: 'github', label: 'GitHub', icon: Github },
  { key: 'instagram', label: 'Instagram', icon: InstagramIcon },
  { key: 'tiktok', label: 'TikTok', icon: TikTokIcon },
  { key: 'email', label: 'Correo', icon: Mail },
];

// Figuras para la celda de color junto a la foto (varía por miembro).
const MEMBER_SHAPES = ['dot', 'half', 'arc', 'bone', 'twin', 'star', 'ring'];

/** Foto cuadrada o, si falta, iniciales sobre el color del miembro. */
function Avatar({ member, accent, className }) {
  const { avatar, name, initials } = member;
  return avatar ? (
    <img src={avatar} alt={name} className={`${className} w-full aspect-square object-cover object-top bg-neutral-900`} />
  ) : (
    <div
      className={`${className} w-full aspect-square flex items-center justify-center font-mono text-3xl text-black`}
      style={{ backgroundColor: accent }}
    >
      {initials || 'SBG'}
    </div>
  );
}

function toPascalCase(str) {
  if (!str) return 'Member';
  return str
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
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
  const accent = member.accentHex || SECTION_IDENTITY.team.color;
  const classNameIdentifier = toPascalCase(name);
  const shape = MEMBER_SHAPES[(member.id || '').length % MEMBER_SHAPES.length];

  const funFacts = [
    favoriteAws && { id: 'aws', label: 'AWS fav', icon: Cloud, title: 'Servicio AWS favorito', value: favoriteAws, color: BUILDER.ORANGE },
    quote && { id: 'quote', label: 'Frase', icon: Quote, title: 'Frase que lo inspira', value: `“${quote}”`, color: BUILDER.BLUE },
    hobby && { id: 'hobby', label: 'Hobby', icon: Film, title: 'Hobby', value: hobby, color: BUILDER.PURPLE },
    passion && { id: 'passion', label: 'Le gusta', icon: Compass, title: 'Pasión e intereses', value: passion, color: BUILDER.GREEN },
  ].filter(Boolean);

  const socialLinks = SOCIAL_LINKS.filter((s) => socials[s.key]);

  return (
    <article className="relative bg-black border border-white/15 text-white">
      {/* Botones flotantes "?" en los bordes de la tarjeta */}
      {!compact && <MemberFunFactButtons facts={funFacts} accent={accent} memberId={member.id} />}

      {/* Layout speaker: foto + celdas de glifos + barra con el nombre */}
      <figure className="grid grid-cols-3">
        <Avatar member={member} accent={accent} className="col-span-2 row-span-2" />
        <Tile color={accent} shape={shape} />
        <Tile color={SECTION_IDENTITY.team.color} shape={SECTION_IDENTITY.team.shape} />
        {!compact && (
          <figcaption className="col-span-3 px-4 py-3 text-black" style={{ backgroundColor: accent }}>
            <span className="block font-mono text-base sm:text-lg leading-tight">{name}</span>
            <span className="block text-xs sm:text-sm text-black/75">{role}</span>
          </figcaption>
        )}
      </figure>

      {/* Representación de la clase Python (POO) */}
      <div
        className={`w-full font-mono border-t border-white/15 ${
          compact
            ? 'text-center text-xs sm:text-[13px] px-3 py-3'
            : 'text-left text-xs sm:text-[12.5px] leading-relaxed space-y-1 p-4 sm:p-5'
        }`}
      >
        {/* class ClassName(Builder): */}
        <div className="break-words">
          <span className="text-builder-purple">class </span>
          <span className="text-white">{classNameIdentifier}</span>
          <span className="text-white/40">(</span>
          <span className="text-builder-green">Builder</span>
          <span className="text-white/40">):</span>
        </div>

        {!compact && (
          <>
            {/* def __init__(self): */}
            <div className="pl-3 sm:pl-3.5 break-words">
              <span className="text-builder-purple">def </span>
              <span className="text-builder-blue">__init__</span>
              <span className="text-white/40">(</span>
              <span className="text-builder-orange">self</span>
              <span className="text-white/40">):</span>
            </div>

            {/* role = '...' */}
            <div className="pl-6 sm:pl-7 break-words">
              <span className="text-white/80">role</span>
              <span className="text-white/40"> = </span>
              <span className="text-builder-orange">&apos;</span>
              <span style={{ color: accent }}>{role}</span>
              <span className="text-builder-orange">&apos;</span>
            </div>

            {/* data = { */}
            <div className="pl-6 sm:pl-7 break-words">
              <span className="text-builder-green">data</span>
              <span className="text-white/40"> = </span>
              <span className="text-white/40">&#123;</span>
            </div>

            {/* elementos del diccionario */}
            <div className="pl-9 sm:pl-10 space-y-1 my-0.5">
              {studentOrProfessional && (
                <div className="break-words">
                  <span className="text-builder-blue">{currently}</span>
                  <span className="text-white/40">: </span>
                  <span className="text-builder-orange">&apos;</span>
                  <span className="text-white/80">{studentOrProfessional}</span>
                  <span className="text-builder-orange">&apos;</span>
                  {bio ? <span className="text-white/40">,</span> : null}
                </div>
              )}
              {bio && (
                <div className="break-words">
                  <span className="text-builder-blue">&apos;bio&apos;</span>
                  <span className="text-white/40">: </span>
                  <span className="text-builder-orange">&apos;</span>
                  <span className="text-white/70">{bio}</span>
                  <span className="text-builder-orange">&apos;</span>
                </div>
              )}
            </div>

            {/* llave de cierre } */}
            <div className="pl-6 sm:pl-7 text-white/40">&#125;</div>
          </>
        )}
      </div>

      {/* Redes: celdas cuadradas separadas por líneas de 1px */}
      {!compact && socialLinks.length > 0 && (
        <div className="flex border-t border-white/15">
          {socialLinks.map(({ key, label, icon: Icon }) => (
            <a
              key={key}
              href={key === 'email' ? `mailto:${socials.email}` : socials[key]}
              target={key === 'email' ? undefined : '_blank'}
              rel="noopener noreferrer"
              aria-label={`${label} de ${name}`}
              title={label}
              className="flex-1 h-11 flex items-center justify-center border-r border-white/15 last:border-r-0 text-white/70 hover:text-black hover:bg-builder-green transition-colors"
            >
              <Icon className="w-4 h-4" />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
