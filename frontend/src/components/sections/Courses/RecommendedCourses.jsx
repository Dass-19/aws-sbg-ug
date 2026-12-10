import React, { useState } from 'react';
import { RECOMMENDED_COURSES } from '@/data/coursesData';
import CourseCard from './CourseCard';
import CourseFilters from './CourseFilters';

// Cuerpo de la zona clara: el título vive en el PageHero de CoursesPage.
export default function RecommendedCourses() {
  const [filter, setFilter] = useState('all');

  const filteredCourses = filter === 'all'
    ? RECOMMENDED_COURSES
    : RECOMMENDED_COURSES.filter(c => c.category === filter);

  return (
    <section id="recomendaciones" className="pb-14">
      {/* Pestañas de filtro */}
      <div className="px-6 sm:px-10 py-8">
        <CourseFilters
          activeFilter={filter}
          onSelectFilter={setFilter}
          totalCount={RECOMMENDED_COURSES.length}
        />
      </div>

      {/* Tarjetas separadas con borde de 1px para dejar ver los servicios AWS del fondo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4 sm:px-6 [&>*]:border [&>*]:border-black/15 [&>*]:bg-white/90">
        {filteredCourses.map((course, idx) => (
          <CourseCard key={course.id} course={course} index={idx} />
        ))}
      </div>
    </section>
  );
}
