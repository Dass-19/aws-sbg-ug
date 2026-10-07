import React from 'react';
import PillarCard from './PillarCard';
import { SectionHeader } from '@components/ui';
import { COMMUNITY_INFO } from '@data';
import { Target, Compass } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="nosotros" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <SectionHeader
        badge="Nuestra Identidad"
        title="¿Quiénes Somos en AWS SBG UG?"
        subtitle="Construimos comunidad, compartimos conocimiento cloud e impulsamos a la próxima generación de arquitectos e ingenieros de software en la Universidad de Guayaquil."
      />

      {/* Mission & Vision Dual Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {/* Mission Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#161d26] to-[#111722] border border-[#6366f1]/30 hover:border-[#6366f1]/60 shadow-[0_0_25px_rgba(99,102,241,0.12)] transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#6366f1]/15 border border-[#6366f1]/30 flex items-center justify-center">
              <Target className="w-5 h-5 text-[#818cf8]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-[#818cf8] uppercase tracking-wider font-bold">
                Propósito Fundamental
              </span>
              <h3 className="text-xl font-extrabold text-white">Nuestra Misión</h3>
            </div>
          </div>
          <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            {COMMUNITY_INFO.mission}
          </p>
        </div>

        {/* Vision Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#161d26] to-[#111722] border border-[#42b4ff]/30 hover:border-[#42b4ff]/60 shadow-[0_0_25px_rgba(66,180,255,0.12)] transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#42b4ff]/15 border border-[#42b4ff]/30 flex items-center justify-center">
              <Compass className="w-5 h-5 text-[#42b4ff]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-[#42b4ff] uppercase tracking-wider font-bold">
                Hacia Dónde Vamos
              </span>
              <h3 className="text-xl font-extrabold text-white">Nuestra Visión</h3>
            </div>
          </div>
          <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {COMMUNITY_INFO.pillars.map((pillar) => (
          <PillarCard key={pillar.id} pillar={pillar} />
        ))}
      </div>
    </section>
  );
}
