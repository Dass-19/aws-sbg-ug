import React, { useState, useEffect, useCallback } from 'react';
import { SectionHeader } from '@components/ui';
import MemberCard from './MemberCard';
import { CORE_TEAM_MEMBERS } from '@/data/teamData';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CoreTeamSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState('right');
  const total = CORE_TEAM_MEMBERS.length;

  const prev = useCallback(() => {
    setDirection('left');
    setCurrentIndex((curr) => (curr - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    setDirection('right');
    setCurrentIndex((curr) => (curr + 1) % total);
  }, [total]);

  const goToIndex = (idx) => {
    if (idx === currentIndex) return;
    setDirection(idx > currentIndex ? 'right' : 'left');
    setCurrentIndex(idx);
  };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prev, next]);

  const prevIndex = (currentIndex - 1 + total) % total;
  const centerIndex = currentIndex;
  const nextIndex = (currentIndex + 1) % total;

  const prevMember = CORE_TEAM_MEMBERS[prevIndex];
  const centerMember = CORE_TEAM_MEMBERS[centerIndex];
  const nextMember = CORE_TEAM_MEMBERS[nextIndex];
  const accent = centerMember.accentHex || '#42b4ff';

  return (
    <section id="core-team" className="relative pt-2 pb-6 sm:pt-4 sm:pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute bottom-10 -left-20 w-[500px] h-[400px] bg-[#42b4ff]/15 blur-[140px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Equipo & Liderazgo"
        code={{ lang: 'bash', line: "$ aws iam list-users --group core-team" }}
        title="Core Team · AWS SBG UG"
        subtitle="Conoce a los estudiantes y líderes que impulsan las iniciativas, workshops y actividades de computación en la nube en la Universidad de Guayaquil."
        className="mb-3 sm:mb-4"
      />

      {/* Carousel stage */}
      <div className="relative mt-2" aria-roledescription="carrusel">
        <ArrowButton onClick={prev} label="Miembro anterior" Icon={ChevronLeft} className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 z-30" />
        <ArrowButton onClick={next} label="Siguiente miembro" Icon={ChevronRight} className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 z-30" />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,360px)_1fr] gap-6 items-center lg:px-16">
          {/* Side previews: compact, dimmed, clickable */}
          <button
            type="button"
            onClick={prev}
            aria-label={`Ver a ${prevMember.name}`}
            className="hidden lg:block text-left scale-90 brightness-[.4] hover:brightness-75 transition-all duration-300 cursor-pointer"
          >
            <MemberCard member={prevMember} compact />
          </button>

          <div
            key={`${centerMember.id}-${currentIndex}`}
            className={`relative z-20 w-full max-w-sm mx-auto rounded-3xl ${direction === 'right' ? 'animate-carousel-slide-right' : 'animate-carousel-slide-left'}`}
            style={{ boxShadow: `0 25px 70px -25px ${accent}80, 0 0 0 1px ${accent}55` }}
          >
            <MemberCard member={centerMember} />
          </div>

          <button
            type="button"
            onClick={next}
            aria-label={`Ver a ${nextMember.name}`}
            className="hidden lg:block text-left scale-90 brightness-[.4] hover:brightness-75 transition-all duration-300 cursor-pointer"
          >
            <MemberCard member={nextMember} compact />
          </button>
        </div>
      </div>

      {/* Pagination (+ arrows on mobile) */}
      <div className="flex items-center justify-center gap-4 mt-6">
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
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? 'w-8' : 'w-2 bg-[#253241] hover:bg-slate-500'
                }`}
                style={isActive ? { background: member.accentHex } : undefined}
              />
            );
          })}
        </div>
        <ArrowButton onClick={next} label="Siguiente miembro" Icon={ChevronRight} className="flex lg:hidden" />
      </div>
    </section>
  );
}

function ArrowButton({ onClick, label, Icon, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`${className} w-11 h-11 items-center justify-center rounded-full bg-[#0f151e]/90 border border-[#253241] text-[#42b4ff] hover:text-white hover:border-[#42b4ff]/70 hover:bg-[#16202e] transition-all active:scale-95 cursor-pointer backdrop-blur-md`}
    >
      <Icon className="w-5 h-5" />
    </button>
  );
}
