import React from 'react';
import { COURSE_CATEGORIES } from '@/data/coursesData';

export default function CourseFilters({ activeFilter, onSelectFilter, totalCount }) {
  return (
    // Pestañas cuadradas en mono: la activa va rellena de negro (zona clara, ADR-011).
    <div role="tablist" aria-label="Filtros de cursos recomendados" className="flex flex-wrap items-center gap-2">
      {COURSE_CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="tab"
          aria-selected={activeFilter === cat.id}
          onClick={() => onSelectFilter(cat.id)}
          className={`px-3.5 py-1.5 border font-mono text-xs sm:text-sm transition-colors cursor-pointer ${
            activeFilter === cat.id
              ? 'bg-black text-white border-black'
              : 'bg-white text-black border-black/20 hover:border-black'
          }`}
        >
          {cat.label} {cat.id === 'all' ? `(${totalCount})` : ''}
        </button>
      ))}
    </div>
  );
}
