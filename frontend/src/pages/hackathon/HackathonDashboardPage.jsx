import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ChevronDown,
  Clock,
  Cloud,
  Users,
  ShieldCheck,
  CheckSquare,
  ClipboardCheck,
  QrCode,
  ArrowRight,
  ExternalLink,
  Trophy,
  MapPin,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hackathonApi } from '@/services/hackathonApi';
import { AuthModal, UserQrModal } from '@/components/auth';
import { PublicTeaserText, SectionHeader } from '@/components/ui';
import HackathonDiscoverSections from '@/components/sections/Hackathon/HackathonDiscoverSections';
import { useCountdown } from '@/hooks';
import {
  HACKATHON_CHALLENGE_RELEASE_AT,
  HACKATHON_HOOKS,
  HACKATHON_REGISTRATION_OPENS_AT,
  HACKATHON_VENUE,
  PUBLIC_TEASER,
  PUBLIC_TITLE,
  formatEventDateLong,
  formatEventTimeRange,
  isHackathonRouteUnlocked,
} from '@/data';
import { ROUTES, COLORS } from '@constants';

const HOOK_ICONS = {
  'data-aws': Cloud,
  'open-all': GraduationCap,
  'learning-prize': Sparkles,
};

export default function HackathonDashboardPage() {
  const { userProfile, token, isAuthenticated } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [countdownExpanded, setCountdownExpanded] = useState(false);
  const [team, setTeam] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const role = userProfile?.role;
  const isOrganizer = role === 'organizer' || role === 'admin';
  const isJudge = role === 'judge';

  const timeLeft = useCountdown(challenge?.release_at);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const challengePromise = hackathonApi.getChallenge(token);
        const [challengeResult, teamResult, submissionResult] = await Promise.allSettled([
          challengePromise,
          token && !isJudge ? hackathonApi.getMyTeam(token) : Promise.resolve(null),
          token && !isJudge ? hackathonApi.getMySubmission(token) : Promise.resolve(null),
        ]);
        if (!active) return;

        setChallenge(challengeResult.status === 'fulfilled' ? challengeResult.value : null);
        setTeam(teamResult.status === 'fulfilled' ? teamResult.value : null);
        setSubmission(submissionResult.status === 'fulfilled' ? submissionResult.value : null);
      } catch (err) {
        console.warn('Dashboard data fetch:', err);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [token, isJudge]);

  const dateLong = formatEventDateLong(challenge?.release_at);
  const timeRange = formatEventTimeRange(challenge?.release_at, challenge?.deadline_at);

  // Redirecciones a las demás páginas del Hackathon (ubicadas justo antes del FAQ)
  const quickAccessSection = (
    <section
      aria-labelledby="hackathon-modules-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <SectionHeader
        id="hackathon-modules-heading"
        as="h2"
        code={{ lang: 'rust', line: 'let workspace = HackathonPortal::open("sbg-ug")?;' }}
        title="Accesos del Portal del Hackathon"
        subtitle="Accede directamente a cada herramienta de participación, acreditación y gestión del evento."
        className="mb-8"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Inscripción (oculto para jurados) */}
        {!isJudge && (
          <div
            className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-sbg-blue/50 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
            style={{ borderTopWidth: '3px', borderTopStyle: 'solid', borderTopColor: COLORS.ugBlue }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-sbg-blue shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Inscripción &amp; Equipos
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {team
                  ? `Estás en el equipo "${team.name}" con ${team.members?.length || 1} participante(s).`
                  : 'Crea tu escuadrón builder o únete con un código de 6 caracteres (1 a 5 integrantes).'}
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              {isHackathonRouteUnlocked(HACKATHON_REGISTRATION_OPENS_AT, userProfile?.role) ? (
                <Link
                  to={ROUTES.HACKATHON.REGISTER}
                  className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker inline-flex items-center gap-1"
                >
                  <span>{team ? 'Ver Equipo' : 'Inscribirme'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              ) : (
                <span className="text-xs font-mono font-semibold text-slate-400">
                  Abre 18 dic · 10:00 AM
                </span>
              )}
            </div>
          </div>
        )}

        {/* Reto Oficial (oculto para jurados) */}
        {!isJudge && (
          <div
            className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-aws-orange/50 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
            style={{ borderTopWidth: '3px', borderTopStyle: 'solid', borderTopColor: COLORS.awsOrange }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-aws-orange shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Reto Oficial
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {challenge?.is_unlocked
                  ? challenge.title
                  : 'Consulta el eje temático, los lineamientos oficiales y el enunciado completo al inicio del evento.'}
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              {isAuthenticated ? (
                <Link
                  to={ROUTES.HACKATHON.CHALLENGE}
                  className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker inline-flex items-center gap-1"
                >
                  <span>Ver Reto</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker cursor-pointer"
                >
                  Inicia sesión
                </button>
              )}
            </div>
          </div>
        )}

        {/* Entrega de Proyecto (oculto para jurados) */}
        {!isJudge && (
          <div
            className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-emerald-500/50 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
            style={{ borderTopWidth: '3px', borderTopStyle: 'solid', borderTopColor: '#16a34a' }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Entrega de Proyecto
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {submission
                  ? submission.status === 'submitted'
                    ? submission.auto_submitted
                      ? 'Tu entrega quedó registrada automáticamente al cierre oficial.'
                      : 'Tu entrega oficial ya fue registrada en la plataforma.'
                    : 'Tienes un borrador guardado listo para completar y enviar.'
                  : 'Registra tu repositorio GitHub, servicios de AWS desplegados y tecnologías utilizadas.'}
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              {!isHackathonRouteUnlocked(HACKATHON_CHALLENGE_RELEASE_AT, userProfile?.role) ? (
                <span className="text-xs font-mono font-semibold text-slate-400">
                  Disponible 23 ene · 09:00 AM
                </span>
              ) : isAuthenticated ? (
                <Link
                  to={ROUTES.HACKATHON.SUBMISSION}
                  className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker inline-flex items-center gap-1"
                >
                  <span>{submission ? 'Ver Entrega' : 'Crear Entrega'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker cursor-pointer"
                >
                  Inicia sesión
                </button>
              )}
            </div>
          </div>
        )}

        {/* Acreditación QR */}
        <div
          className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-purple-500/50 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
          style={{ borderTopWidth: '3px', borderTopStyle: 'solid', borderTopColor: '#9333ea' }}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 shrink-0 transition-transform duration-300 group-hover:scale-105">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Acreditación QR
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Presenta tu gafete digital único en el ingreso del auditorio para tu check-in presencial antes del pitch.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Abrir Ticket QR</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker cursor-pointer"
              >
                Inicia sesión
              </button>
            )}
          </div>
        </div>

        {/* Evaluación (para jurados) */}
        {isJudge && (
          <div
            className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-sbg-blue/50 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
            style={{ borderTopWidth: '3px', borderTopStyle: 'solid', borderTopColor: COLORS.ugBlue }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-sbg-blue shrink-0">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Evaluación &amp; Rúbrica
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Califica los proyectos enviados con la rúbrica ponderada oficial y consulta el ranking en vivo.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              <Link
                to={ROUTES.HACKATHON.EVALUATION}
                className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker inline-flex items-center gap-1"
              >
                <span>Ir a Evaluación</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}

        {/* Podio & Top 3 (solo organizadores/admin) */}
        {isOrganizer && (
          <div
            className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-amber-500/50 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
            style={{ borderTopWidth: '3px', borderTopStyle: 'solid', borderTopColor: '#ea580c' }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <Trophy className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Podio &amp; Top 3
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Puntajes consolidados de los jurados y modo de ceremonia proyectable para la revelación final.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              <Link
                to={ROUTES.HACKATHON.STAGE}
                className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker inline-flex items-center gap-1"
              >
                <span>Stage Mode</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}

        {/* Estado por Jurado (solo organizadores/admin) */}
        {isOrganizer && (
          <div
            className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-sbg-blueDarker/50 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
            style={{ borderTopWidth: '3px', borderTopStyle: 'solid', borderTopColor: COLORS.ugNavy }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-sbg-blueDarker shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Estado de Jurados
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Supervisa cuántas entregas completó cada jurado antes de cerrar la jornada y abrir el podio.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              <Link
                to={ROUTES.HACKATHON.JUDGES}
                className="text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker inline-flex items-center gap-1"
              >
                <span>Ver Avance</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[360px] bg-sbg-sky/15 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-aws-orange/8 blur-[130px] rounded-full pointer-events-none -z-10" />

      {/* Hero Principal — Protagonismo total al Hackathon de Data Science & IA en AWS */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6">
        <div className="hackathon-fade-up text-center space-y-6">
          <SectionHeader
            as="h1"
            code={{ lang: 'zsh', line: '$ agy "inicia sesión para el Hackathon AWS Data Science & IA 2027"' }}
            title={PUBLIC_TITLE}
            subtitle={<PublicTeaserText text={PUBLIC_TEASER} />}
            className="mb-0"
          />

          {/* Fechas, horario del sábado y ubicación escrita con link a Google Maps */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs sm:text-sm font-mono text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-aws-orange shrink-0" />
              <span>Desarrollo virtual: Mar 19 – Jue 21 ene · Pitch: {dateLong || 'Sábado, 23 de enero de 2027'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sbg-blue shrink-0" />
              <span>Jornada sábado: 08:00 - 16:30 (GMT-5)</span>
            </span>
            <a
              href={HACKATHON_VENUE.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sbg-blue hover:text-sbg-blueDarker font-semibold underline decoration-sbg-blue/40 underline-offset-4 transition-colors"
            >
              <MapPin className="w-4 h-4 text-sbg-blue shrink-0" />
              <span>{HACKATHON_VENUE.name}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>

          {/* CTAs principales */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-[0.98]"
              >
                <span>Iniciar Sesión para Participar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                {!isJudge && (
                  <Link
                    to={ROUTES.HACKATHON.REGISTER}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-extrabold shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
                  >
                    <Users className="w-4 h-4" />
                    <span>{team ? `Mi Equipo: ${team.name}` : 'Inscribir mi Equipo'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-sbg-blueDarker text-sm font-bold shadow-2xs transition-all cursor-pointer active:scale-[0.98]"
                >
                  <QrCode className="w-4 h-4 text-sbg-blue" />
                  <span>Mi Ticket QR</span>
                </button>
              </>
            )}
          </div>

          {/* Cuenta regresiva compacta y plegable (sin card pesada) */}
          {timeLeft && (
            <div className="pt-1 flex flex-col items-center">
              <button
                type="button"
                aria-expanded={countdownExpanded}
                onClick={() => setCountdownExpanded((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/90 hover:bg-slate-200/70 border border-slate-200 text-xs font-mono text-slate-600 transition-colors cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-aws-orange animate-pulse" />
                <span>
                  Kickoff en{' '}
                  <strong className="text-sbg-blueDarker">
                    {timeLeft.days}d {String(timeLeft.hours).padStart(2, '0')}h{' '}
                    {String(timeLeft.minutes).padStart(2, '0')}m
                  </strong>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                    countdownExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {countdownExpanded && (
                <div className="mt-3 inline-flex items-center gap-3 sm:gap-5 px-5 py-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 font-mono">
                  {[
                    { label: 'Días', val: timeLeft.days, accent: false },
                    { label: 'Horas', val: timeLeft.hours, accent: false },
                    { label: 'Min', val: timeLeft.minutes, accent: false },
                    { label: 'Seg', val: timeLeft.seconds, accent: true },
                  ].map((u) => (
                    <div key={u.label} className="text-center min-w-[44px]">
                      <span
                        className={`block text-lg sm:text-xl font-black leading-none ${
                          u.accent ? 'text-aws-orange' : 'text-sbg-blueDarker'
                        }`}
                      >
                        {String(u.val).padStart(2, '0')}
                      </span>
                      <span className="text-[9.5px] uppercase text-slate-500">{u.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Frases gancho: Ciencia de datos en AWS · Abierto a estudiantes y profesionales · El aprendizaje también es un premio */}
          <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-left border-t border-slate-100">
            {HACKATHON_HOOKS.map((hook) => {
              const Icon = HOOK_ICONS[hook.id] || Sparkles;
              return (
                <div key={hook.id} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50/90 border border-blue-200/80 text-sbg-blue flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-extrabold text-slate-900 leading-snug">
                      {hook.title}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {hook.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Secciones públicas + Accesos del Portal antes del FAQ */}
      <HackathonDiscoverSections quickAccessSection={quickAccessSection} />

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
