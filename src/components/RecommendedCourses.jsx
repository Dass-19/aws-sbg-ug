import React, { useState } from 'react';
import { COURSE_CATEGORIES, RECOMMENDED_COURSES } from '@/data/coursesData';
import CourseCard from '@/components/CourseCard';

export default function RecommendedCourses() {
  const [filter, setFilter] = useState('all');

  const filteredCourses = filter === 'all' 
    ? RECOMMENDED_COURSES 
    : RECOMMENDED_COURSES.filter(c => c.category === filter);

  return (
    <section id="recomendaciones" className="py-14 sm:py-20 bg-gradient-to-b from-[#050812] via-[#03060e] to-[#0a1020] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Cursos que te recomendamos como comunidad
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Entre los más de 900 cursos disponibles en Skill Builder, desde el grupo seleccionamos estas <strong className="text-white">4 joyas formativas</strong> para que arranques desde las bases hasta lo más demandado hoy en día.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {COURSE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                filter === cat.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat.label} {cat.id === 'all' ? `(${RECOMMENDED_COURSES.length})` : ''}
            </button>
          ))}
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

      </div>
    </section>
  );
}
