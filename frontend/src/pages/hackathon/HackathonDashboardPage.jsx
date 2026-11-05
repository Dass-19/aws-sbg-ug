import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Users,
  ShieldCheck,
  CheckSquare,
  QrCode,
  ArrowRight,
  ExternalLink,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hackathonApi } from '@/services/hackathonApi';
import { AuthModal, UserQrModal } from '@/components/auth';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks/useInView';
import { ROUTES } from '@constants';

export default function HackathonDashboardPage() {
  const { user, userProfile, token, isAuthenticated } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [team, setTeam] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  const { ref: heroRef, isInView: heroInView } = useInView({ threshold: 0.1 });
  const { ref: gridRef, isInView: gridInView } = useInView({ threshold: 0.1 });

  // Countdown to Hackathon kickoff: Jan 23, 2027 09:00:00
  const targetDate = new Date('2027-01-23T09:00:00-05:00');
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    };
    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function loadData() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const [teamData, challengeData, submissionData] = await Promise.allSettled([
          hackathonApi.getMyTeam(token),
          hackathonApi.getChallenge(token),
          hackathonApi.getMySubmission(token),
        ]);
        if (teamData.status === 'fulfilled') setTeam(teamData.value);
        if (challengeData.status === 'fulfilled') setChallenge(challengeData.value);
        if (submissionData.status === 'fulfilled') setSubmission(submissionData.value);
      } catch (err) {
        console.warn('Dashboard data fetch:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [token]);

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      {/* Hero Showcase */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8">
        <div
          ref={heroRef}
          className={`transition-all duration-700 ease-out ${
            heroInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Unified Section Header */}
          <SectionHeader
            as="h1"
            code={{ lang: 'bash', line: '$ aws hackathon describe-challenge --domain geospatial-ml --multicloud' }}
            title="AWS Student Builder Hackathon"
            subtitle="El reto mayor de innovación presencial en FCMF · UG: Predicción Geoespacial & Trayectorias (Punto X → Punto Y). Construye modelos analíticos predictivos y despliega con libertad en arquitecturas Multi-Cloud (AWS, Azure o GCP)."
            className="mb-10"
          />

          {/* Highlights Row: Date/Time + Countdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Info Card */}
            <div className="lg:col-span-7 relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />

              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-50 border border-sbg-blue/30 text-sbg-blue text-xs font-mono font-medium">
                  23 DE ENERO, 2027 · GUAYAQUIL
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  Predicción Geoespacial en Situaciones de Búsqueda y Rescate
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Si un suceso ocurre en unas coordenadas de origen <strong className="text-slate-900">X</strong>, ¿en qué cuadrante o punto <strong className="text-slate-900">Y</strong> es probable que se desplace o sea retenido? Modela grafos de movilidad, análisis de tiempos y mapas de calor con total libertad de infraestructura cloud.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-6 mt-6 border-t border-slate-100 text-xs sm:text-sm font-mono text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#ff9900]" />
                  <span>Sábado 23 Enero, 2027</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0F47AD]" />
                  <span>09:00 AM - 18:00 PM (GMT-5)</span>
                </div>
              </div>
            </div>

            {/* Right Countdown Widget */}
            <div className="lg:col-span-5 relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />

              <div>
                <span className="block text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold mb-4">
                  Cuenta Regresiva al Kickoff Oficial
                </span>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-[#08265E]">
                      {String(timeLeft.days).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Días</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-[#08265E]">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Horas</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-[#08265E]">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Min</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-[#ff9900]">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Seg</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                {!isAuthenticated ? (
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="w-full py-3 px-4 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-sm font-extrabold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                  >
                    <span>Iniciar Sesión para Participar</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-semibold text-slate-800 font-sans">
                        Hacker: <span className="text-[#0F47AD] font-bold">{userProfile?.full_name || 'Participante'}</span>
                      </span>
                    </div>
                    <button
                      onClick={() => setShowQrModal(true)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-xs cursor-pointer flex items-center gap-1.5 text-xs font-bold text-[#08265E]"
                      title="Ver mi Gafete QR"
                    >
                      <QrCode className="w-3.5 h-3.5 text-[#0F47AD]" />
                      <span>Mi Ticket QR</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Modules Grid with Staggered Entrance */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {/* Card 1: Inscripción / Mi Equipo */}
          <div
            style={{ transitionDelay: '50ms' }}
            className={`relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-[#0F47AD]/50 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1 flex flex-col justify-between overflow-hidden ${
              gridInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#0F47AD]">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-sans">1. Inscripción & Equipos</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {team
                  ? `Estás en el equipo "${team.name}" con ${team.members?.length || 1} participante(s).`
                  : 'Crea tu escuadrón builder o únete con un código de 6 caracteres (1 a 5 integrantes).'}
              </p>
            </div>
            <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono font-semibold px-2 py-1 rounded bg-slate-100 text-slate-700">
                {team ? `CÓDIGO: #${team.invite_code}` : 'PENDIENTE'}
              </span>
              <Link
                to={ROUTES.HACKATHON.REGISTER}
                className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E] flex items-center gap-1 group"
              >
                <span>{team ? 'Ver Equipo' : 'Inscribirme'}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Card 2: Reto */}
          <div
            style={{ transitionDelay: '150ms' }}
            className={`relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-[#ff9900]/50 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1 flex flex-col justify-between overflow-hidden ${
              gridInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#ff9900]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-sans">2. Reto Geoespacial (X → Y)</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {challenge?.is_unlocked
                  ? challenge.title
                  : 'El reto oficial se desbloqueará puntualmente al inicio del evento.'}
              </p>
            </div>
            <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className={`text-xs font-mono font-semibold px-2 py-1 rounded ${
                challenge?.is_unlocked ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}>
                {challenge?.is_unlocked ? 'DESBLOQUEADO' : 'BLOQUEADO'}
              </span>
              <Link
                to={ROUTES.HACKATHON.CHALLENGE}
                className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E] flex items-center gap-1 group"
              >
                <span>Ver Reto</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Card 3: Entrega */}
          <div
            style={{ transitionDelay: '250ms' }}
            className={`relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-emerald-500/50 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1 flex flex-col justify-between overflow-hidden ${
              gridInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-[#16a34a]" />
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <CheckSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-sans">3. Entrega de Proyecto</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {submission
                  ? `Estado: ${submission.status === 'submitted' ? 'Entrega oficial enviada' : 'Borrador guardado'}`
                  : 'Envía tu repositorio GitHub, diagrama de arquitectura y servicios Cloud utilizados.'}
              </p>
            </div>
            <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className={`text-xs font-mono font-semibold px-2 py-1 rounded ${
                submission?.status === 'submitted' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
              }`}>
                {submission?.status === 'submitted' ? 'ENVIADO' : (submission ? 'BORRADOR' : 'SIN INICIAR')}
              </span>
              <Link
                to={ROUTES.HACKATHON.SUBMISSION}
                className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E] flex items-center gap-1 group"
              >
                <span>{submission ? 'Editar Entrega' : 'Crear Entrega'}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Card 4: Mi Credencial QR */}
          <div
            style={{ transitionDelay: '350ms' }}
            className={`relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-purple-500/50 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1 flex flex-col justify-between overflow-hidden ${
              gridInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-[#9333ea]" />
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-sans">4. Acreditación QR</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Presenta este gafete digital en la entrada del auditorio para tu acreditación presencial antes del pitch.
              </p>
            </div>
            <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className={`text-xs font-mono font-semibold px-2 py-1 rounded ${
                userProfile?.checked_in ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}>
                {userProfile?.checked_in ? 'ACREDITADO' : 'POR VALIDAR'}
              </span>
              {isAuthenticated ? (
                <button
                  onClick={() => setShowQrModal(true)}
                  className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E] flex items-center gap-1 cursor-pointer"
                >
                  <span>Abrir Ticket QR</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E]"
                >
                  Inicia sesión
                </button>
              )}
            </div>
          </div>

          {/* Card 5: Podio y Ceremonia */}
          <div
            style={{ transitionDelay: '450ms' }}
            className={`relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-amber-500/50 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1 flex flex-col justify-between overflow-hidden ${
              gridInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-[#ea580c]" />
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <Trophy className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-sans">5. Podio & Top 3</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Puntajes consolidados de los jurados y modo de ceremonia proyectable para la revelación final.
              </p>
            </div>
            <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono font-semibold px-2 py-1 rounded bg-slate-100 text-slate-700">
                CEREMONIA
              </span>
              <Link
                to={ROUTES.HACKATHON.STAGE}
                className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E] flex items-center gap-1 group"
              >
                <span>Stage Mode</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Ticket Modal */}
      <UserQrModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        teamName={team?.name}
      />

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}
