import React from 'react';
import { Link } from 'react-router-dom';
import PillarCard from './PillarCard';
import { SectionHeader } from '@components/ui';
import { COMMUNITY_INFO } from '@/data/communityData';
import { Target, Compass, ArrowRight } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

export default function AboutSection() {
  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: cardsRef, isInView: cardsInView } = useInView({ threshold: 0.1 });
  const { ref: pillarsRef, isInView: pillarsInView } = useInView({ threshold: 0.1 });
  const { ref: bannerRef, isInView: bannerInView } = useInView({ threshold: 0.1 });

  return (
    <section id="nosotros" className="relative pt-6 sm:pt-8 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#42b4ff]/15 blur-[140px] rounded-full pointer-events-none -z-10" />

      {/* Animated Section Header */}
      <div
        ref={headerRef}
        className={`transition-all duration-700 ease-out ${
          headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <SectionHeader
          as="h1"
          badge="Nuestra Identidad"
          code={{ lang: 'python', line: "class ComunidadUG(AWSStudentBuilderGroup):" }}
          title="¿Quiénes Somos en AWS SBG UG?"
          subtitle="Construimos comunidad, compartimos conocimiento cloud e impulsamos a la próxima generación de ingenieros en la Universidad de Guayaquil."
        />
      </div>

      {/* Mission & Vision Dual Cards */}
      <div
        ref={cardsRef}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14"
      >
        {/* Mission Card */}
        <div
          style={{ transitionDelay: '100ms' }}
          className={`relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 hover:border-[#9333ea]/60 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1.5 group overflow-hidden ${
            cardsInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
          }`}
        >
          {/* Top accent strip */}
          <div className="absolute inset-x-0 top-0 h-1 bg-[#9333ea]" />

          <div className="relative flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 shadow-sm">
              <Target className="w-6 h-6 text-[#9333ea]" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-[#9333ea] transition-colors mt-1">
                Nuestra Misión
              </h3>
            </div>
          </div>
          <p className="relative text-xs sm:text-sm text-slate-600 leading-relaxed">
            {COMMUNITY_INFO.mission}
          </p>
        </div>

        {/* Vision Card */}
        <div
          style={{ transitionDelay: '250ms' }}
          className={`relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 hover:border-[#0F47AD]/60 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1.5 group overflow-hidden ${
            cardsInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
          }`}
        >
          {/* Top accent strip */}
          <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />

          <div className="relative flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 shadow-sm">
              <Compass className="w-6 h-6 text-[#0F47AD]" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-[#0F47AD] transition-colors mt-1">
                Nuestra Visión
              </h3>
            </div>
          </div>
          <p className="relative text-xs sm:text-sm text-slate-600 leading-relaxed">
            {COMMUNITY_INFO.vision}
          </p>
        </div>
      </div>

      {/* 4 Pillars Section */}
      <div ref={pillarsRef}>
        <div
          className={`text-center max-w-2xl mx-auto mb-8 transition-all duration-700 ease-out ${
            pillarsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Los 4 Pilares de Nuestra Comunidad
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Bases sobre las cuales construimos cada taller, reto y sesión técnica en la FCMF.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {COMMUNITY_INFO.pillars.map((pillar, idx) => (
            <PillarCard
              key={pillar.id}
              pillar={pillar}
              index={idx}
              isVisible={pillarsInView}
              delay={idx * 120}
            />
          ))}
        </div>
      </div>

      {/* Meet Core Team Link Banner */}
      <div
        ref={bannerRef}
        style={{ transitionDelay: '150ms' }}
        className={`relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 hover:border-[#0F47AD]/40 shadow-sm hover:shadow-md transition-all duration-700 ease-out flex flex-col sm:flex-row items-center justify-between gap-6 group overflow-hidden ${
          bannerInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.99]'
        }`}
      >
        {/* Top accent strip */}
        <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
        
        <div className="text-center sm:text-left">
          <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 group-hover:text-[#0F47AD] transition-colors">
            Conoce a los integrantes del Core Team
          </h4>
          <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
            Estudiantes de la Universidad de Guayaquil que coordinan workshops, mentorías de certificación, contenidos y alianzas tech.
          </p>
        </div>
        <Link
          to="/aws/team"
          className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F47AD] text-white font-extrabold text-xs hover:bg-[#0c398a] active:scale-95 transition-all shadow-md group-hover:shadow-lg group-hover:shadow-[#0F47AD]/20"
        >
          <span>Ver Todo el Core Team</span>
          <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
