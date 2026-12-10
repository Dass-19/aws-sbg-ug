import React from 'react';
import { ArrowUpRight, Clock, Globe, Quote, Signal } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { BUILDER } from '@constants';

/**
 * Celda blanca de curso (zona clara, ADR-011). El color del curso etiqueta su tipo
 * (fundamentos = azul, laboratorios = naranja) y solo pinta rellenos y marcadores.
 */
export default function CourseCard({ course, index = 0 }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 4) * 100;
  const Icon = course.icon;
  const accent = course.accent || BUILDER.BLUE;

  return (
    <article
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`group bg-white flex flex-col transition-all duration-700 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      {/* Cabecera: etiqueta del curso + cuadro de color con el ícono en la esquina */}
      <div className="flex items-start justify-between border-b border-black/10">
        <span className="px-5 sm:px-6 pt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-black/60">
          <span className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: accent }} aria-hidden="true" />
          {course.badgeText}
        </span>
        <div
          className="w-14 aspect-square grid place-items-center text-black shrink-0 transition-all duration-300 group-hover:w-20 motion-reduce:transition-none"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        >
          <Icon className="w-6 h-6" />
        </div>
      </div>

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <div className="mb-4">
          <h3 className="font-mono font-normal text-lg sm:text-xl text-black leading-snug">
            {course.title}
          </h3>
          <p className="text-xs text-black/55 mt-1">{course.subtitle}</p>
        </div>

        {/* Metadatos */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {[
            [Signal, course.level],
            [Clock, course.duration],
            [Globe, course.language],
          ].map(([MetaIcon, text]) => (
            <span
              key={text}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-black/75 px-2.5 py-1 border border-black/15"
            >
              <MetaIcon className="w-3 h-3" />
              {text}
            </span>
          ))}
        </div>

        {/* Descripción */}
        <p className="text-xs sm:text-sm text-black/65 leading-relaxed mb-4">
          {course.description}
        </p>

        {/* Recomendación de la comunidad */}
        <figure
          className="relative pl-4 pr-3 py-3 mb-4 bg-builder-paper border-l-4"
          style={{ borderColor: accent }}
        >
          <Quote className="absolute top-2.5 right-3 w-4 h-4 text-black/25" />
          <figcaption className="font-mono text-[11px] uppercase tracking-wider text-black mb-1">
            Por qué te lo recomendamos
          </figcaption>
          <blockquote className="text-xs text-black/70 leading-relaxed italic pr-5">
            {course.myRecommendation}
          </blockquote>
        </figure>

        {/* Tags (empujadas abajo para alinear los botones entre tarjetas) */}
        <div className="flex flex-wrap gap-1.5 mb-5 mt-auto">
          {course.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 text-black/65 border border-black/15"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Acción */}
        <a
          href={course.url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 font-mono text-xs sm:text-sm bg-black text-white hover:bg-neutral-800 transition-colors"
        >
          <span>Abrir en Skill Builder</span>
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform motion-reduce:transition-none" />
        </a>
      </div>
    </article>
  );
}
