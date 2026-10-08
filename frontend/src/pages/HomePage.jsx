import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CommunityHero } from '@components/sections/CommunityHero';
import { ArrowRight, Flame, Calendar, UserCheck, Award, Gift, Sparkles } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="animate-in fade-in duration-200">
      {/* Hero Section */}
      <CommunityHero onExploreBenefits={() => navigate('/rewards')} />

      {/* Quick Navigation / Spotlight Grid */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#253241]">
          <div>
            <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-2">
              <span className="text-slate-500 mr-2">bash</span>
              <span className="text-[#94a3b8]">$ ls ~/portal-sbg-ug</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Ecosistema de la Comunidad
            </h2>
          </div>
          <span className="hidden sm:inline-block text-xs font-mono text-slate-400">
            FCMF · Universidad de Guayaquil
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Sobre Nosotros & Pilares */}
          <Link
            to="/about"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#42b4ff]/60 shadow-lg transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#42b4ff]/10 border border-[#42b4ff]/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6 text-[#42b4ff]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#42b4ff] transition-colors mb-2">
                Nuestra Identidad & Pilares
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Conoce la misión, visión institucional y los 4 pilares estratégicos que impulsan nuestro crecimiento en la UG.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#42b4ff] pt-4 border-t border-[#253241]/60">
              <span>Conocer más</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 2: Origen Cloud Clubs */}
          <Link
            to="/legacy"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#ad5cff]/60 shadow-lg transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#ad5cff]/10 border border-[#ad5cff]/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Flame className="w-6 h-6 text-[#ad5cff]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#ad5cff] transition-colors mb-2">
                Origen & Entrega de Posta
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                La historia de cómo nació AWS Cloud Club UG bajo el liderazgo del fundador Erick Campuzano y la transición a SBG.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#ad5cff] pt-4 border-t border-[#253241]/60">
              <span>Ver línea de tiempo</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Eventos & Talleres */}
          <Link
            to="/events"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#42b4ff]/60 shadow-lg transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#42b4ff]/10 border border-[#42b4ff]/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 text-[#42b4ff]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#42b4ff] transition-colors mb-2">
                Eventos & Community Days
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Talleres prácticos organizados en laboratorios UG y nuestro apoyo logístico en conferencias nacionales.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#42b4ff] pt-4 border-t border-[#253241]/60">
              <span>Explorar eventos</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 4: SBG Core Team */}
          <Link
            to="/team"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#ad5cff]/60 shadow-lg transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#ad5cff]/10 border border-[#ad5cff]/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <UserCheck className="w-6 h-6 text-[#ad5cff]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#ad5cff] transition-colors mb-2">
                SBG Core Team & Liderazgo
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Conoce a los estudiantes y líderes que coordinan workshops, mentorías de certificación y alianzas tecnológicas en la UG.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#ad5cff] pt-4 border-t border-[#253241]/60">
              <span>Ver integrantes</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 5: Badges & Insignias */}
          <Link
            to="/badges"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#42b4ff]/60 shadow-lg transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#42b4ff]/10 border border-[#42b4ff]/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Award className="w-6 h-6 text-[#42b4ff]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#42b4ff] transition-colors mb-2">
                Insignias & Badges
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Demuestra tus habilidades completando retos oficiales y registra tus badges obtenidos en la plataforma.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#42b4ff] pt-4 border-t border-[#253241]/60">
              <span>Ver catálogo</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 6: Student Rewards ($30 + 12M) */}
          <Link
            to="/rewards"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#1e1738] to-[#111722] border border-[#ad5cff]/40 hover:border-[#ad5cff] shadow-lg transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#ad5cff]/15 border border-[#ad5cff]/40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Gift className="w-6 h-6 text-[#ad5cff]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#ad5cff] transition-colors mb-2">
                Guía de Beneficios Estudiantiles
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                Aprende paso a paso cómo verificar tu condición de estudiante vía SheerID y canjear tus $30 de crédito en AWS.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#ad5cff] pt-4 border-t border-[#ad5cff]/40">
              <span>Acceder a la guía</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
