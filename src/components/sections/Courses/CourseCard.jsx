import React from 'react';
import { ArrowUpRight, Clock, Globe, Quote, Signal } from 'lucide-react';

// Each course paints the card with its own accent via the --accent CSS variable.
const tint = (pct) => `color-mix(in srgb, var(--accent) ${pct}%, transparent)`;

export default function CourseCard({ course }) {
  const Icon = course.icon;

  return (
    <article
      style={{ '--accent': course.accent || '#42b4ff' }}
      className="relative bg-[#141b24] border border-[#253241] rounded-2xl overflow-hidden flex flex-col transition-all duration-300 shadow-xl hover:-translate-y-1 group"
    >
      {/* Accent strip + soft glow from the top */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, var(--accent), ${tint(15)})` }} />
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
            className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:rotate-3 transition-transform"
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
            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
              {course.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{course.subtitle}</p>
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
              className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-[#253241]"
            >
              <MetaIcon className="w-3 h-3" style={{ color: 'var(--accent)' }} />
              {text}
            </span>
          ))}
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
          {course.description}
        </p>

        {/* Community recommendation */}
        <figure
          className="relative pl-4 pr-3 py-3 mb-4 rounded-r-xl bg-[#0f151e]/80 border-l-2"
          style={{ borderColor: 'var(--accent)' }}
        >
          <Quote className="absolute top-2.5 right-3 w-4 h-4 opacity-30" style={{ color: 'var(--accent)' }} />
          <figcaption className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
            Por qué te lo recomendamos
          </figcaption>
          <blockquote className="text-xs text-slate-300 leading-relaxed italic pr-5">
            {course.myRecommendation}
          </blockquote>
        </figure>

        {/* Tags (pushed down so buttons align across cards) */}
        <div className="flex flex-wrap gap-1.5 mb-5 mt-auto">
          {course.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded text-slate-400 bg-[#0f151e] border border-[#253241]"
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
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all active:scale-[0.98] text-white border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] hover:bg-[color:var(--accent)] hover:text-[#0b0f15] hover:shadow-lg hover:shadow-[color-mix(in_srgb,var(--accent)_25%,transparent)]"
        >
          <span>Abrir en Skill Builder</span>
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>
    </article>
  );
}
