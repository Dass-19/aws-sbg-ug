import React from 'react';
import { RecommendedCourses } from '@components/sections/Courses';
import { DarkPage, PageHero, LightZone } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Franja negra con el título + zona clara con filtros y cursos (ADR-011).
export default function CoursesPage() {
  return (
    <DarkPage className="animate-in fade-in duration-200">
      <PageHero
        code={{ lang: 'python', line: "lazy import skill_builder as sb" }}
        title="Cursos que te recomendamos como comunidad"
        subtitle={
          <>
            Entre los más de 900 cursos disponibles en Skill Builder, desde el grupo seleccionamos estos <strong className="text-black">cursos esenciales</strong> para que arranques con bases sólidas en la nube y práctica real en consola.
          </>
        }
        identity={SECTION_IDENTITY.courses}
      />
      <LightZone>
        <RecommendedCourses />
      </LightZone>
    </DarkPage>
  );
}
