import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  QrCode,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Camera,
  CameraOff,
  UserCheck,
  Users,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Navigation,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hackathonApi } from '@/services/hackathonApi';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks/useInView';

export default function HackathonCheckinPage() {
  const { userProfile, token, isAuthenticated, devLogin } = useAuth();

  const isOrganizer = userProfile?.role === 'organizer' || userProfile?.role === 'admin';

  const [activeTab, setActiveTab] = useState('camera'); // 'camera' | 'manual'
  const [scannerActive, setScannerActive] = useState(false);
  const [lastCheckinResult, setLastCheckinResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [processing, setProcessing] = useState(false);
  const [recentCheckins, setRecentCheckins] = useState([]);

  // Búsqueda manual de participantes
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  const html5QrCodeRef = useRef(null);
  const processingRef = useRef(false);
  const tokenRef = useRef(token);
  const cooldownTimerRef = useRef(null);
  const scannerContainerId = 'qr-reader-container';

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const clearCooldownTimer = () => {
    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
  };

  // Procesamiento de decodificación QR
  const handleScanSuccess = async (decodedText) => {
    if (processingRef.current) return;
    processingRef.current = true;
    setProcessing(true);
    setErrorMessage('');

    let hash = decodedText.trim();
    if (hash.startsWith('sbg:checkin:')) {
      hash = hash.replace('sbg:checkin:', '');
    }

    try {
      const result = await hackathonApi.scanCheckin(hash, tokenRef.current);
      setLastCheckinResult(result);
      if (result.success && !result.already_checked_in) {
        setRecentCheckins((prev) => [result, ...prev.slice(0, 9)]);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Código QR no válido o participante no encontrado.');
      setLastCheckinResult(null);
    } finally {
      clearCooldownTimer();
      cooldownTimerRef.current = setTimeout(() => {
        processingRef.current = false;
        setProcessing(false);
        cooldownTimerRef.current = null;
      }, 2000);
    }
  };

  const startScanner = async () => {
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
      }
      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        handleScanSuccess,
        () => {}
      );
      setScannerActive(true);
      setErrorMessage('');
    } catch (err) {
      setErrorMessage('No se pudo acceder a la cámara. Asegúrate de otorgar permisos o usa la búsqueda manual.');
      setScannerActive(false);
    }
  };

  const stopScanner = async () => {
    clearCooldownTimer();
    processingRef.current = false;
    setProcessing(false);
    if (html5QrCodeRef.current && scannerActive) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (err) {
        console.warn('Error stopping QR scanner:', err);
      } finally {
        setScannerActive(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      clearCooldownTimer();
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  // Búsqueda de participante por coincidencia de texto
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchQuery.trim().length < 2) return;
    setSearchLoading(true);
    setErrorMessage('');
    try {
      const results = await hackathonApi.searchParticipants(searchQuery.trim(), token);
      setSearchResults(results);
    } catch (err) {
      setErrorMessage(err.message || 'Error al buscar participantes.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleManualCheckin = async (user) => {
    if (processingRef.current) return;
    processingRef.current = true;
    setProcessing(true);
    setErrorMessage('');
    try {
      const result = await hackathonApi.scanCheckin(user.qr_code_hash, tokenRef.current);
      setLastCheckinResult(result);
      if (result.success && !result.already_checked_in) {
        setRecentCheckins((prev) => [result, ...prev.slice(0, 9)]);
      }
      setSearchResults((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, checked_in: true } : u))
      );
    } catch (err) {
      setErrorMessage(err.message || 'Error al acreditar participante.');
    } finally {
      processingRef.current = false;
      setProcessing(false);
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
          <SectionHeader
            as="h1"
            code={{ lang: 'bash', line: '$ sbg-gate scan --mode qr-camera --verify-pitch' }}
            title="Control de Acceso & Acreditación QR"
            subtitle="Herramienta oficial para staff y organizadores en FCMF · UG: escanea los pases digitales QR de los participantes para el ingreso presencial al auditorio y validación previa a la ronda de pitch."
            className="mb-8"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Restricción de acceso para organizadores */}
        {!isOrganizer && (
          <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0F47AD] border border-blue-200 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Acceso Exclusivo para el Staff</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              El módulo de Check-in y acreditación con escáner QR está reservado para los miembros del equipo organizador del AWS Student Builder Group.
            </p>

            {/* Selector de rol: solo en desarrollo local (npm run dev) */}
            {import.meta.env.DEV && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-mono text-slate-400 uppercase">
                Simulador Rápido (Entorno de Desarrollo)
              </p>
              <button
                type="button"
                onClick={() => devLogin('organizer')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98]"
              >
                <UserCheck className="w-4 h-4" />
                Simular Sesión como Organizador
              </button>
            </div>
            )}
          </div>
        )}

        {/* ORGANIZER VIEW */}
        {isOrganizer && (
          <div
            ref={contentRef}
            className={`grid grid-cols-1 lg:grid-cols-3 gap-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Left Column: Scanner and Manual Search */}
            <div className="lg:col-span-2 space-y-6">
              {/* Tab Switchers */}
              <div className="flex border-b border-slate-200 bg-white/50 backdrop-blur-xs rounded-t-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('camera');
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-3.5 text-center text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    activeTab === 'camera'
                      ? 'border-[#0F47AD] text-[#0F47AD] bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>Escáner de Cámara QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('manual');
                    stopScanner();
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-3.5 text-center text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    activeTab === 'manual'
                      ? 'border-[#0F47AD] text-[#0F47AD] bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Search className="w-4 h-4" />
                  <span>Búsqueda Manual</span>
                </button>
              </div>

              {/* CAMERA SCANNER TAB */}
              {activeTab === 'camera' && (
                <div className="relative bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm overflow-hidden">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Escáner de Gafetes QR</h3>
                      <p className="text-xs text-slate-500">
                        Apunta la cámara al código QR que el participante muestra en su teléfono.
                      </p>
                    </div>

                    {!scannerActive ? (
                      <button
                        type="button"
                        onClick={startScanner}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold shadow-xs cursor-pointer active:scale-[0.98]"
                      >
                        <Camera className="w-4 h-4" />
                        Encender Cámara
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopScanner}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer active:scale-[0.98]"
                      >
                        <CameraOff className="w-4 h-4" />
                        Detener Cámara
                      </button>
                    )}
                  </div>

                  {/* HTML5 QR Code Container */}
                  <div
                    id={scannerContainerId}
                    className="w-full max-w-md mx-auto aspect-square bg-slate-950 rounded-2xl overflow-hidden border border-slate-300 relative"
                  >
                    {!scannerActive && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-6 text-center space-y-2">
                        <Camera className="w-10 h-10 opacity-50" />
                        <span className="text-xs">Cámara apagada. Haz clic en 'Encender Cámara' para iniciar.</span>
                      </div>
                    )}
                  </div>

                  {processing && (
                    <div className="text-center py-2 text-xs font-mono font-bold text-[#0F47AD] animate-pulse">
                      Procesando acreditación...
                    </div>
                  )}
                </div>
              )}

              {/* MANUAL SEARCH TAB */}
              {activeTab === 'manual' && (
                <div className="relative bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-sm overflow-hidden">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Búsqueda Manual de Participante</h3>
                    <p className="text-xs text-slate-500">
                      Úsalo si el estudiante no tiene batería en el móvil o su cámara presenta dificultades.
                    </p>
                  </div>

                  <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por Nombre, Correo o Universidad..."
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F47AD]"
                    />
                    <button
                      type="submit"
                      disabled={searchLoading}
                      className="px-5 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold shadow-xs cursor-pointer active:scale-[0.98]"
                    >
                      {searchLoading ? 'Buscando...' : 'Buscar'}
                    </button>
                  </form>

                  {/* Results list */}
                  <div className="space-y-3">
                    {searchResults.map((usr) => (
                      <div
                        key={usr.id}
                        className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 bg-slate-50"
                      >
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{usr.full_name}</h4>
                          <p className="text-xs text-slate-500 font-mono">{usr.email}</p>
                          <p className="text-[11px] text-slate-400">{usr.university}</p>
                        </div>

                        <div>
                          {usr.checked_in ? (
                            <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-100 text-emerald-800">
                              Acreditado
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleManualCheckin(usr)}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer active:scale-[0.98]"
                            >
                              Acreditar Ahora
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Live Feedback & Recent Acreditaciones */}
            <div className="space-y-6">
              {/* Scan Feedback Banner */}
              {errorMessage && (
                <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <h4 className="text-sm font-bold">Error de Acreditación</h4>
                  </div>
                  <p className="text-xs leading-relaxed">{errorMessage}</p>
                </div>
              )}

              {lastCheckinResult && (
                <div
                  className={`p-6 rounded-2xl border space-y-3 shadow-md ${
                    lastCheckinResult.already_checked_in
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {lastCheckinResult.already_checked_in ? (
                      <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    )}
                    <div>
                      <h4 className="text-base font-bold">
                        {lastCheckinResult.already_checked_in
                          ? '¡Atención: Ya Registrado!'
                          : '¡Acreditación Exitosa!'}
                      </h4>
                      <span className="text-[11px] font-mono opacity-70">
                        {new Date(lastCheckinResult.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-current/10 space-y-1 text-xs">
                    <p>
                      <strong>Participante:</strong> {lastCheckinResult.user?.full_name}
                    </p>
                    <p>
                      <strong>Equipo:</strong> {lastCheckinResult.team_name}
                    </p>
                    <p>
                      <strong>Correo:</strong> {lastCheckinResult.user?.email}
                    </p>
                  </div>
                </div>
              )}

              {/* Recent Check-ins Table */}
              <div className="relative bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#0F47AD]" />
                    Últimas Acreditaciones
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-50 text-[#0F47AD] border border-blue-200">
                    {recentCheckins.length} registrados
                  </span>
                </div>

                {recentCheckins.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    No se han registrado check-ins en esta sesión todavía.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentCheckins.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                      >
                        <div className="truncate">
                          <p className="font-bold text-slate-900 truncate">
                            {item.user?.full_name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {item.team_name}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                          {new Date(item.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
