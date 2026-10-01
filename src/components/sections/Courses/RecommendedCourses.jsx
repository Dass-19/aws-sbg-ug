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
    <section id="recomendaciones" className="py-14 sm:py-20 bg-gradient-to-b from-[#0c111a] via-[#141b28] to-[#0a0e17] relative overflow-hidden">
      {/* Dynamic ambient glows */}
      <div className="absolute top-1/4 -right-20 w-[500px] h-[350px] bg-indigo-600/15 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-[#ff9900]/13 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <SectionHeader
          badge="Ruta Recomendada"
          title="Cursos que te recomendamos como comunidad"
          subtitle={
            <>
              Entre los más de 900 cursos disponibles en Skill Builder, desde el grupo seleccionamos estas <strong className="text-white">4 joyas formativas</strong> para que arranques desde las bases hasta lo más demandado hoy en día.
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
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

      </div>
    </section>
  );
}
