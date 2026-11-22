import React, { useState } from 'react';
import { SectionHeader } from '@/components/ui';
import { RECOMMENDED_COURSES } from '@/data/coursesData';
import CourseCard from './CourseCard';
import CourseFilters from './CourseFilters';

export default function RecommendedCourses() {
  const [filter, setFilter] = useState('all');

  const filteredCourses = filter === 'all' 
    ? RECOMMENDED_COURSES 
    : RECOMMENDED_COURSES.filter(c => c.category === filter);

  return (
    <section id="recomendaciones" className="pt-6 sm:pt-8 pb-12 sm:pb-16 bg-transparent relative overflow-hidden">
      {/* Dynamic ambient glows */}
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-[#ff9900]/5 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <SectionHeader
          as="h1"
          badge="Ruta Recomendada"
          code={{ lang: 'python', line: "lazy import skill_builder as sb" }}
          title="Cursos que te recomendamos como comunidad"
          subtitle={
            <>
              Entre los más de 900 cursos disponibles en Skill Builder, desde el grupo seleccionamos estos <strong className="text-slate-900">cursos esenciales</strong> para que arranques con bases sólidas en la nube y práctica real en consola.
            </>
          }
        />

        {/* Filter Pills */}
        <CourseFilters
          activeFilter={filter}
          onSelectFilter={setFilter}
          totalCount={RECOMMENDED_COURSES.length}
        />

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {filteredCourses.map((course, idx) => (
            <CourseCard key={course.id} course={course} index={idx} />
          ))}
        </div>

      </div>
    </section>
  );
}
