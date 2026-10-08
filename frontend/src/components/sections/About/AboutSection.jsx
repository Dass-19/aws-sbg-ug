import React from 'react';
import PillarCard from './PillarCard';
import { SectionHeader } from '@components/ui';
import { COMMUNITY_INFO } from '@data';
import { Target, Compass, ArrowRight, Users } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="nosotros" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/4 -left-20 w-[450px] h-[350px] bg-indigo-600/15 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-[#42b4ff]/15 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute -bottom-10 left-1/3 w-[400px] h-[300px] bg-purple-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Nuestra Identidad"
        title="¿Quiénes Somos en AWS SBG UG?"
        subtitle="Construimos comunidad, compartimos conocimiento cloud e impulsamos a la próxima generación de arquitectos e ingenieros de software en la Universidad de Guayaquil."
      />

      {/* Mission & Vision Dual Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
        {/* Mission Card */}
        <div className="relative p-6 sm:p-8 rounded-2xl bg-[#141b24] border border-[#253241] hover:border-[#6366f1]/60 shadow-xl transition-all duration-300 hover:-translate-y-1 group overflow-hidden">
          {/* Top accent strip & radial glow */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#6366f1] via-[#818cf8] to-[#a855f7]" />
          <div
            className="absolute inset-x-0 top-0 h-40 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top left, rgba(99,102,241,0.2), transparent 70%)' }}
          />

          <div className="relative flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#6366f1]/15 border border-[#6366f1]/30 flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-md">
              <Target className="w-6 h-6 text-[#818cf8]" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#818cf8] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-[#6366f1]/10 border border-[#6366f1]/30">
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
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#42b4ff] via-[#60c3ff] to-[#38bdf8]" />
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
        {COMMUNITY_INFO.pillars.map((pillar) => (
          <PillarCard key={pillar.id} pillar={pillar} />
        ))}
      </div>

      {/* Meet Core Team Link Banner */}
      <div className="relative p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#141b24] via-[#161f2c] to-[#141b24] border border-[#253241] hover:border-[#42b4ff]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 group overflow-hidden">
        {/* Top accent strip */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#42b4ff] via-[#818cf8] to-[#ff9900]" />
        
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
        <a
          href="/equipo"
          className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-[#0b0f15] font-extrabold text-xs shadow-md shadow-[#42b4ff]/20 hover:shadow-lg hover:shadow-[#42b4ff]/30 hover:scale-105 active:scale-95 transition-all"
        >
          <span>Ver Todo el Core Team</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
