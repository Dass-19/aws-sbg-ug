import React from 'react';
import { ArrowUpRight, Clock, Globe, Quote, Signal } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

// Each course paints the card with its own accent via the --accent CSS variable.
const tint = (pct) => `color-mix(in srgb, var(--accent) ${pct}%, transparent)`;

export default function CourseCard({ course, index = 0 }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 4) * 100;
  const Icon = course.icon;

  return (
    <article
      ref={ref}
      style={{ 
        '--accent': course.accent || '#0F47AD',
        transitionDelay: `${delayMs}ms` 
      }}
      className={`relative bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col transition-all duration-700 ease-out shadow-md hover:shadow-xl hover:shadow-[#0F47AD]/5 hover:-translate-y-1.5 group ${
        isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
      }`}
    >
      {/* Accent strip + soft glow from the top */}
      <div className="h-1 w-full" style={{ background: 'var(--accent)' }} />
      <div
        className="absolute inset-x-0 top-0 h-32 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${tint(14)}, transparent 70%)` }}
      />
      {/* Accent border on hover */}
      <div
        className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ borderColor: tint(45) }}
      />

      <div className="relative p-5 sm:p-6 flex flex-col flex-1">
        {/* Header: icon + title, badge below */}
        <div className="flex items-start gap-4 mb-4">
          <div
            className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-xs"
            style={{ color: 'var(--accent)', background: tint(12), borderColor: tint(30) }}
          >
            <Icon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span
              className="inline-block text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border mb-1.5"
              style={{ color: 'var(--accent)', background: tint(10), borderColor: tint(30) }}
            >
              {course.badgeText}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {course.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{course.subtitle}</p>
          </div>
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {[
            [Signal, course.level],
            [Clock, course.duration],
            [Globe, course.language],
          ].map(([MetaIcon, text]) => (
            <span
              key={text}
              className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200"
            >
              <MetaIcon className="w-3 h-3" style={{ color: 'var(--accent)' }} />
              {text}
            </span>
          ))}
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
          {course.description}
        </p>

        {/* Community recommendation */}
        <figure
          className="relative pl-4 pr-3 py-3 mb-4 rounded-r-xl bg-slate-50 border-l-2"
          style={{ borderColor: 'var(--accent)' }}
        >
          <Quote className="absolute top-2.5 right-3 w-4 h-4 opacity-30" style={{ color: 'var(--accent)' }} />
          <figcaption className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
            Por qué te lo recomendamos
          </figcaption>
          <blockquote className="text-xs text-slate-600 leading-relaxed italic pr-5">
            {course.myRecommendation}
          </blockquote>
        </figure>

        {/* Tags (pushed down so buttons align across cards) */}
        <div className="flex flex-wrap gap-1.5 mb-5 mt-auto">
          {course.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded text-slate-600 bg-slate-50 border border-slate-200"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Action */}
        <a
          href={course.url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all active:scale-[0.98] text-slate-800 border-slate-200 bg-slate-50 hover:bg-[#0F47AD] hover:text-white hover:border-[#0F47AD] shadow-xs"
        >
          <span>Abrir en Skill Builder</span>
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>
    </article>
  );
}
