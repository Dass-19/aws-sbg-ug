import React from 'react';
import { COURSE_CATEGORIES } from '@/data/coursesData';

export default function CourseFilters({ activeFilter, onSelectFilter, totalCount }) {
  return (
    <div role="tablist" aria-label="Filtros de cursos recomendados" className="flex flex-wrap items-center justify-center gap-2 mb-8">
      {COURSE_CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="tab"
          aria-selected={activeFilter === cat.id}
          onClick={() => onSelectFilter(cat.id)}
          className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeFilter === cat.id
              ? 'bg-sbg-blue text-white font-bold shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-sbg-blue/40 shadow-xs'
          }`}
        >
          {cat.label} {cat.id === 'all' ? `(${totalCount})` : ''}
        </button>
      ))}
    </div>
  );
}
