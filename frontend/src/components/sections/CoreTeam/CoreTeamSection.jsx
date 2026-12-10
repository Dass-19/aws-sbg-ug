import React from 'react';
import MemberCard from './MemberCard';
import FacultyAdvisorCard from './FacultyAdvisorCard';
import { CORE_TEAM_MEMBERS } from '@/data/teamData';
import { useCarousel } from '@/hooks/useCarousel';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import { PageHero, LightZone } from '@/components/builder';


export default function CoreTeamSection() {
  const total = CORE_TEAM_MEMBERS.length;
  const {
    currentIndex,
    direction,
    prev,
    next,
    goTo: goToIndex,
    prevIndex,
    nextIndex,
    swipeHandlers,
  } = useCarousel({ totalItems: total });

  const prevMember = CORE_TEAM_MEMBERS[prevIndex];
  const centerMember = CORE_TEAM_MEMBERS[currentIndex];
  const nextMember = CORE_TEAM_MEMBERS[nextIndex];

  return (
    <div id="core-team">
      {/* Banda negra: encabezado + glifo de la sección y Mención de Honor */}
      <PageHero
        code={{ lang: 'bash', line: '$ aws iam list-users --group core-team' }}
        title="AWS SBG Core Team"
        subtitle="Conoce a nuestro mentor académico y a los estudiantes líderes que impulsan las iniciativas Cloud en la Universidad de Guayaquil."
        identity={SECTION_IDENTITY.team}
      >
        <FacultyAdvisorCard className="flex" />
      </PageHero>

      {/* Zona clara: escenario del carrusel; las tarjetas negras quedan como vitrina sobre el papel */}
      <LightZone className="overflow-hidden">
      {/* Escenario del carrusel con swipe táctil */}
      <div className="px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-12 sm:pb-16">
        <div
          className="relative touch-pan-y"
          aria-roledescription="carrusel"
          {...swipeHandlers}
        >
          <ArrowButton onClick={prev} label="Miembro anterior" Icon={ChevronLeft} className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 z-30" />
          <ArrowButton onClick={next} label="Siguiente miembro" Icon={ChevronRight} className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 z-30" />

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,360px)_1fr] gap-6 items-center lg:px-16 select-none">
            {/* Vistas laterales: compactas, atenuadas y clicables */}
            <button
              type="button"
              onClick={prev}
              aria-label={`Ver a ${prevMember.name}`}
              className="hidden lg:block text-left scale-90 opacity-60 hover:opacity-100 transition-all duration-300 cursor-pointer"
            >
              <MemberCard member={prevMember} compact />
            </button>

            <div
              key={`${centerMember.id}-${currentIndex}`}
              className={`relative z-20 w-full max-w-sm mx-auto ${direction === 'right' ? 'animate-carousel-slide-right' : 'animate-carousel-slide-left'} motion-reduce:animate-none`}
            >
              <MemberCard member={centerMember} />
            </div>

            <button
              type="button"
              onClick={next}
              aria-label={`Ver a ${nextMember.name}`}
              className="hidden lg:block text-left scale-90 opacity-60 hover:opacity-100 transition-all duration-300 cursor-pointer"
            >
              <MemberCard member={nextMember} compact />
            </button>
          </div>
        </div>

        {/* Paginación (+ flechas en móvil) */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <ArrowButton onClick={prev} label="Miembro anterior" Icon={ChevronLeft} className="flex lg:hidden" />
          <div className="flex items-center gap-2">
            {CORE_TEAM_MEMBERS.map((member, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  aria-label={`Ver a ${member.name}`}
                  aria-current={isActive}
                  className={`h-2 transition-all duration-300 cursor-pointer ${
                    isActive ? 'w-8 bg-black' : 'w-2 bg-black/20 hover:bg-black/45'
                  }`}
                />
              );
            })}
          </div>
          <ArrowButton onClick={next} label="Siguiente miembro" Icon={ChevronRight} className="flex lg:hidden" />
        </div>
      </div>
      </LightZone>
    </div>
  );
}

function ArrowButton({ onClick, label, Icon, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`${className} w-11 h-11 items-center justify-center bg-white border border-black text-black hover:bg-black hover:text-white transition-colors active:scale-95 cursor-pointer`}
    >
      <Icon className="w-5 h-5" />
    </button>
  );
}
