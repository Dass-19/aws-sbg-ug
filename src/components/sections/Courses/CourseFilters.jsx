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
              ? 'bg-[#42b4ff] text-[#0b0f15] shadow-md shadow-[#42b4ff]/30 font-bold'
              : 'bg-[#161d26] text-slate-300 hover:text-white border border-[#253241] hover:border-[#42b4ff]/40'
          }`}
        >
          {cat.label} {cat.id === 'all' ? `(${totalCount})` : ''}
        </button>
      ))}
    </div>
  );
}
