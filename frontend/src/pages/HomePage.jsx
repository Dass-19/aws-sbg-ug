import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CommunityHero } from '@components/sections/CommunityHero';
import { COMMUNITY_INFO } from '@data';
import { ArrowRight, Flame, Calendar, Image, Award, Gift, Sparkles, CheckCircle2 } from 'lucide-react';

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
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#42b4ff] uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explora el Portal</span>
            </div>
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
            to="/nosotros"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#42b4ff]/60 shadow-lg hover:shadow-[0_0_30px_rgba(66,180,255,0.2)] transition-all duration-200 flex flex-col justify-between"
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
            to="/legado"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#6366f1]/60 shadow-lg hover:shadow-[0_0_30px_rgba(99,102,241,0.2)] transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#6366f1]/10 border border-[#6366f1]/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Flame className="w-6 h-6 text-[#818cf8]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#818cf8] transition-colors mb-2">
                Origen & Entrega de Posta
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                La historia de cómo nació AWS Cloud Club UG bajo el liderazgo del fundador Erick Campuzano y la transición a SBG.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#818cf8] pt-4 border-t border-[#253241]/60">
              <span>Ver línea de tiempo</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Eventos & Talleres */}
          <Link
            to="/eventos"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#42b4ff]/60 shadow-lg hover:shadow-[0_0_30px_rgba(66,180,255,0.2)] transition-all duration-200 flex flex-col justify-between"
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

          {/* Card 4: Galería de Fotos */}
          <Link
            to="/galeria"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#6366f1]/60 shadow-lg hover:shadow-[0_0_30px_rgba(99,102,241,0.2)] transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#6366f1]/10 border border-[#6366f1]/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Image className="w-6 h-6 text-[#818cf8]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#818cf8] transition-colors mb-2">
                Galería de Fotos & Momentos
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Colección fotográfica de nuestros talleres presenciales, laboratorios de cómputo y conferencias comunitarias.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#818cf8] pt-4 border-t border-[#253241]/60">
              <span>Abrir galería</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 5: Badges & Insignias */}
          <Link
            to="/badges"
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#161d26] to-[#0f141c] border border-[#253241] hover:border-[#42b4ff]/60 shadow-lg hover:shadow-[0_0_30px_rgba(66,180,255,0.2)] transition-all duration-200 flex flex-col justify-between"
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
            className="group p-6 rounded-2xl bg-gradient-to-b from-[#1e1738] to-[#111722] border border-[#6366f1]/40 hover:border-[#a855f7] shadow-lg hover:shadow-[0_0_30px_rgba(168,85,247,0.25)] transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#a855f7]/15 border border-[#a855f7]/40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Gift className="w-6 h-6 text-[#c084fc]" />
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-[#c084fc] transition-colors mb-2">
                Guía de Beneficios Estudiantiles
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                Aprende paso a paso cómo verificar tu condición de estudiante vía SheerID y canjear tus $30 de crédito en AWS.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#c084fc] pt-4 border-t border-[#6366f1]/40">
              <span>Acceder a la guía</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
