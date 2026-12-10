import React from 'react';
import { Award, Sparkles, Terminal, ExternalLink, User, Calendar } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { BUILDER } from '@/components/builder';

// Color de acento por nivel de la insignia, solo con la paleta Builder.
const ACCENT_BY_TIER = [
  ['gold', BUILDER.ORANGE],
  ['silver', BUILDER.BLUE],
  ['bronze', BUILDER.ORANGE_DARK],
  ['surge', BUILDER.ORANGE],
  ['ignite', BUILDER.PINK],
  ['spark', BUILDER.BLUE],
  ['leader', BUILDER.PURPLE],
];

export default function BadgeCard({ badge, index = 0 }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 6) * 100;

  const accent = ACCENT_BY_TIER.find(([tier]) => badge.id?.includes(tier))?.[1] || BUILDER.GREEN;

  const renderIcon = () => {
    switch (badge.badgeIcon) {
      case 'Terminal':
        return <Terminal className="w-6 h-6 text-builder-blue" />;
      case 'Sparkles':
        return <Sparkles className="w-6 h-6 text-builder-purple" />;
      default:
        return <Award className="w-6 h-6 text-builder-orange" />;
    }
  };

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`relative bg-white/90 backdrop-blur-[1px] text-black p-6 border border-black/15 flex flex-col justify-between group transition-all duration-700 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 motion-reduce:opacity-100 motion-reduce:translate-y-0'
      }`}
    >
      {/* Franja superior del color de la insignia */}
      <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accent }} />

      <div className="relative flex-1 flex flex-col">
        {/* Título */}
        <div className="mb-4 min-h-[44px] flex items-center">
          <h4 className="font-mono font-normal text-base sm:text-lg text-black leading-snug line-clamp-2">
            {badge.title}
          </h4>
        </div>

        {/* Imagen de la insignia + metadatos, en celdas separadas por líneas de 1px */}
        <div className="flex items-stretch mb-4 border border-black/15">
          {badge.imageUrl ? (
            <div className="w-20 h-20 shrink-0 flex items-center justify-center p-1.5 border-r border-black/15">
              <img
                src={badge.imageUrl}
                alt={badge.title}
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 motion-reduce:transition-none select-none"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="w-20 h-20 shrink-0 flex items-center justify-center border-r border-black/15">
              {renderIcon()}
            </div>
          )}

          <div className="min-w-0 flex-1 flex flex-col justify-center gap-1.5 px-3">
            {badge.earner && (
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-black/40 shrink-0" />
                <span className="font-mono text-xs sm:text-[13px] text-black">
                  {badge.earner}
                </span>
              </div>
            )}
            {badge.date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-black/40 shrink-0" />
                <span className="font-mono text-[11px] sm:text-xs text-black/60">
                  {badge.date}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Descripción */}
        <p className="text-xs text-black/65 mb-3 leading-relaxed line-clamp-3">
          {badge.description}
        </p>

        {/* Skills validadas por Credly */}
        {badge.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {badge.skills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 font-mono text-[10px] text-black/60 border border-black/20"
              >
                #{skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Enlace de verificación (botón secundario) */}
      {badge.verifyUrl && (
        <a
          href={badge.verifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link mt-auto inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-black font-mono text-xs text-black hover:bg-black hover:text-white transition-colors"
        >
          <span>Verificar en Credly</span>
          <ExternalLink className="w-3.5 h-3.5 transition-colors" />
        </a>
      )}
    </div>
  );
}
