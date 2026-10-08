import React from 'react';
import { Link } from 'react-router-dom';
import PillarCard from './PillarCard';
import { SectionHeader } from '@components/ui';
import { COMMUNITY_INFO } from '@/data/communityData';
import { Target, Compass, ArrowRight, Users } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="nosotros" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#42b4ff]/15 blur-[140px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Nuestra Identidad"
        code={{ lang: 'python', line: "class ComunidadUG(AWSStudentBuilderGroup):" }}
        title="¿Quiénes Somos en AWS SBG UG?"
        subtitle="Construimos comunidad, compartimos conocimiento cloud e impulsamos a la próxima generación de arquitectos e ingenieros de software en la Universidad de Guayaquil."
      />

      {/* Mission & Vision Dual Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
        {/* Mission Card */}
        <div className="relative p-6 sm:p-8 rounded-2xl bg-[#141b24] border border-[#253241] hover:border-[#ad5cff]/60 shadow-xl transition-all duration-300 hover:-translate-y-1 group overflow-hidden">
          {/* Top accent strip & radial glow */}
          <div className="absolute inset-x-0 top-0 h-1 bg-[#ad5cff]" />
          <div
            className="absolute inset-x-0 top-0 h-40 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top left, rgba(173,92,255,0.2), transparent 70%)' }}
          />

          <div className="relative flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#ad5cff]/15 border border-[#ad5cff]/30 flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-md">
              <Target className="w-6 h-6 text-[#ad5cff]" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#ad5cff] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-[#ad5cff]/10 border border-[#ad5cff]/30">
                Propósito Fundamental
              </span>
              <h3 className="text-xl font-extrabold text-white mt-1">Nuestra Misión</h3>
            </div>
          </div>
          <p className="relative text-xs sm:text-sm text-slate-300 leading-relaxed">
            {COMMUNITY_INFO.mission}
          </p>
        </div>

        {/* Vision Card */}
        <div className="relative p-6 sm:p-8 rounded-2xl bg-[#141b24] border border-[#253241] hover:border-[#42b4ff]/60 shadow-xl transition-all duration-300 hover:-translate-y-1 group overflow-hidden">
          {/* Top accent strip & radial glow */}
          <div className="absolute inset-x-0 top-0 h-1 bg-[#42b4ff]" />
          <div
            className="absolute inset-x-0 top-0 h-40 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top left, rgba(66,180,255,0.2), transparent 70%)' }}
          />

          <div className="relative flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#42b4ff]/15 border border-[#42b4ff]/30 flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-md">
              <Compass className="w-6 h-6 text-[#42b4ff]" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#42b4ff] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-[#42b4ff]/10 border border-[#42b4ff]/30">
                Hacia Dónde Vamos
              </span>
              <h3 className="text-xl font-extrabold text-white mt-1">Nuestra Visión</h3>
            </div>
          </div>
          <p className="relative text-xs sm:text-sm text-slate-300 leading-relaxed">
            {COMMUNITY_INFO.vision}
          </p>
        </div>
      </div>

      {/* 4 Pillars Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h3 className="text-xl sm:text-2xl font-extrabold text-white">
          Los 4 Pilares de Nuestra Comunidad
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Bases sobre las cuales construimos cada taller, reto y sesión técnica en la FCMF.
        </p>
      </div>

      {/* 4 Pillars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
        {COMMUNITY_INFO.pillars.map((pillar, idx) => (
          <PillarCard key={pillar.id} pillar={pillar} index={idx} />
        ))}
      </div>

      {/* Meet Core Team Link Banner */}
      <div className="relative p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#141b24] via-[#161f2c] to-[#141b24] border border-[#253241] hover:border-[#42b4ff]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 group overflow-hidden">
        {/* Top accent strip */}
        <div className="absolute inset-x-0 top-0 h-1 bg-[#42b4ff]" />
        
        <div className="text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
            <Users className="w-4 h-4 text-[#42b4ff]" />
            <span className="text-[11px] font-mono text-[#42b4ff] uppercase tracking-wider font-bold">
              Personas detrás del movimiento
            </span>
          </div>
          <h4 className="text-lg sm:text-xl font-extrabold text-white">
            Conoce a los integrantes del Core Team
          </h4>
          <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
            Estudiantes de la Universidad de Guayaquil que coordinan workshops, mentorías de certificación, contenidos y alianzas tech.
          </p>
        </div>
        <Link
          to="/team"
          className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#42b4ff] text-[#161d26] font-extrabold text-xs hover:bg-[#60c3ff] active:scale-95 transition-colors"
        >
          <span>Ver Todo el Core Team</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
