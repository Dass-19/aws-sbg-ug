import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Camera,
  CameraOff,
  UserCheck,
  Users,
  ShieldAlert,
  X,
  Clock,
  Mail,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hackathonApi } from '@/services/hackathonApi';
import { SectionHeader } from '@/components/ui';
import { AWS_ICONS } from '@/data/awsIconsData';

const LAMBDA_ICON = AWS_ICONS.find((i) => i.id === 'lambda');
const DYNAMO_ICON = AWS_ICONS.find((i) => i.id === 'dynamodb');
const S3_ICON = AWS_ICONS.find((i) => i.id === 's3');

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function HackathonCheckinPage() {
  const { userProfile, token, devLogin } = useAuth();

  const isOrganizer = userProfile?.role === 'organizer' || userProfile?.role === 'admin';

  const [activeTab, setActiveTab] = useState('camera'); // 'camera' | 'manual' | 'registered'
  const [scannerActive, setScannerActive] = useState(false);
  const [floatingModal, setFloatingModal] = useState(null); // { type: 'success'|'warning'|'error', result?, message?, id }
  const [processing, setProcessing] = useState(false);

  // Lista real de participantes acreditados desde la BD (paginada 10 por página)
  const REGISTERED_PAGE_SIZE = 10;
  const [registeredList, setRegisteredList] = useState([]);
  const [registeredTotal, setRegisteredTotal] = useState(0);
  const [registeredPage, setRegisteredPage] = useState(1);
  const [registeredTotalPages, setRegisteredTotalPages] = useState(1);
  const [registeredLoading, setRegisteredLoading] = useState(false);
  const [registeredFilter, setRegisteredFilter] = useState('');

  // Búsqueda manual de participantes
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const html5QrCodeRef = useRef(null);
  const processingRef = useRef(false);
  const tokenRef = useRef(token);
  const cooldownTimerRef = useRef(null);
  const scannerContainerId = 'qr-reader-container';

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const loadRegistered = useCallback(
    async ({ page = registeredPage, q = registeredFilter } = {}) => {
      if (!tokenRef.current || !isOrganizer) return;
      setRegisteredLoading(true);
      try {
        const res = await hackathonApi.getRegisteredParticipants(tokenRef.current, {
          page,
          pageSize: REGISTERED_PAGE_SIZE,
          q,
        });
        if (Array.isArray(res)) {
          setRegisteredList(res);
          setRegisteredTotal(res.length);
          setRegisteredTotalPages(1);
        } else {
          setRegisteredList(Array.isArray(res?.items) ? res.items : []);
          setRegisteredTotal(res?.total ?? 0);
          setRegisteredPage(res?.page ?? page);
          setRegisteredTotalPages(res?.total_pages ?? 1);
        }
      } catch (err) {
        console.warn('Error cargando acreditados:', err);
      } finally {
        setRegisteredLoading(false);
      }
    },
    [isOrganizer, registeredPage, registeredFilter]
  );

  useEffect(() => {
    if (isOrganizer && token) {
      loadRegistered({ page: registeredPage, q: registeredFilter });
    }
  }, [isOrganizer, token, registeredPage]);

  // Cerrar ventana flotante con tecla Escape
  useEffect(() => {
    if (!floatingModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setFloatingModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [floatingModal]);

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

    let hash = decodedText.trim();
    if (hash.startsWith('sbg:checkin:')) {
      hash = hash.replace('sbg:checkin:', '');
    }

    try {
      const result = await hackathonApi.scanCheckin(hash, tokenRef.current);
      setFloatingModal({
        type: result.already_checked_in ? 'warning' : 'success',
        result,
        id: Date.now(),
      });
      loadRegistered();
    } catch (err) {
      setFloatingModal({
        type: 'error',
        message: err.message || 'Código QR no válido o participante no encontrado.',
        id: Date.now(),
      });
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
    setFloatingModal(null);
    try {
      if (html5QrCodeRef.current?.isScanning) {
        await html5QrCodeRef.current.stop().catch(() => {});
      }
      html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
      const config = {
        fps: 10,
        aspectRatio: 1.0,
        qrbox: (viewfinderWidth, viewfinderHeight) => {
          const side = Math.max(160, Math.floor(Math.min(viewfinderWidth, viewfinderHeight) * 0.68));
          return { width: side, height: side };
        },
      };

      try {
        await html5QrCodeRef.current.start(
          { facingMode: 'environment' },
          config,
          handleScanSuccess,
          () => {}
        );
      } catch {
        // Fallback para webcams de laptop/PC que rechazan facingMode: 'environment'
        await html5QrCodeRef.current.start(
          { facingMode: 'user' },
          config,
          handleScanSuccess,
          () => {}
        );
      }

      setScannerActive(true);
    } catch {
      html5QrCodeRef.current = null;
      setFloatingModal({
        type: 'error',
        message: 'No se pudo acceder a la cámara. Asegúrate de otorgar permisos o usa la búsqueda manual.',
        id: Date.now(),
      });
      setScannerActive(false);
    }
  };

  const stopScanner = async () => {
    clearCooldownTimer();
    processingRef.current = false;
    setProcessing(false);
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        html5QrCodeRef.current.clear();
      } catch (err) {
        console.warn('Error stopping QR scanner:', err);
      } finally {
        html5QrCodeRef.current = null;
        setScannerActive(false);
      }
    } else {
      setScannerActive(false);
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
    setHasSearched(true);
    try {
      const results = await hackathonApi.searchParticipants(searchQuery.trim(), token);
      setSearchResults(results);
    } catch (err) {
      setFloatingModal({
        type: 'error',
        message: err.message || 'Error al buscar participantes.',
        id: Date.now(),
      });
    } finally {
      setSearchLoading(false);
    }
  };

  const handleManualCheckin = async (user) => {
    if (processingRef.current) return;
    processingRef.current = true;
    setProcessing(true);
    try {
      const result = await hackathonApi.scanCheckin(user.qr_code_hash, tokenRef.current);
      setFloatingModal({
        type: result.already_checked_in ? 'warning' : 'success',
        result,
        id: Date.now(),
      });
      setSearchResults((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, checked_in: true } : u))
      );
      loadRegistered();
    } catch (err) {
      setFloatingModal({
        type: 'error',
        message: err.message || 'Error al acreditar participante.',
        id: Date.now(),
      });
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  };

  const filteredRegistered = registeredList.filter((item) => {
    const q = registeredFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      item.user?.full_name?.toLowerCase().includes(q) ||
      item.user?.email?.toLowerCase().includes(q) ||
      item.team_name?.toLowerCase().includes(q)
    );
  });

  // Ventana flotante centrada de resultado de acreditación (con grid + iconos AWS flotantes)
  const floatingTopBorderColor =
    floatingModal?.type === 'success'
      ? '#10b981'
      : floatingModal?.type === 'warning'
        ? '#f59e0b'
        : '#ef4444';

  const floatingWindow = floatingModal
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resultado de acreditación"
          onClick={() => setFloatingModal(null)}
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs cursor-pointer overflow-y-auto"
        >
          <div
            key={floatingModal.id}
            onClick={(e) => e.stopPropagation()}
            className="hackathon-fade-up relative w-full max-w-md my-auto rounded-3xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden cursor-default"
            style={{
              borderTopWidth: '4px',
              borderTopStyle: 'solid',
              borderTopColor: floatingTopBorderColor,
            }}
          >
            {/* Fondo cuadriculado + puntos del portal */}
            <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
            <div className="absolute inset-0 bg-pixel-dots opacity-25 pointer-events-none" />

            {/* Iconos flotantes AWS */}
            {LAMBDA_ICON && (
              <div className="absolute top-6 left-4 opacity-20 pointer-events-none text-aws-orange animate-float-left">
                <svg className="w-8 h-8" viewBox={LAMBDA_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={LAMBDA_ICON.path} />
                </svg>
              </div>
            )}
            {DYNAMO_ICON && (
              <div className="absolute top-14 right-5 opacity-18 pointer-events-none text-sbg-sky animate-float-right">
                <svg className="w-8 h-8" viewBox={DYNAMO_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={DYNAMO_ICON.path} />
                </svg>
              </div>
            )}
            {S3_ICON && (
              <div className="absolute bottom-14 left-5 opacity-15 pointer-events-none text-[#16a34a] animate-float-right">
                <svg className="w-7 h-7" viewBox={S3_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={S3_ICON.path} />
                </svg>
              </div>
            )}

            <button
              type="button"
              onClick={() => setFloatingModal(null)}
              aria-label="Cerrar ventana"
              className="absolute top-4 right-4 z-10 p-1.5 rounded-xl bg-white/80 hover:bg-slate-100 border border-slate-200/80 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 p-6 sm:p-7 space-y-5">
              <div className="flex flex-col items-center text-center space-y-2.5">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-xs ${
                    floatingModal.type === 'success'
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                      : floatingModal.type === 'warning'
                        ? 'bg-amber-50 text-amber-600 border-amber-200'
                        : 'bg-red-50 text-red-600 border-red-200'
                  }`}
                >
                  {floatingModal.type === 'success' && <CheckCircle2 className="w-7 h-7" />}
                  {floatingModal.type === 'warning' && <AlertTriangle className="w-7 h-7" />}
                  {floatingModal.type === 'error' && <XCircle className="w-7 h-7" />}
                </div>

                <div>
                  <h3
                    className={`text-lg font-extrabold ${
                      floatingModal.type === 'success'
                        ? 'text-emerald-900'
                        : floatingModal.type === 'warning'
                          ? 'text-amber-900'
                          : 'text-red-900'
                    }`}
                  >
                    {floatingModal.type === 'success' && '¡Acreditación Exitosa!'}
                    {floatingModal.type === 'warning' && '¡Participante Ya Registrado!'}
                    {floatingModal.type === 'error' && 'Error de Acreditación'}
                  </h3>

                  {floatingModal.result?.timestamp && (
                    <p className="text-xs font-mono text-slate-500 inline-flex items-center gap-1 mt-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(floatingModal.result.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </p>
                  )}
                </div>
              </div>

              {floatingModal.type === 'error' ? (
                <p className="text-sm text-red-700 bg-red-50/90 border border-red-200/80 rounded-2xl p-4 text-center leading-relaxed">
                  {floatingModal.message}
                </p>
              ) : (
                <div className="rounded-2xl bg-white/90 backdrop-blur-xs border border-slate-200/90 p-4 space-y-2.5 text-xs sm:text-sm shadow-2xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500 font-mono text-[11px] uppercase">Participante</span>
                    <span className="font-bold text-slate-900 text-right truncate">
                      {floatingModal.result?.user?.full_name || 'Participante'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500 font-mono text-[11px] uppercase">Equipo</span>
                    <span className="font-semibold text-sbg-blue text-right truncate">
                      {floatingModal.result?.team_name || 'Sin equipo asignado'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
                    <span className="text-slate-500 font-mono text-[11px] uppercase inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      Correo
                    </span>
                    <span className="font-mono text-xs text-slate-600 text-right truncate">
                      {floatingModal.result?.user?.email}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setFloatingModal(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-bold shadow-sm transition-all cursor-pointer active:scale-[0.98]"
              >
                Continuar
              </button>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      {floatingWindow}

      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-4">
        <div className="hackathon-fade-up">
          <SectionHeader
            as="h1"
            code={{ lang: 'java', line: 'GateScanner.verifyPass(qrToken, Mode.PITCH_CHECKIN);' }}
            title="Control de Acceso & Acreditación QR"
            subtitle="Herramienta oficial para staff y organizadores en FCMF · UG: escanea los pases digitales QR de los participantes para el ingreso presencial al auditorio y validación previa a la ronda de pitch."
            className="mb-6"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        {/* Restricción de acceso para organizadores */}
        {!isOrganizer && (
          <div className="hackathon-fade-up max-w-2xl mx-auto p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-sbg-blue" />
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-sbg-blue border border-blue-200 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Acceso Exclusivo para el Staff</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              El módulo de Check-in y acreditación con escáner QR está reservado para los miembros del equipo organizador del AWS Student Builder Group.
            </p>

            {import.meta.env.DEV && (
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <p className="text-xs font-mono text-slate-400 uppercase">
                  Simulador Rápido (Entorno de Desarrollo)
                </p>
                <button
                  type="button"
                  onClick={() => devLogin('organizer')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98]"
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
          <div className="hackathon-fade-up space-y-5">
            {/* Tabs consistentes con HackathonRegisterPage (underline limpio sobre fondo blanco) */}
            <div className="flex border-b border-slate-200 bg-white/80 backdrop-blur-xs rounded-t-2xl overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('camera')}
                className={`flex-1 min-w-[145px] py-3.5 px-4 text-center text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                  activeTab === 'camera'
                    ? 'border-sbg-blue text-sbg-blue bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/70'
                }`}
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Escáner de Cámara QR</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('manual');
                  stopScanner();
                }}
                className={`flex-1 min-w-[140px] py-3.5 px-4 text-center text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                  activeTab === 'manual'
                    ? 'border-sbg-blue text-sbg-blue bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/70'
                }`}
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>Búsqueda Manual</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('registered');
                  stopScanner();
                  loadRegistered();
                }}
                className={`flex-1 min-w-[145px] py-3.5 px-4 text-center text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                  activeTab === 'registered'
                    ? 'border-sbg-blue text-sbg-blue bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/70'
                }`}
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>Registrados</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                    activeTab === 'registered'
                      ? 'bg-blue-50 text-sbg-blue border border-blue-200'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {registeredTotal}
                </span>
              </button>
            </div>

            {/* TAB 1: CAMERA SCANNER */}
            {activeTab === 'camera' && (
              <div className="relative bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-sbg-blue" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-slate-900">Escáner de Gafetes QR</h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Apunta la cámara al código QR que el participante muestra en su teléfono.
                    </p>
                  </div>

                  {!scannerActive ? (
                    <button
                      type="button"
                      onClick={startScanner}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-[0.98] shrink-0"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Encender Cámara</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopScanner}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-[0.98] shrink-0"
                    >
                      <CameraOff className="w-4 h-4" />
                      <span>Detener Cámara</span>
                    </button>
                  )}
                </div>

                {/* HTML5 QR Code Container — sin hijos React dentro para evitar conflicto DOM con html5-qrcode */}
                <div className="w-full max-w-[380px] mx-auto aspect-square bg-slate-950 rounded-2xl overflow-hidden border border-slate-200 shadow-inner relative">
                  <div id={scannerContainerId} className="w-full h-full" />

                  {!scannerActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-6 text-center space-y-3 pointer-events-none bg-gradient-to-b from-slate-900/95 to-slate-950">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                        <Camera className="w-7 h-7 text-slate-400" />
                      </div>
                      <div className="space-y-1 max-w-[240px]">
                        <p className="text-xs font-semibold text-slate-200">Cámara apagada</p>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Haz clic en <span className="text-white font-semibold">Encender Cámara</span> para comenzar a escanear gafetes QR.
                        </p>
                      </div>
                    </div>
                  )}

                  {processing && (
                    <div className="absolute inset-x-4 bottom-4 py-2 px-3 rounded-xl bg-sbg-blueDarker/90 backdrop-blur-sm text-white text-xs font-mono font-bold text-center shadow-lg animate-pulse pointer-events-none">
                      Procesando acreditación...
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: MANUAL SEARCH */}
            {activeTab === 'manual' && (
              <div className="relative bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-sbg-blue" />

                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">Búsqueda Manual de Participante</h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Úsalo si el estudiante no tiene batería en el móvil o presenta dificultades con su pantalla.
                  </p>
                </div>

                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por nombre, correo o universidad..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-sbg-blue focus:ring-2 focus:ring-sbg-blue/20 transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={searchLoading || searchQuery.trim().length < 2}
                    className="px-5 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-[0.98] shrink-0"
                  >
                    {searchLoading ? 'Buscando...' : 'Buscar'}
                  </button>
                </form>

                {hasSearched && !searchLoading && searchResults.length === 0 ? (
                  <div className="py-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs sm:text-sm text-slate-500">
                    No se encontraron participantes para &ldquo;{searchQuery.trim()}&rdquo;.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {searchResults.map((usr) => (
                      <div
                        key={usr.id}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-sbg-blue font-mono font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(usr.full_name)}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 truncate">
                              {usr.full_name}
                            </h4>
                            <p className="text-xs text-slate-500 font-mono truncate">{usr.email}</p>
                            {usr.university && (
                              <p className="text-[11px] text-slate-400 truncate">{usr.university}</p>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0">
                          {usr.checked_in ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Acreditado
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={processing}
                              onClick={() => handleManualCheckin(usr)}
                              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
                            >
                              Acreditar Ahora
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: REGISTRADOS (REAL DB LIST) */}
            {activeTab === 'registered' && (
              <div className="relative bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-sbg-blue" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-slate-900">Participantes Acreditados</h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Listado actualizado en tiempo real de todos los asistentes que ya pasaron por check-in.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => loadRegistered({ page: registeredPage, q: registeredFilter })}
                    disabled={registeredLoading}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold shadow-2xs transition-all cursor-pointer disabled:opacity-50 active:scale-[0.98] shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-sbg-blue ${registeredLoading ? 'animate-spin' : ''}`} />
                    <span>{registeredLoading ? 'Actualizando…' : 'Actualizar'}</span>
                  </button>
                </div>

                {(registeredTotal > 0 || registeredFilter) && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setRegisteredPage(1);
                      loadRegistered({ page: 1, q: registeredFilter });
                    }}
                    className="flex gap-2"
                  >
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={registeredFilter}
                        onChange={(e) => setRegisteredFilter(e.target.value)}
                        placeholder="Filtrar por nombre, correo o universidad..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm focus:outline-none focus:border-sbg-blue focus:ring-2 focus:ring-sbg-blue/20 transition-all"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Filtrar
                    </button>
                  </form>
                )}

                {registeredLoading && registeredList.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-8 h-8 border-4 border-sbg-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-xs font-mono text-slate-500">Cargando participantes acreditados…</p>
                  </div>
                ) : registeredList.length === 0 ? (
                  <div className="py-12 px-4 text-center space-y-2.5 rounded-2xl bg-slate-50/80 border border-dashed border-slate-200">
                    <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                      <Users className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">
                      {registeredTotal === 0 && !registeredFilter
                        ? 'Aún no hay participantes acreditados'
                        : 'Sin coincidencias con ese filtro'}
                    </p>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                      {registeredTotal === 0 && !registeredFilter
                        ? 'Cuando acredites asistentes desde el escáner QR o búsqueda manual aparecerán automáticamente aquí.'
                        : 'Prueba con otro nombre o correo.'}
                    </p>
                  </div>
                ) : (
                  <>
                    <ul className="space-y-2.5">
                      {registeredList.map((item) => (
                        <li
                          key={item.user?.id || item.timestamp}
                          className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs transition-all"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-sbg-blue font-mono font-bold text-xs flex items-center justify-center shrink-0">
                              {getInitials(item.user?.full_name)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-slate-900 truncate">
                                  {item.user?.full_name || 'Participante'}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200/80 text-[10.5px] font-mono font-semibold text-sbg-blue">
                                  {item.team_name || 'Sin equipo asignado'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 font-mono truncate mt-0.5">
                                {item.user?.email}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 shrink-0">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-semibold whitespace-nowrap">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Acreditado
                            </span>
                            <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
                              {new Date(item.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {registeredTotalPages > 1 && (
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span className="text-xs font-mono text-slate-500">
                          Mostrando {(registeredPage - 1) * REGISTERED_PAGE_SIZE + 1}–
                          {Math.min(registeredPage * REGISTERED_PAGE_SIZE, registeredTotal)} de {registeredTotal}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={registeredPage <= 1 || registeredLoading}
                            onClick={() => setRegisteredPage((p) => Math.max(1, p - 1))}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                            <span>Anterior</span>
                          </button>
                          <span className="text-xs font-mono font-bold text-slate-700 px-2">
                            {registeredPage} / {registeredTotalPages}
                          </span>
                          <button
                            type="button"
                            disabled={registeredPage >= registeredTotalPages || registeredLoading}
                            onClick={() => setRegisteredPage((p) => Math.min(registeredTotalPages, p + 1))}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <span>Siguiente</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
