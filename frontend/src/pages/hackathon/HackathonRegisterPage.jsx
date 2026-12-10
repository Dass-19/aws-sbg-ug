import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, Navigate } from 'react-router-dom';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Copy,
  Check,
  Crown,
  Sparkles,
  ArrowRight,
  Info,
  AlertCircle,
  LogIn,
  Share2,
  QrCode,
  GraduationCap,
  Briefcase,
  Phone,
  Globe,
  Github,
  Edit3,
  Clock,
  Lock,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ROUTES } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import { AuthModal, UserQrModal } from '@/components/auth';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks/useInView';
import {
  HACKATHON_CHALLENGE_RELEASE_AT,
  HACKATHON_REGISTRATION_OPENS_AT,
  isHackathonRouteUnlocked,
  isHackathonStaff,
} from '@/data';

const PARTICIPANT_TYPE_OPTIONS = [
  {
    id: 'student',
    label: 'Estudiante',
    sub: 'Universidad o instituto',
    icon: GraduationCap,
  },
  {
    id: 'professional',
    label: 'Profesional',
    sub: 'Trabajando actualmente',
    icon: Briefcase,
  },
  {
    id: 'both',
    label: 'Ambos',
    sub: 'Estudio y trabajo',
    icon: Sparkles,
  },
];

function formatMemberMeta(userData, isLeader) {
  const parts = [];
  if (userData?.university) parts.push(userData.university);
  if (userData?.job_role) {
    parts.push(
      userData.company ? `${userData.job_role} · ${userData.company}` : userData.job_role
    );
  }
  if (parts.length > 0) return parts.join(' | ');
  return isLeader ? 'Líder de equipo' : 'Integrante';
}

export default function HackathonRegisterPage() {
  const {
    userProfile,
    setUserProfile,
    token,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const isStaff = isHackathonStaff(userProfile?.role);
  const isLocalRegistrationOpen = isHackathonRouteUnlocked(
    HACKATHON_REGISTRATION_OPENS_AT,
    userProfile?.role
  );
  const isSubmissionUnlocked = isHackathonRouteUnlocked(
    HACKATHON_CHALLENGE_RELEASE_AT,
    userProfile?.role
  );

  const [regStatus, setRegStatus] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  // Participant profile form state
  const [fullName, setFullName] = useState('');
  const [participantType, setParticipantType] = useState('student');
  const [university, setUniversity] = useState('');
  const [career, setCareer] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [githubLogin, setGithubLogin] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Team form states
  const [activeTab, setActiveTab] = useState('join'); // 'create' | 'join'
  const [teamName, setTeamName] = useState('');
  const [inviteCode, setInviteCode] = useState(searchParams.get('code') || '');
  const [formLoading, setFormLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Sync profile form fields when userProfile loads
  useEffect(() => {
    if (!userProfile) return;
    setFullName(userProfile.full_name || '');
    setParticipantType(userProfile.participant_type || 'student');
    setUniversity(userProfile.university || '');
    setCareer(userProfile.career || '');
    setJobRole(userProfile.job_role || '');
    setCompany(userProfile.company || '');
    setPhone(userProfile.phone || '');
    setSocialUrl(userProfile.social_url || '');
    setGithubLogin(userProfile.github_login || '');
  }, [userProfile]);

  // Inicialización con código de invitación en URL
  useEffect(() => {
    const codeParam = searchParams.get('code');
    if (codeParam) {
      setInviteCode(codeParam.toUpperCase());
      setActiveTab('join');
    }
  }, [searchParams]);

  // Fetch public registration status from backend (authoritative clock)
  useEffect(() => {
    let active = true;
    hackathonApi
      .getRegistrationStatus()
      .then((data) => {
        if (active) setRegStatus(data);
      })
      .catch(() => {
        // Fallback to local clock if backend unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchTeam = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await hackathonApi.getMyTeam(token);
      setTeam(data);
    } catch {
      setTeam(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [token]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');

    const cleanName = fullName.trim();
    const cleanUniversity = university.trim();
    const cleanJobRole = jobRole.trim();
    const cleanPhone = phone.trim();
    const cleanSocial = socialUrl.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');

    if (!cleanName) {
      setProfileError('Ingresa tu nombre completo.');
      return;
    }
    if ((participantType === 'student' || participantType === 'both') && !cleanUniversity) {
      setProfileError('Ingresa tu universidad o institución educativa.');
      return;
    }
    if ((participantType === 'professional' || participantType === 'both') && !cleanJobRole) {
      setProfileError('Ingresa tu rol o cargo laboral actual.');
      return;
    }
    if (phoneDigits.length < 7) {
      setProfileError('Ingresa un número de teléfono / WhatsApp válido (mínimo 7 dígitos).');
      return;
    }
    if (!cleanSocial) {
      setProfileError('Ingresa tu red social de preferencia (LinkedIn, Instagram, X, GitHub o @usuario).');
      return;
    }

    setProfileSaving(true);
    try {
      const updated = await hackathonApi.updateProfile(
        {
          full_name: cleanName,
          participant_type: participantType,
          university: participantType === 'professional' ? '' : cleanUniversity,
          career: participantType === 'professional' ? '' : career.trim(),
          job_role: participantType === 'student' ? '' : cleanJobRole,
          company: participantType === 'student' ? '' : company.trim(),
          phone: cleanPhone,
          social_url: cleanSocial,
          github_login: githubLogin.trim(),
        },
        token
      );
      if (setUserProfile) setUserProfile(updated);
      setEditingProfile(false);
      showToast({
        type: 'success',
        title: 'Perfil guardado',
        message: 'Tus datos quedaron listos. Ahora puedes crear o unirte a un equipo.',
      });
    } catch (err) {
      const msg = err.message || 'No se pudo guardar tu perfil.';
      setProfileError(msg);
      showToast({ type: 'error', title: 'Error al guardar perfil', message: msg });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    setFormLoading(true);
    setErrorMessage('');
    try {
      const newTeam = await hackathonApi.createTeam(teamName.trim(), token);
      setTeam(newTeam);
      showToast({
        type: 'success',
        title: '¡Equipo creado!',
        message: `Equipo "${newTeam.name}" creado con éxito. Comparte el código con tu escuadrón.`,
      });
    } catch (err) {
      const msg = err.message || 'Error al crear equipo';
      setErrorMessage(msg);
      showToast({ type: 'error', title: 'No se pudo crear el equipo', message: msg });
    } finally {
      setFormLoading(false);
    }
  };

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setFormLoading(true);
    setErrorMessage('');
    try {
      const joinedTeam = await hackathonApi.joinTeam(inviteCode.trim().toUpperCase(), token);
      setTeam(joinedTeam);
      showToast({
        type: 'success',
        title: '¡Te uniste al equipo!',
        message: `Ahora formas parte de "${joinedTeam.name}".`,
      });
    } catch (err) {
      const msg = err.message || 'Código de invitación no válido';
      setErrorMessage(msg);
      showToast({ type: 'error', title: 'No se pudo unir al equipo', message: msg });
    } finally {
      setFormLoading(false);
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Esperar hidratación de auth antes de evaluar guards para no rebotar a staff
  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-sbg-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500 font-mono">Verificando ventana de inscripciones...</p>
      </div>
    );
  }

  // Guard estricto por fecha: antes del 18 dic 2026 10:00 AM GMT-5, redirigir a /hackathon (salvo admin/organizer)
  const isBeforeOpening = !isStaff && (!isLocalRegistrationOpen || regStatus?.status === 'upcoming');
  if (isBeforeOpening) {
    return (
      <Navigate
        to={ROUTES.HACKATHON.ROOT}
        replace
        state={{
          toast: {
            type: 'info',
            title: 'Inscripciones próximamente',
            message:
              'El registro de equipos abre el 18 de diciembre de 2026 a las 10:00 AM (GMT-5).',
          },
        }}
      />
    );
  }

  const isRegistrationClosed = !isStaff && regStatus?.status === 'closed';
  const isProfileComplete = Boolean(userProfile?.profile_completed);
  const showProfileForm = !isProfileComplete || editingProfile;

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6">
        <div
          ref={headerRef}
          className={`transition-all duration-700 ease-out ${
            headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Banner de modo prueba para staff fuera de ventana */}
          {isStaff && regStatus && !regStatus.is_open && (
            <div className="max-w-4xl mx-auto mb-6 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Modo Organizador:</strong> las inscripciones públicas van del{' '}
                <strong>18 dic 2026 (10:00 AM)</strong> al <strong>17 ene 2027 (10:00 AM)</strong>{' '}
                GMT-5. Tienes acceso habilitado para pruebas.
              </span>
            </div>
          )}

          <div
            className={`flex flex-col md:flex-row items-center gap-6 md:gap-8 lg:gap-12 mb-4 ${
              isAuthenticated && team ? 'justify-between' : 'justify-center'
            }`}
          >
            <SectionHeader
              as="h1"
              code={{ lang: 'ts', line: 'await teams.register({ maxMembers: 5, role: "builder" });' }}
              title="Inscripción y Gestión de Equipos"
              subtitle="Arma tu equipo de 1 a 5 integrantes para el Hackathon de Data Science & IA en AWS de la Universidad de Guayaquil."
              align={isAuthenticated && team ? 'text-center md:text-left' : 'text-center'}
              maxWidth="max-w-2xl"
              className="mb-0"
            />

            {/* Acciones de navegación rápida */}
            {isAuthenticated && team && (
              <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer active:scale-95"
                >
                  <QrCode className="w-4 h-4 text-purple-700" />
                  <span>Mi Ticket QR</span>
                </button>
                <Link
                  to={ROUTES.HACKATHON.CHALLENGE}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-semibold transition-all shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4 text-sbg-blue" />
                  <span>Ver Reto</span>
                </Link>
                {isSubmissionUnlocked && (
                  <Link
                    to={ROUTES.HACKATHON.SUBMISSION}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95"
                  >
                    <span>Ir a Entrega</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Unauthenticated Alert */}
        {!isAuthenticated && (
          <div className="max-w-2xl mx-auto mb-10 p-6 rounded-2xl bg-white border border-amber-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-aws-orange" />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <LogIn className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Inicia sesión para gestionar tu equipo</h2>
            <p className="text-sm text-slate-600">
              Para registrarte en el Hackathon o unirte a un equipo necesitas ingresar con tu cuenta de Google, GitHub o correo electrónico.
            </p>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              Iniciar Sesión Ahora
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {isAuthenticated && loading && (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-sbg-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-mono">Cargando estado de tu equipo...</p>
          </div>
        )}

        {/* Registration Closed State (for users without a team after Jan 17 10:00 AM GMT-5) */}
        {isAuthenticated && !loading && !team && isRegistrationClosed && (
          <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-slate-400" />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Período de inscripciones cerrado</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              El registro de equipos cerró el <strong>17 de enero de 2027 a las 10:00 AM (GMT-5)</strong>.
              Si ya tienes equipo registrado, inicia sesión con la cuenta que usaste al inscribirte.
            </p>
            <Link
              to={ROUTES.HACKATHON.ROOT}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-semibold transition-all"
            >
              <span>Volver al Hackathon</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Team Registered State */}
        {isAuthenticated && !loading && team && (
          <div
            ref={contentRef}
            className={`space-y-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* 2-Column Grid: Team Info & Invite (Left) | Members (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
              {/* Columna Izquierda: Info del Equipo y Código de Invitación */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    {team.name}
                  </h2>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 block">
                    Código de Invitación para Compartir
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="px-5 py-3 rounded-xl bg-white border border-slate-300 text-2xl font-mono font-black tracking-widest text-sbg-blueDarker shadow-2xs">
                      {team.invite_code}
                    </div>

                    <button
                      onClick={() => copyToClipboard(team.invite_code, 'code')}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 text-sm font-semibold shadow-2xs transition-all cursor-pointer active:scale-95"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-slate-500" />
                          <span>Copiar Código</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        const inviteUrl = `${window.location.origin}${ROUTES.HACKATHON.REGISTER}?code=${team.invite_code}`;
                        copyToClipboard(inviteUrl, 'link');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 text-sm font-semibold shadow-2xs transition-all cursor-pointer active:scale-95"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">¡Enlace Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4 text-slate-500" />
                          <span>Copiar Enlace de Invitación</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Tus compañeros solo necesitan completar su perfil y pegar este código o abrir el enlace para unirse a tu escuadrón.
                  </p>
                </div>
              </div>

              {/* Columna Derecha: Participantes / Miembros del equipo */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-sbg-blue" />
                  <span>Miembros del Equipo ({team.members?.length || 1}/5)</span>
                </h3>

                <div className="space-y-3">
                  {team.members?.map((member, idx) => {
                    const userData = member.user;
                    const memberName = userData?.full_name || 'Participante';
                    const initial = (memberName || 'U')[0].toUpperCase();
                    const isLeader = team.leader_id
                      ? userData?.id === team.leader_id
                      : idx === 0;
                    const isCheckedIn = Boolean(userData?.checked_in);
                    const memberMeta = formatMemberMeta(userData, isLeader);

                    return (
                      <div
                        key={member.id || idx}
                        className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-sbg-blue font-mono font-bold flex items-center justify-center text-sm shrink-0">
                            {initial}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-slate-900 truncate">
                                {memberName}
                              </span>
                              {isLeader && (
                                <Crown
                                  className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0"
                                  title="Líder del equipo"
                                />
                              )}
                            </div>
                            <span className="text-xs text-slate-500 font-mono block truncate">
                              {memberMeta}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold ${
                              isCheckedIn
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isCheckedIn ? 'Acreditado' : 'Sin Check-in'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* User Without Team: Step 1 Profile Completion -> Step 2 Create or Join */}
        {isAuthenticated && !loading && !team && !isRegistrationClosed && (
          <div
            ref={contentRef}
            className={`max-w-4xl mx-auto space-y-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Paso 1: Perfil del Participante */}
            {showProfileForm ? (
              <div className="relative bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sbg-blueDarker via-sbg-blue to-sbg-sky" />
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="space-y-1.5">
                    <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider text-sbg-blue bg-blue-50 border border-blue-200/70 rounded-md px-2.5 py-0.5">
                      Paso 1 de 2 · Datos del Participante
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      Completa tu perfil antes de registrar tu equipo
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Necesitamos estos datos para acreditar a cada integrante del hackathon y coordinar logística contigo.
                    </p>
                  </div>

                  {profileError && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-5">
                    {/* Nombre completo */}
                    <div>
                      <label
                        htmlFor="reg-full-name"
                        className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                      >
                        Nombre completo *
                      </label>
                      <input
                        id="reg-full-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej: Ana María Pérez"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                        required
                      />
                    </div>

                    {/* Tipo de perfil */}
                    <div>
                      <span className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-2">
                        ¿Cuál es tu perfil actual? *
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {PARTICIPANT_TYPE_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const isSelected = participantType === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setParticipantType(opt.id)}
                              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                                isSelected
                                  ? 'bg-sbg-blueDarker text-white border-sbg-blueDarker shadow-xs'
                                  : 'bg-slate-50/70 text-slate-700 border-slate-200 hover:bg-white hover:border-sbg-blue/50'
                              }`}
                            >
                              <Icon
                                aria-hidden="true"
                                className={`w-4 h-4 shrink-0 ${
                                  isSelected ? 'text-sbg-sky' : 'text-sbg-blue'
                                }`}
                              />
                              <div className="min-w-0">
                                <span className="block text-xs font-extrabold leading-tight">
                                  {opt.label}
                                </span>
                                <span
                                  className={`block text-[11px] truncate ${
                                    isSelected ? 'text-blue-200' : 'text-slate-500'
                                  }`}
                                >
                                  {opt.sub}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Campos académicos (Estudiante o Ambos) */}
                    {(participantType === 'student' || participantType === 'both') && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="reg-university"
                            className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                          >
                            Universidad / Instituto *
                          </label>
                          <input
                            id="reg-university"
                            type="text"
                            value={university}
                            onChange={(e) => setUniversity(e.target.value)}
                            placeholder="Ej: Universidad de Guayaquil"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="reg-career"
                            className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                          >
                            Carrera / Facultad (opcional)
                          </label>
                          <input
                            id="reg-career"
                            type="text"
                            value={career}
                            onChange={(e) => setCareer(e.target.value)}
                            placeholder="Ej: Ingeniería en Software"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {/* Campos laborales (Profesional o Ambos) */}
                    {(participantType === 'professional' || participantType === 'both') && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="reg-job-role"
                            className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                          >
                            Rol / Cargo laboral *
                          </label>
                          <input
                            id="reg-job-role"
                            type="text"
                            value={jobRole}
                            onChange={(e) => setJobRole(e.target.value)}
                            placeholder="Ej: Cloud Engineer, Data Analyst..."
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="reg-company"
                            className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                          >
                            Empresa / Organización (opcional)
                          </label>
                          <input
                            id="reg-company"
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Ej: Startup / Independiente"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {/* Teléfono + Red social de preferencia */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="reg-phone"
                          className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                        >
                          Teléfono / WhatsApp *
                        </label>
                        <div className="relative">
                          <Phone
                            aria-hidden="true"
                            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          />
                          <input
                            id="reg-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Ej: +593 99 123 4567"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="reg-social"
                          className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                        >
                          Red social de preferencia *
                        </label>
                        <div className="relative">
                          <Globe
                            aria-hidden="true"
                            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          />
                          <input
                            id="reg-social"
                            type="text"
                            value={socialUrl}
                            onChange={(e) => setSocialUrl(e.target.value)}
                            placeholder="LinkedIn, Instagram, X o @usuario"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* GitHub opcional */}
                    <div>
                      <label
                        htmlFor="reg-github"
                        className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5"
                      >
                        Usuario de GitHub (opcional)
                      </label>
                      <div className="relative">
                        <Github
                          aria-hidden="true"
                          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                          id="reg-github"
                          type="text"
                          value={githubLogin}
                          onChange={(e) => setGithubLogin(e.target.value)}
                          placeholder="Ej: octocat"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                      {isProfileComplete && (
                        <button
                          type="button"
                          onClick={() => setEditingProfile(false)}
                          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50 cursor-pointer active:scale-[0.98]"
                      >
                        {profileSaving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Guardando...</span>
                          </>
                        ) : (
                          <>
                            <span>Guardar perfil y continuar</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              <>
                {/* Resumen compacto de perfil completado */}
                <div className="px-4 py-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 text-emerald-900 min-w-0">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate">
                      <strong>Perfil listo:</strong> {userProfile.full_name} ·{' '}
                      {formatMemberMeta(userProfile, false)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-sbg-blue hover:text-sbg-blueDarker hover:underline shrink-0 cursor-pointer self-end sm:self-auto"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar perfil</span>
                  </button>
                </div>

                {/* Feedback Alerts */}
                {errorMessage && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Tab switchers */}
                <div className="flex border-b border-slate-200 bg-white/50 backdrop-blur-xs rounded-t-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('join');
                      setErrorMessage('');
                    }}
                    className={`flex-1 py-3.5 text-center text-sm font-bold border-b-2 transition-all cursor-pointer ${
                      activeTab === 'join'
                        ? 'border-sbg-blue text-sbg-blue bg-white'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <UserPlus className="w-4 h-4" />
                      <span>Unirme a un Equipo Existente</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('create');
                      setErrorMessage('');
                    }}
                    className={`flex-1 py-3.5 text-center text-sm font-bold border-b-2 transition-all cursor-pointer ${
                      activeTab === 'create'
                        ? 'border-sbg-blue text-sbg-blue bg-white'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>Crear un Nuevo Equipo</span>
                    </div>
                  </button>
                </div>

                {/* Join Team Panel */}
                {activeTab === 'join' && (
                  <div className="relative bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
                    <div className="absolute inset-x-0 top-0 h-1 bg-sbg-blue" />
                    <div className="max-w-xl mx-auto space-y-6">
                      <div className="text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-sbg-blue border border-blue-200 flex items-center justify-center mx-auto">
                          <UserPlus className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Ingresa el código del equipo</h3>
                        <p className="text-sm text-slate-600">
                          Pídele al líder de tu equipo el código alfanumérico de 6 dígitos para unirte inmediatamente.
                        </p>
                      </div>

                      <form onSubmit={handleJoinTeam} className="space-y-4">
                        <div>
                          <label className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5">
                            Código de Invitación (6 Caracteres)
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            value={inviteCode}
                            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                            placeholder="EJ: 9X2A7B"
                            className="w-full text-center text-2xl font-mono font-black tracking-widest px-4 py-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent uppercase placeholder:text-slate-300"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={formLoading || inviteCode.length !== 6}
                          className="w-full py-3.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                        >
                          {formLoading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Validando Código...</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-4 h-4" />
                              <span>Unirme al Equipo</span>
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* Create Team Panel */}
                {activeTab === 'create' && (
                  <div className="relative bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
                    <div className="absolute inset-x-0 top-0 h-1 bg-aws-orange" />
                    <div className="max-w-xl mx-auto space-y-6">
                      <div className="text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-aws-orange border border-amber-200 flex items-center justify-center mx-auto">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Registra un nuevo escuadrón</h3>
                        <p className="text-sm text-slate-600">
                          Tú serás el líder del equipo y se generará un código único para que invites hasta 4 compañeros más.
                        </p>
                      </div>

                      <form onSubmit={handleCreateTeam} className="space-y-4">
                        <div>
                          <label className="block text-xs font-mono font-semibold uppercase text-slate-600 mb-1.5">
                            Nombre del Equipo
                          </label>
                          <input
                            type="text"
                            minLength={2}
                            maxLength={50}
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                            placeholder="Ej: Cloud Knights, Serverless UG, Data Builders..."
                            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sbg-blue focus:border-transparent text-sm placeholder:text-slate-400"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={formLoading || !teamName.trim()}
                          className="w-full py-3.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                        >
                          {formLoading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Creando Equipo...</span>
                            </>
                          ) : (
                            <>
                              <Users className="w-4 h-4" />
                              <span>Crear Equipo y Obtener Código</span>
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Rules Box */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-sbg-blue/50" />
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Info className="w-4 h-4 text-sbg-blue" />
                Reglas Importantes para Equipos
              </h4>
              <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
                <li>Los equipos deben estar compuestos por <strong>mínimo 1 y máximo 5 integrantes</strong>.</li>
                <li>Cada participante solo puede pertenecer a un único equipo durante el evento.</li>
                <li>La solución debe desplegarse exclusivamente en servicios de AWS, declarando en la entrega los servicios AWS y tecnologías empleadas.</li>
                <li>El código de invitación es privado para tu equipo; compártelo solo con tus compañeros.</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* User QR Code Ticket Modal */}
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
