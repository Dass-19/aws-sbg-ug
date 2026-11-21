import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ROUTES } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import { AuthModal, UserQrModal } from '@/components/auth';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks/useInView';

export default function HackathonRegisterPage() {
  const { user, userProfile, token, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  // Form states
  const [activeTab, setActiveTab] = useState('join'); // 'create' | 'join'
  const [teamName, setTeamName] = useState('');
  const [inviteCode, setInviteCode] = useState(searchParams.get('code') || '');
  const [formLoading, setFormLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Inicialización con código de invitación en URL
  useEffect(() => {
    const codeParam = searchParams.get('code');
    if (codeParam) {
      setInviteCode(codeParam.toUpperCase());
      setActiveTab('join');
    }
  }, [searchParams]);

  const fetchTeam = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await hackathonApi.getMyTeam(token);
      setTeam(data);
    } catch (err) {
      // Usuario sin equipo registrado
      setTeam(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [token]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    setFormLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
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
    setSuccessMessage('');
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
                  <ShieldCheck className="w-4 h-4 text-[#0F47AD]" />
                  <span>Ver Reto</span>
                </Link>
                <Link
                  to={ROUTES.HACKATHON.SUBMISSION}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95"
                >
                  <span>Ir a Entrega</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Unauthenticated Alert */}
        {!isAuthenticated && (
          <div className="max-w-2xl mx-auto mb-10 p-6 rounded-2xl bg-white border border-amber-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <LogIn className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Inicia sesión para gestionar tu equipo</h2>
            <p className="text-sm text-slate-600">
              Para registrarte en el Hackathon o unirte a un equipo necesitas ingresar con tu cuenta de Google o correo institucional.
            </p>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              Iniciar Sesión Ahora
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {isAuthenticated && loading && (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-[#0F47AD] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-mono">Cargando estado de tu equipo...</p>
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
                    <div className="px-5 py-3 rounded-xl bg-white border border-slate-300 text-2xl font-mono font-black tracking-widest text-[#08265E] shadow-2xs">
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
                    Tus compañeros solo necesitan pegar este código o abrir el enlace para unirse a tu escuadrón.
                  </p>
                </div>
              </div>

              {/* Columna Derecha: Participantes / Miembros del equipo */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0F47AD]" />
                  <span>Miembros del Equipo ({team.members?.length || 1}/5)</span>
                </h3>

                <div className="space-y-3">
                  {team.members?.map((member, idx) => {
                    const userData = member.user;
                    const fullName = userData?.full_name || 'Participante';
                    const university = userData?.university || '';
                    const initial = (fullName || 'U')[0].toUpperCase();
                    const isLeader = team.leader_id
                      ? userData?.id === team.leader_id
                      : idx === 0;
                    const isCheckedIn = Boolean(userData?.checked_in);

                    return (
                      <div
                        key={member.id || idx}
                        className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex items-center justify-between shadow-2xs"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-[#0F47AD] font-mono font-bold flex items-center justify-center text-sm shrink-0">
                            {initial}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-slate-900">
                                {fullName}
                              </span>
                              {isLeader && (
                                <Crown
                                  className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0"
                                  title="Líder del equipo"
                                />
                              )}
                            </div>
                            <span className="text-xs text-slate-500 font-mono block">
                              {university || (isLeader ? 'Líder de equipo' : 'Integrante')}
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

        {/* User Without Team: Create or Join Forms */}
        {isAuthenticated && !loading && !team && (
          <div
            ref={contentRef}
            className={`max-w-4xl mx-auto space-y-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Feedback Alerts */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
            {successMessage && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
                <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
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
                    ? 'border-[#0F47AD] text-[#0F47AD] bg-white'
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
                    ? 'border-[#0F47AD] text-[#0F47AD] bg-white'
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
                <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
                <div className="max-w-xl mx-auto space-y-6">
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0F47AD] border border-blue-200 flex items-center justify-center mx-auto">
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
                        className="w-full text-center text-2xl font-mono font-black tracking-widest px-4 py-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0F47AD] focus:border-transparent uppercase placeholder:text-slate-300"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={formLoading || inviteCode.length !== 6}
                      className="w-full py-3.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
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
                <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />
                <div className="max-w-xl mx-auto space-y-6">
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#ff9900] border border-amber-200 flex items-center justify-center mx-auto">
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
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0F47AD] focus:border-transparent text-sm placeholder:text-slate-400"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={formLoading || !teamName.trim()}
                      className="w-full py-3.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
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

            {/* Rules Box */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]/50" />
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Info className="w-4 h-4 text-[#0F47AD]" />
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
