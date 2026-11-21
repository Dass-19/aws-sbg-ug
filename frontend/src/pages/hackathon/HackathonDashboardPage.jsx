import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Users,
  ShieldCheck,
  CheckSquare,
  ClipboardCheck,
  QrCode,
  ArrowRight,
  ExternalLink,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hackathonApi } from '@/services/hackathonApi';
import { AuthModal, UserQrModal } from '@/components/auth';
import { PublicTeaserText, SectionHeader } from '@/components/ui';
import HackathonDiscoverSections from '@/components/sections/Hackathon/HackathonDiscoverSections';
import { useCountdown, useInView } from '@/hooks';
import {
  PUBLIC_TEASER,
  PUBLIC_TITLE,
  formatEventDateBadge,
  formatEventDateLong,
  formatEventTimeRange,
} from '@/data';
import { ROUTES } from '@constants';

export default function HackathonDashboardPage() {
  const { userProfile, token, isAuthenticated } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [team, setTeam] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  const isOrganizer = userProfile?.role === 'organizer' || userProfile?.role === 'admin';

  const { ref: heroRef, isInView: heroInView } = useInView({ threshold: 0.1 });
  const { ref: gridRef, isInView: gridInView } = useInView({ threshold: 0.1 });

  const timeLeft = useCountdown(challenge?.release_at);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const challengePromise = hackathonApi.getChallenge(token);
        const [challengeResult, teamResult, submissionResult] = await Promise.allSettled([
          challengePromise,
          token ? hackathonApi.getMyTeam(token) : Promise.resolve(null),
          token ? hackathonApi.getMySubmission(token) : Promise.resolve(null),
        ]);
        if (!active) return;

        setChallenge(challengeResult.status === 'fulfilled' ? challengeResult.value : null);
        setTeam(teamResult.status === 'fulfilled' ? teamResult.value : null);
        setSubmission(submissionResult.status === 'fulfilled' ? submissionResult.value : null);
      } catch (err) {
        console.warn('Dashboard data fetch:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [token]);

  const dateBadge = formatEventDateBadge(challenge?.release_at);
  const dateLong = formatEventDateLong(challenge?.release_at);
  const timeRange = formatEventTimeRange(challenge?.release_at, challenge?.deadline_at);

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[360px] bg-[#42b4ff]/15 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-[#ff9900]/8 blur-[130px] rounded-full pointer-events-none -z-10" />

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
            code={{ lang: 'bash', line: '$ aws hackathon describe-event --id sbg-2027' }}
            title="AWS Student Builder Hackathon"
            subtitle={<PublicTeaserText text={PUBLIC_TEASER} />}
            className="mb-10"
          />

          {/* Highlights Row: Date/Time + Countdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Info Card */}
            <div className="lg:col-span-7 relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />

              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-50 border border-sbg-blue/30 text-sbg-blue text-xs font-mono font-medium">
                  {dateBadge || 'HORARIO NO DISPONIBLE'}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  {PUBLIC_TITLE}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  <PublicTeaserText text={PUBLIC_TEASER} />
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-6 mt-6 border-t border-slate-100 text-xs sm:text-sm font-mono text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#ff9900]" />
                  <span>{dateLong || 'Horario no disponible'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0F47AD]" />
                  <span>{timeRange || 'Horario no disponible'}</span>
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
                {timeLeft ? (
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
                ) : (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs font-mono text-slate-500">
                    {loading ? 'Consultando horario…' : 'Horario no disponible'}
                  </div>
                )}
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
              <h3 className="text-lg font-bold text-slate-900 font-sans">2. Reto Oficial</h3>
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
                  ? `Estado: ${
                      submission.status === 'submitted'
                        ? submission.auto_submitted
                          ? 'Autoentregada al cierre'
                          : 'Entrega oficial enviada'
                        : 'Borrador guardado'
                    }`
                  : 'Envía tu repositorio GitHub, servicios de AWS desplegados y tecnologías utilizadas.'}
              </p>
            </div>
            <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className={`text-xs font-mono font-semibold px-2 py-1 rounded ${
                submission?.status === 'submitted' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
              }`}>
                {submission?.status === 'submitted'
                  ? submission?.auto_submitted
                    ? 'AUTOENTREGADA'
                    : 'ENVIADO'
                  : submission
                  ? 'BORRADOR'
                  : 'SIN INICIAR'}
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

          {/* Card 5: Podio y Ceremonia (solo organizadores/admin) */}
          {isOrganizer && (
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
          )}

          {/* Card 6: Estado por Jurado (solo organizadores/admin) */}
          {isOrganizer && (
            <div
              style={{ transitionDelay: '500ms' }}
              className={`relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-[#08265E]/50 shadow-sm hover:shadow-md transition-all duration-700 ease-out hover:-translate-y-1 flex flex-col justify-between overflow-hidden ${
                gridInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-[#08265E]" />
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#08265E]">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-sans">6. Estado de Jurados</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Supervisa cuántas entregas completó cada jurado antes de cerrar la jornada y abrir el podio.
                </p>
              </div>
              <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-mono font-semibold px-2 py-1 rounded bg-slate-100 text-slate-700">
                  STAFF
                </span>
                <Link
                  to={ROUTES.HACKATHON.JUDGES}
                  className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E] flex items-center gap-1 group"
                >
                  <span>Ver Avance</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Secciones públicas: Guía 01-05, Agenda, Carrusel de Jurados, Premios, Sponsors y FAQ */}
      <HackathonDiscoverSections />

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
