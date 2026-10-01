import React from 'react';
import { ExternalLink, Clock, Globe, Star } from 'lucide-react';

export default function CourseCard({ course }) {
  const Icon = course.icon;

  return (
    <div className="pixel-corners bg-[#161d26] border border-[#253241] hover:border-[#42b4ff]/50 rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 shadow-xl hover:-translate-y-1 group">
      <div>
        {/* Top bar: Level & Tag Badge */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-md bg-[#42b4ff]/10 text-[#42b4ff] border border-[#42b4ff]/30">
            {course.badgeText}
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {course.level}
          </span>
        </div>

        {/* Header with Icon */}
        <div className="flex items-start gap-3.5 mb-3.5">
          <div className={`p-2.5 rounded-xl border ${course.iconColor || 'bg-[#42b4ff]/10 text-[#42b4ff] border-[#42b4ff]/20'} shrink-0 group-hover:scale-105 transition-transform`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white leading-tight group-hover:text-[#42b4ff] transition-colors">
              {course.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {course.subtitle}
            </p>
          </div>
        </div>

        {/* Course Details Info bar */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400 mb-3.5 py-2 border-y border-[#253241]">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{course.duration}</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>{course.language}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3.5 font-normal">
          {course.description}
        </p>

        {/* Personal Recommendation Quote */}
        <div className="p-3 rounded-xl bg-[#0f151e] border border-[#253241] text-xs text-slate-300 relative mb-4">
          <div className="flex items-center gap-1 font-bold text-[#42b4ff] mb-1">
            <Star className="w-3.5 h-3.5 fill-[#42b4ff]" />
            <span>Por qué te lo recomendamos en el grupo:</span>
          </div>
          <p className="italic text-slate-300 leading-relaxed text-xs">
            "{course.myRecommendation}"
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {course.tags.map((tag, i) => (
            <span
              key={i}
              className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded bg-[#0f151e] text-slate-400 border border-[#253241]"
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
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-[#0b0f15] bg-gradient-to-r from-[#42b4ff] to-[#008be3] hover:from-[#60c3ff] hover:to-[#1a9cf0] transition-all shadow-md shadow-[#42b4ff]/25 active:scale-98"
      >
        <span>Abrir Curso en Skill Builder</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}
