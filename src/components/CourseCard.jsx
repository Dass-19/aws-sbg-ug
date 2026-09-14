import React from 'react';
import { ExternalLink, Clock, Globe, Star } from 'lucide-react';

export default function CourseCard({ course }) {
  const Icon = course.icon;

  return (
    <div className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 shadow-xl hover:-translate-y-1 group">
      <div>
        {/* Top bar: Level & Tag Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            {course.badgeText}
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {course.level}
          </span>
        </div>

        {/* Header with Icon */}
        <div className="flex items-start gap-3.5 mb-3">
          <div className={`p-2.5 rounded-xl border ${course.iconColor} shrink-0 group-hover:scale-105 transition-transform`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white leading-tight group-hover:text-cyan-300 transition-colors">
              {course.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {course.subtitle}
            </p>
          </div>
        </div>

        {/* Course Details Info bar */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400 mb-3 py-1.5 border-y border-slate-800/80">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{course.duration}</span>
          </div>
          <span className="text-slate-700">•</span>
          <div className="flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>{course.language}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
          {course.description}
        </p>

        {/* Personal Recommendation Quote */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 relative mb-3">
          <div className="flex items-center gap-1 font-bold text-cyan-400 mb-0.5">
            <Star className="w-3 h-3 fill-cyan-400" />
            <span>Por qué te lo recomendamos en el grupo:</span>
          </div>
          <p className="italic text-slate-300 leading-relaxed text-xs">
            "{course.myRecommendation}"
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {course.tags.map((tag, i) => (
            <span
              key={i}
              className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/60 text-slate-400 border border-slate-700/60"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Direct Action Link */}
      <a
        href={course.url}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 transition-all shadow-md shadow-cyan-500/20 active:scale-98"
      >
        <span>Abrir Curso en Skill Builder</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}
