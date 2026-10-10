import React from 'react';
import { COURSE_CATEGORIES } from '@/data/coursesData';

export default function CourseFilters({ activeFilter, onSelectFilter, totalCount }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
      {COURSE_CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelectFilter(cat.id)}
          className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeFilter === cat.id
              ? 'bg-[#0F47AD] text-white font-bold shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-[#0F47AD]/40 shadow-xs'
          }`}
        >
          {cat.label} {cat.id === 'all' ? `(${totalCount})` : ''}
        </button>
      ))}
    </div>
  );
}
