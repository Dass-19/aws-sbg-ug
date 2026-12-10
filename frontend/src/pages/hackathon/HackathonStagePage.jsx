import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Crown,
  Eye,
  Info,
  Maximize2,
  Medal,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ROUTES, COLORS } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';
import { usePageSeo } from '@hooks/usePageSeo';

export default function HackathonStagePage() {
  usePageSeo('/hackathon/stage');
  const { token } = useAuth();

  const [podium, setPodium] = useState([]);
  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'error' | 'ready'
  const [errorMessage, setErrorMessage] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Reveal state: 0 = none revealed, 1 = 3rd place revealed, 2 = 2nd place revealed, 3 = 1st place revealed
  const [revealStep, setRevealStep] = useState(0);
  const [countdown, setCountdown] = useState(null);
  const countdownTimerRef = useRef(null);
  const fireworksRafRef = useRef(null);

  // Modal showcase state: { rank: 1 | 2 | 3, data: {...} } or null
  const [activeModalCard, setActiveModalCard] = useState(null);

  const stopFireworks = useCallback(() => {
    if (fireworksRafRef.current !== null) {
      cancelAnimationFrame(fireworksRafRef.current);
      fireworksRafRef.current = null;
    }
  }, []);

  const clearCountdownTimer = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const loadPodium = useCallback(async () => {
    if (!token) {
      setLoadState('error');
      setErrorMessage('Se requiere una sesión de organizador para cargar el podio oficial.');
      return;
    }
    setLoadState('loading');
    setErrorMessage('');
    try {
      const data = await hackathonApi.getPodium(token);
      setPodium(Array.isArray(data) ? data : []);
      setLoadState('ready');
    } catch (err) {
      setPodium([]);
      setLoadState('error');
      setErrorMessage(
        err?.message || 'No se pudo obtener el podio oficial desde el servidor.'
      );
    }
  }, [token]);

  useEffect(() => {
    loadPodium();
    return () => {
      clearCountdownTimer();
      stopFireworks();
    };
  }, [loadPodium, clearCountdownTimer, stopFireworks]);

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveModalCard(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
      setIsFullscreen(Boolean(document.fullscreenElement));
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
  };

  const triggerBronzeConfetti = () => {
    confetti({
      particleCount: 85,
      spread: 75,
      angle: 110,
      origin: { y: 0.65, x: 0.78 },
      colors: ['#c2410c', '#ea580c', '#f59e0b', '#ffffff'],
    });
  };

  const triggerSilverConfetti = () => {
    confetti({
      particleCount: 95,
      spread: 80,
      angle: 70,
      origin: { y: 0.65, x: 0.22 },
      colors: ['#94a3b8', '#cbd5e1', COLORS.ugBlue, '#ffffff'],
    });
  };

  const triggerGoldFireworks = () => {
    stopFireworks();
    const end = Date.now() + 4 * 1000;
    const colors = ['#FFD700', '#FFA500', '#FF4500', COLORS.sky, '#ffffff'];

    const frame = () => {
      confetti({
        particleCount: 8,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: colors,
      });
      confetti({
        particleCount: 8,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: colors,
      });

      if (Date.now() < end) {
        fireworksRafRef.current = requestAnimationFrame(frame);
      } else {
        fireworksRafRef.current = null;
      }
    };
    fireworksRafRef.current = requestAnimationFrame(frame);
  };

  const firstPlace = podium.find((p) => p.rank === 1) || null;
  const secondPlace = podium.find((p) => p.rank === 2) || null;
  const thirdPlace = podium.find((p) => p.rank === 3) || null;
  const hasTop3Tie = [firstPlace, secondPlace, thirdPlace].some(
    (p) => Boolean(p?.tied_with_previous)
  );

  const handleRevealNext = () => {
    if (loadState !== 'ready' || countdown !== null) return;

    if (revealStep === 0) {
      setRevealStep(1);
      if (thirdPlace) {
        setActiveModalCard({ rank: 3, data: thirdPlace });
        triggerBronzeConfetti();
      }
    } else if (revealStep === 1) {
      setRevealStep(2);
      if (secondPlace) {
        setActiveModalCard({ rank: 2, data: secondPlace });
        triggerSilverConfetti();
      }
    } else if (revealStep === 2) {
      if (!firstPlace) {
        setRevealStep(3);
        return;
      }
      clearCountdownTimer();
      let remaining = 3;
      setCountdown(remaining);
      countdownTimerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearCountdownTimer();
          setCountdown(null);
          setRevealStep(3);
          setActiveModalCard({ rank: 1, data: firstPlace });
          triggerGoldFireworks();
          return;
        }
        setCountdown(remaining);
      }, 1000);
    }
  };

  const resetStage = () => {
    clearCountdownTimer();
    stopFireworks();
    setRevealStep(0);
    setCountdown(null);
    setActiveModalCard(null);
  };

  const isReady = loadState === 'ready';

  return (
    <div className="isolate h-screen max-h-screen overflow-hidden bg-white text-slate-800 flex flex-col justify-center items-center selection:bg-aws-orange selection:text-slate-900 relative font-sans p-4 sm:p-6">
      {/* Patrones visuales de fondo */}
      <div className="fixed inset-0 bg-grid-pattern opacity-60 pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-pixel-dots opacity-20 pointer-events-none -z-10" />

      {/* Floating AWS Service Icons in background */}
      <FloatingAwsIcons />

      {/* Controles flotantes de navegación y pantalla completa */}
      <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-20">
        <Link
          to={ROUTES.HACKATHON.EVALUATION}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200/90 hover:border-slate-300 bg-white/95 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-all shadow-xs backdrop-blur-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
          <span>Salir del Modo Stage</span>
        </Link>
      </div>

      <div className="absolute top-4 sm:top-6 right-4 sm:right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={resetStage}
          disabled={!isReady}
          title="Reiniciar Secuencia de Revelación"
          className="p-2 sm:p-2.5 rounded-xl border border-slate-200/90 hover:border-slate-300 bg-white/95 hover:bg-slate-50 text-slate-600 transition-all cursor-pointer shadow-xs backdrop-blur-xs disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          title="Pantalla Completa"
          className="p-2 sm:p-2.5 rounded-xl border border-slate-200/90 hover:border-slate-300 bg-white/95 hover:bg-slate-50 text-slate-600 transition-all cursor-pointer shadow-xs backdrop-blur-xs"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Suspense Countdown Overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="text-center space-y-3 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl max-w-sm w-full mx-4">
            <Trophy className="w-14 h-14 text-aws-orange mx-auto animate-bounce" />
            <h2 className="text-xs font-mono font-black text-sbg-blueDarker uppercase tracking-wider">
              Revelando al Ganador Absoluto...
            </h2>
            <div className="text-7xl font-black font-mono text-sbg-blue drop-shadow-sm">
              {countdown}
            </div>
          </div>
        </div>
      )}

      {/* FIFA Walkout Showcase Modal (Solo datos reales) */}
      {activeModalCard?.data && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setActiveModalCard(null)}
        >
          <div
            className="absolute w-[500px] h-[500px] sm:w-[650px] sm:h-[650px] rounded-full pointer-events-none blur-3xl opacity-60"
            style={{
              background:
                activeModalCard.rank === 1
                  ? 'radial-gradient(circle, rgba(255, 153, 0, 0.45) 0%, transparent 70%)'
                  : activeModalCard.rank === 2
                  ? 'radial-gradient(circle, rgba(148, 163, 184, 0.45) 0%, transparent 70%)'
                  : 'radial-gradient(circle, rgba(234, 88, 12, 0.45) 0%, transparent 70%)',
            }}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              '--aura-color':
                activeModalCard.rank === 1
                  ? 'rgba(255, 153, 0, 0.65)'
                  : activeModalCard.rank === 2
                  ? 'rgba(148, 163, 184, 0.6)'
                  : 'rgba(234, 88, 12, 0.6)',
            }}
            className={`relative w-full max-w-sm sm:max-w-md rounded-3xl bg-white border-2 text-center p-6 sm:p-8 shadow-2xl overflow-hidden animate-fifa-modal-spin animate-fifa-aura ${
              activeModalCard.rank === 1
                ? 'border-aws-orange ring-4 ring-amber-300/60'
                : activeModalCard.rank === 2
                ? 'border-slate-300 ring-4 ring-slate-200/80'
                : 'border-orange-400 ring-4 ring-orange-200/80'
            }`}
          >
            <div
              className={`absolute -inset-4 rounded-3xl border-2 pointer-events-none animate-fifa-shockwave ${
                activeModalCard.rank === 1
                  ? 'border-aws-orange'
                  : activeModalCard.rank === 2
                  ? 'border-slate-400'
                  : 'border-orange-500'
              }`}
            />

            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none animate-fifa-shine" />

            <div
              className={`absolute inset-x-0 top-0 h-2 ${
                activeModalCard.rank === 1
                  ? 'bg-gradient-to-r from-amber-400 via-aws-orange to-yellow-300'
                  : activeModalCard.rank === 2
                  ? 'bg-gradient-to-r from-slate-300 via-slate-400 to-slate-200'
                  : 'bg-gradient-to-r from-orange-400 via-orange-600 to-amber-600'
              }`}
            />

            <button
              type="button"
              onClick={() => setActiveModalCard(null)}
              title="Cerrar modal"
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer z-20"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono font-black uppercase tracking-wider shadow-2xs ${
                  activeModalCard.rank === 1
                    ? 'bg-amber-100 text-amber-950 border border-amber-300'
                    : activeModalCard.rank === 2
                    ? 'bg-slate-100 text-slate-800 border border-slate-300'
                    : 'bg-orange-100 text-orange-950 border border-orange-300'
                }`}
              >
                {activeModalCard.rank === 1 && <Crown className="w-3.5 h-3.5 text-aws-orange" />}
                {activeModalCard.rank === 2 && <Medal className="w-3.5 h-3.5 text-slate-600" />}
                {activeModalCard.rank === 3 && <Award className="w-3.5 h-3.5 text-orange-600" />}
                {activeModalCard.rank === 1 && '1° Lugar • Gran Campeón Oro'}
                {activeModalCard.rank === 2 && '2° Lugar • Subcampeón Plata'}
                {activeModalCard.rank === 3 && '3° Lugar • Bronce Oficial'}
              </span>
            </div>

            <div
              className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl mx-auto mb-3.5 flex items-center justify-center border shadow-inner ${
                activeModalCard.rank === 1
                  ? 'bg-amber-50 border-amber-300 text-aws-orange'
                  : activeModalCard.rank === 2
                  ? 'bg-slate-50 border-slate-300 text-slate-600'
                  : 'bg-orange-50 border-orange-300 text-orange-600'
              }`}
            >
              {activeModalCard.rank === 1 && <Trophy className="w-9 h-9 sm:w-10 sm:h-10 animate-pulse text-aws-orange" />}
              {activeModalCard.rank === 2 && <Medal className="w-9 h-9 sm:w-10 sm:h-10 text-slate-600" />}
              {activeModalCard.rank === 3 && <Award className="w-9 h-9 sm:w-10 sm:h-10 text-orange-600" />}
            </div>

            <div className="space-y-1.5 mb-4 sm:mb-5">
              <h2 className="text-lg sm:text-2xl font-black text-slate-950 tracking-tight leading-snug">
                {activeModalCard.data.project_name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Equipo: <strong className="text-slate-900 font-bold">{activeModalCard.data.team_name}</strong>
              </p>
            </div>

            <div
              className={`p-3 rounded-2xl border mb-5 ${
                activeModalCard.rank === 1
                  ? 'bg-amber-50/70 border-amber-200'
                  : activeModalCard.rank === 2
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-orange-50/70 border-orange-200'
              }`}
            >
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                Calificación Oficial del Jurado
              </span>
              <div className="flex items-center justify-center gap-1">
                <span
                  className={`text-2xl sm:text-3xl font-mono font-black ${
                    activeModalCard.rank === 1
                      ? 'text-aws-orange'
                      : activeModalCard.rank === 2
                      ? 'text-slate-800'
                      : 'text-orange-700'
                  }`}
                >
                  {activeModalCard.data.final_score.toFixed(2)}
                </span>
                <span className="text-[11px] font-mono text-slate-400 font-normal">/ 10.00</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveModalCard(null)}
              className={`w-full py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 ${
                activeModalCard.rank === 1
                  ? 'bg-aws-orange hover:bg-builder-orangeDark hover:text-white text-slate-950'
                  : activeModalCard.rank === 2
                  ? 'bg-sbg-blueDarker hover:bg-[#05173b] text-white'
                  : 'bg-[#c2410c] hover:bg-[#9a3412] text-white'
              }`}
            >
              <span>
                {activeModalCard.rank === 1
                  ? '¡Celebrar y Ver Podio Completo!'
                  : 'Colocar en el Podio y Continuar'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Main Stage Content */}
      <div className="relative z-10 max-w-5xl w-full flex flex-col items-center justify-center">
        {/* Title Block */}
        <div className="text-center space-y-1 mb-5 sm:mb-7">
          <p className="font-mono text-[11px] sm:text-xs text-slate-400">
            <span className="text-slate-400 mr-1.5">bash</span>
            <span className="font-bold text-sbg-blue">$ </span>
            <span>sbg-ceremony --reveal-podium</span>
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-950">
            Gran podio Hackathon 2027
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Hackathon de Data Science &amp; IA en AWS • FCMF • Universidad de Guayaquil
          </p>
        </div>

        {/* Loading State */}
        {loadState === 'loading' && (
          <div className="max-w-md w-full p-8 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
            <div className="w-10 h-10 border-4 border-sbg-blue border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs sm:text-sm font-mono text-slate-500">
              Cargando podio oficial desde el servidor…
            </p>
          </div>
        )}

        {/* Error State (Sin datos de ejemplo, revelar deshabilitado) */}
        {loadState === 'error' && (
          <div className="max-w-md w-full relative p-7 rounded-2xl bg-white border border-red-200 shadow-sm text-center space-y-4 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-red-600" />
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">
                Podio oficial no disponible
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={loadPodium}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reintentar</span>
            </button>
          </div>
        )}

        {/* Ready State */}
        {isReady && (
          <>
            {/* Discreet organizer tie notice BEFORE starting reveal */}
            {revealStep === 0 && hasTop3Tie && (
              <div className="mb-4 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2 shadow-2xs max-w-2xl">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Aviso al organizador: hay empate de puntaje redondeado en el Top 3; el orden ya aplica el desempate oficial de la rúbrica.
                </span>
              </div>
            )}

            {/* Podium 3 Cards (Ordered 2nd, 1st, 3rd) */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 items-end w-full max-w-4xl mx-auto">
              {/* 2ND PLACE (PLATA) */}
              <div className="flex flex-col items-center w-full relative">
                {revealStep >= 2 && secondPlace && (
                  <div className="absolute -inset-2 rounded-3xl border-2 border-slate-400/80 pointer-events-none animate-fifa-shockwave" />
                )}

                <div
                  key={revealStep >= 2 ? 'silver-unlocked' : 'silver-mystery'}
                  onClick={
                    revealStep >= 2 && secondPlace
                      ? () => setActiveModalCard({ rank: 2, data: secondPlace })
                      : undefined
                  }
                  style={{ '--aura-color': 'rgba(148, 163, 184, 0.55)' }}
                  title={revealStep >= 2 && secondPlace ? 'Click para ampliar en modal' : undefined}
                  className={`w-full rounded-2xl p-4 sm:p-5 text-center transition-all duration-300 border bg-white relative overflow-hidden shadow-xs ${
                    revealStep >= 2 && secondPlace
                      ? 'border-slate-300 ring-2 ring-slate-200/80 shadow-sm animate-fifa-reveal animate-fifa-aura cursor-pointer hover:scale-[1.02] hover:shadow-md'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-slate-400" />

                  {revealStep >= 2 && secondPlace && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none animate-fifa-shine" />
                  )}

                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center mx-auto mb-2 shadow-2xs">
                    <Medal className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600" />
                  </div>

                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 mb-2">
                    2° Lugar • Plata
                  </span>

                  {revealStep >= 2 ? (
                    secondPlace ? (
                      <div className="space-y-1">
                        <h3 className="text-xs sm:text-sm md:text-base font-bold text-slate-900 tracking-tight leading-tight">
                          {secondPlace.project_name}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Equipo: <strong className="text-slate-800">{secondPlace.team_name}</strong>
                        </p>
                        <div className="pt-1.5 border-t border-slate-100">
                          <span className="text-base sm:text-lg font-mono font-black text-slate-800">
                            {secondPlace.final_score.toFixed(2)}
                            <span className="text-[10px] text-slate-400 font-normal"> / 10</span>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-2.5 text-center space-y-0.5">
                        <span className="text-sm sm:text-base font-mono font-bold text-slate-400 block">
                          Puesto desierto
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono">Sin entregas evaluadas</p>
                      </div>
                    )
                  ) : (
                    <div className="py-2.5 text-center space-y-0.5">
                      <span className="text-2xl sm:text-3xl font-mono font-black text-slate-300 tracking-widest block">
                        ???
                      </span>
                      <p className="text-[10px] text-slate-400 font-mono">En Suspenso</p>
                    </div>
                  )}
                </div>
                <div className="w-24 sm:w-32 h-11 sm:h-13 bg-slate-100 border-t-2 border-x border-slate-300 rounded-t-xl mt-1 flex items-center justify-center text-xs sm:text-sm font-mono font-black text-slate-500 shadow-2xs">
                  #2
                </div>
              </div>

              {/* 1ST PLACE (ORO - GRAN CAMPEÓN) */}
              <div className="flex flex-col items-center w-full relative">
                {revealStep >= 3 && firstPlace && (
                  <div className="absolute -inset-3 rounded-3xl border-3 border-aws-orange pointer-events-none animate-fifa-shockwave" />
                )}

                <div
                  key={revealStep >= 3 ? 'gold-unlocked' : 'gold-mystery'}
                  onClick={
                    revealStep >= 3 && firstPlace
                      ? () => setActiveModalCard({ rank: 1, data: firstPlace })
                      : undefined
                  }
                  style={{ '--aura-color': 'rgba(255, 153, 0, 0.65)' }}
                  title={revealStep >= 3 && firstPlace ? 'Click para ampliar en modal' : undefined}
                  className={`w-full rounded-2xl p-4 sm:p-6 text-center transition-all duration-300 border bg-white relative overflow-hidden shadow-sm ${
                    revealStep >= 3 && firstPlace
                      ? 'border-aws-orange ring-2 ring-amber-300/80 shadow-md scale-105 z-10 animate-fifa-reveal animate-fifa-aura cursor-pointer hover:scale-[1.07] hover:shadow-lg'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-aws-orange" />

                  {revealStep >= 3 && firstPlace && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/90 to-transparent pointer-events-none animate-fifa-shine" />
                  )}

                  {revealStep >= 3 && firstPlace && (
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-aws-orange text-slate-950 font-black text-[9px] sm:text-[10px] uppercase tracking-wider shadow-2xs flex items-center gap-1">
                      <Crown className="w-3 h-3" />
                      CAMPEÓN
                    </div>
                  )}

                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-amber-50 text-aws-orange border border-amber-200 flex items-center justify-center mx-auto mb-2 shadow-2xs ${
                      revealStep >= 3 && firstPlace ? 'mt-2.5' : ''
                    }`}
                  >
                    <Trophy className="w-6 h-6 sm:w-7 sm:h-7 text-aws-orange" />
                  </div>

                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-mono font-black uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200 mb-2">
                    1° Lugar • Oro Absoluto
                  </span>

                  {revealStep >= 3 ? (
                    firstPlace ? (
                      <div className="space-y-1.5">
                        <h3 className="text-sm sm:text-base md:text-lg font-black text-sbg-blueDarker tracking-tight leading-tight">
                          {firstPlace.project_name}
                        </h3>
                        <p className="text-xs text-slate-600">
                          Equipo: <strong className="text-slate-900 font-bold">{firstPlace.team_name}</strong>
                        </p>
                        <div className="pt-2 border-t border-amber-100">
                          <span className="text-lg sm:text-2xl font-mono font-black text-aws-orange">
                            {firstPlace.final_score.toFixed(2)}
                            <span className="text-[10px] text-amber-700/80 font-normal"> / 10</span>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-3.5 text-center space-y-0.5">
                        <span className="text-sm sm:text-base font-mono font-bold text-slate-400 block">
                          Puesto desierto
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono">Sin entregas evaluadas</p>
                      </div>
                    )
                  ) : (
                    <div className="py-3.5 text-center space-y-0.5">
                      <span className="text-3xl sm:text-4xl font-mono font-black text-amber-300/80 tracking-widest block">
                        ???
                      </span>
                      <p className="text-[10px] text-amber-600/80 font-mono">En Suspenso</p>
                    </div>
                  )}
                </div>
                <div className="w-28 sm:w-36 h-16 sm:h-20 bg-amber-50 border-t-2 border-x border-aws-orange rounded-t-xl mt-1 flex items-center justify-center text-sm sm:text-base font-mono font-black text-sbg-blueDarker shadow-2xs">
                  #1
                </div>
              </div>

              {/* 3RD PLACE (BRONCE) */}
              <div className="flex flex-col items-center w-full relative">
                {revealStep >= 1 && thirdPlace && (
                  <div className="absolute -inset-2 rounded-3xl border-2 border-orange-400/80 pointer-events-none animate-fifa-shockwave" />
                )}

                <div
                  key={revealStep >= 1 ? 'bronze-unlocked' : 'bronze-mystery'}
                  onClick={
                    revealStep >= 1 && thirdPlace
                      ? () => setActiveModalCard({ rank: 3, data: thirdPlace })
                      : undefined
                  }
                  style={{ '--aura-color': 'rgba(234, 88, 12, 0.45)' }}
                  title={revealStep >= 1 && thirdPlace ? 'Click para ampliar en modal' : undefined}
                  className={`w-full rounded-2xl p-4 sm:p-5 text-center transition-all duration-300 border bg-white relative overflow-hidden shadow-xs ${
                    revealStep >= 1 && thirdPlace
                      ? 'border-orange-300 ring-2 ring-orange-200/80 shadow-sm animate-fifa-reveal animate-fifa-aura cursor-pointer hover:scale-[1.02] hover:shadow-md'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-orange-600" />

                  {revealStep >= 1 && thirdPlace && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none animate-fifa-shine" />
                  )}

                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-orange-50 text-orange-700 border border-orange-200 flex items-center justify-center mx-auto mb-2 shadow-2xs">
                    <Award className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                  </div>

                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider bg-orange-50 text-orange-800 border border-orange-200 mb-2">
                    3° Lugar • Bronce
                  </span>

                  {revealStep >= 1 ? (
                    thirdPlace ? (
                      <div className="space-y-1">
                        <h3 className="text-xs sm:text-sm md:text-base font-bold text-slate-900 tracking-tight leading-tight">
                          {thirdPlace.project_name}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Equipo: <strong className="text-slate-800">{thirdPlace.team_name}</strong>
                        </p>
                        <div className="pt-1.5 border-t border-slate-100">
                          <span className="text-base sm:text-lg font-mono font-black text-orange-700">
                            {thirdPlace.final_score.toFixed(2)}
                            <span className="text-[10px] text-slate-400 font-normal"> / 10</span>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-2.5 text-center space-y-0.5">
                        <span className="text-sm sm:text-base font-mono font-bold text-slate-400 block">
                          Puesto desierto
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono">Sin entregas evaluadas</p>
                      </div>
                    )
                  ) : (
                    <div className="py-2.5 text-center space-y-0.5">
                      <span className="text-2xl sm:text-3xl font-mono font-black text-slate-300 tracking-widest block">
                        ???
                      </span>
                      <p className="text-[10px] text-slate-400 font-mono">En Suspenso</p>
                    </div>
                  )}
                </div>
                <div className="w-24 sm:w-32 h-8 sm:h-10 bg-orange-50 border-t-2 border-x border-orange-300 rounded-t-xl mt-1 flex items-center justify-center text-xs sm:text-sm font-mono font-black text-orange-700 shadow-2xs">
                  #3
                </div>
              </div>
            </div>

            {/* Action Controls */}
            <div className="mt-6 sm:mt-7 flex items-center justify-center">
              {revealStep === 0 && (
                <button
                  type="button"
                  onClick={handleRevealNext}
                  disabled={!isReady || countdown !== null}
                  className="px-6 py-2.5 rounded-xl bg-[#c2410c] hover:bg-[#9a3412] text-white font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <Eye className="w-4 h-4" />
                  <span>Revelar 3° Lugar (Bronce)</span>
                </button>
              )}

              {revealStep === 1 && (
                <button
                  type="button"
                  onClick={handleRevealNext}
                  disabled={!isReady || countdown !== null}
                  className="px-6 py-2.5 rounded-xl bg-sbg-blueDarker hover:bg-[#05173b] text-white font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <Eye className="w-4 h-4" />
                  <span>Revelar 2° Lugar (Plata)</span>
                </button>
              )}

              {revealStep === 2 && (
                <button
                  type="button"
                  onClick={handleRevealNext}
                  disabled={!isReady || countdown !== null}
                  className="px-7 py-3 rounded-xl bg-aws-orange hover:bg-builder-orangeDark hover:text-white text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2 animate-pulse disabled:opacity-50"
                >
                  <Crown className="w-4 h-4" />
                  <span>¡Revelar Ganador Absoluto (1° Lugar Oro)!</span>
                </button>
              )}

              {revealStep === 3 && (
                <button
                  type="button"
                  onClick={resetStage}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Reiniciar Presentación</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
