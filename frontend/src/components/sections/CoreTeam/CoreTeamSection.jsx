import React, { useState, useMemo } from 'react';
import { SectionHeader } from '@components/ui';
import MemberCard from './MemberCard';
import { CORE_TEAM_MEMBERS, TEAM_ROLES_FILTER } from '@data';
import { Users, UserPlus, Sparkles, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CoreTeamSection() {
  const [selectedRole, setSelectedRole] = useState('all');

  const filteredMembers = useMemo(() => {
    if (selectedRole === 'all') return CORE_TEAM_MEMBERS;
    return CORE_TEAM_MEMBERS.filter((m) => m.area === selectedRole);
  }, [selectedRole]);

  return (
    <section id="core-team" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/4 -right-20 w-[500px] h-[350px] bg-indigo-600/15 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-[#42b4ff]/12 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-2/3 right-1/4 w-[400px] h-[300px] bg-amber-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Equipo & Liderazgo"
        title="Core Team · AWS SBG UG"
        subtitle="Conoce a los estudiantes y líderes que impulsan las iniciativas, workshops y actividades de computación en la nube en la Universidad de Guayaquil."
      />

      {/* Role Filters */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
        {TEAM_ROLES_FILTER.map((filter) => {
          const isActive = selectedRole === filter.id;
          return (
            <button
              key={filter.id}
              onClick={() => setSelectedRole(filter.id)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[#42b4ff] text-[#0b0f15] font-bold shadow-lg shadow-[#42b4ff]/25 scale-105'
                  : 'bg-[#141b24] text-slate-300 hover:text-white border border-[#253241] hover:border-[#42b4ff]/40'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Core Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
        {filteredMembers.map((member) => (
          <MemberCard key={member.id} member={member} />
        ))}
      </div>

      {/* Call to Action: Join Core Team / Community Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#141b24] via-[#161f2c] to-[#141b24] border border-[#42b4ff]/30 p-8 sm:p-10 shadow-2xl text-center group">
        {/* Top accent strip */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#42b4ff] via-[#818cf8] to-[#ff9900]" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#42b4ff]/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#42b4ff]/10 border border-[#42b4ff]/30 text-[#42b4ff] text-xs font-mono uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Convocatoria Abierta & Voluntariado
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
            ¿Quieres ser parte del Core Team de AWS SBG UG?
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            Si eres estudiante de la Universidad de Guayaquil y te apasiona Cloud, Inteligencia Artificial, diseño o gestión de comunidades, únete a la organización de nuestros próximos eventos y workshops.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contacto"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-[#0b0f15] font-extrabold text-sm hover:shadow-[0_0_25px_rgba(66,180,255,0.4)] transition-all duration-200 shadow-lg hover:scale-105"
            >
              <UserPlus className="w-4 h-4" />
              Contáctanos para Unirte
            </Link>
            <a
              href="https://chat.whatsapp.com/JcP04n8PYVkJtsconrsy0e?mode=gi_t"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0f151e] border border-emerald-500/40 text-emerald-400 font-bold text-sm hover:bg-emerald-500/15 hover:border-emerald-400 transition-all duration-200"
            >
              <MessageCircle className="w-4 h-4" />
              Grupo Oficial de WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
