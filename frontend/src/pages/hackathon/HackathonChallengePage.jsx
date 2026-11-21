import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Clock,
  Eye,
  EyeOff,
  FileText,
  ListChecks,
  Lock,
  RefreshCw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import { PublicTeaserText, SectionHeader } from '@/components/ui';
import { useCountdown, useInView } from '@/hooks';
import {
  GENERAL_EVENT_RULES,
  PUBLIC_TEASER,
  PUBLIC_TITLE,
  formatEventDateLong,
  formatEventDateTime,
  formatEventTimeRange,
} from '@/data';

export default function HackathonChallengePage() {
  const { userProfile, token } = useAuth();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notConfigured, setNotConfigured] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [devHideChallenge, setDevHideChallenge] = useState(false);

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    setNotConfigured(false);
    setFetchError(false);
    try {
      const data = await hackathonApi.getChallenge(token);
      setChallenge(data);
    } catch (err) {
      if (err?.status === 404) {
        setNotConfigured(true);
      } else {
        setFetchError(true);
      }
      setChallenge(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  const timeLeft = useCountdown(challenge?.release_at);

  const isOrganizer =
    userProfile?.role === 'organizer' || userProfile?.role === 'admin';
  const isDevHidden = import.meta.env.DEV ? isOrganizer && devHideChallenge : false;
  const showFullChallenge = Boolean(
    challenge && !isDevHidden && (challenge.is_unlocked || isOrganizer)
  );

  const headerTitle = showFullChallenge ? challenge.title : PUBLIC_TITLE;
  const dateLabel = formatEventDateLong(challenge?.release_at);
  const timeRangeLabel = formatEventTimeRange(
    challenge?.release_at,
    challenge?.deadline_at
  );

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[360px] bg-[#42b4ff]/15 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-20 w-[450px] h-[350px] bg-[#ff9900]/8 blur-[130px] rounded-full pointer-events-none -z-10" />

      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6">
        <div
          ref={headerRef}
          className={`transition-all duration-700 ease-out ${
            headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-4">
            <div className="space-y-3 max-w-2xl">
              <SectionHeader
                as="h1"
                code={{ lang: 'python', line: 'from aws_cdk import aws_bedrock, aws_lambda' }}
                title={headerTitle}
                subtitle={<PublicTeaserText text={PUBLIC_TEASER} />}
                align="left"
                maxWidth="max-w-2xl"
                className="mb-0"
              />
            </div>

            {/* Countdown & Actions on the right */}
            <div className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1.5 text-left sm:text-right">
                  {challenge?.is_unlocked ? 'Reto Habilitado' : 'Apertura del Reto (GMT-5)'}
                </span>

                {timeLeft ? (
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'DÍAS', val: timeLeft.days },
                      { label: 'HORAS', val: timeLeft.hours },
                      { label: 'MIN', val: timeLeft.minutes },
                      { label: 'SEG', val: timeLeft.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="px-2.5 py-2 sm:px-3 sm:py-2.5 rounded-xl bg-white border border-slate-200 text-center min-w-[56px] shadow-2xs"
                      >
                        <span className="block text-lg sm:text-xl font-black text-[#08265E] font-mono leading-none">
                          {String(unit.val).padStart(2, '0')}
                        </span>
                        <span className="text-[9px] font-mono font-bold text-slate-400 mt-1 block">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-3 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-500 shadow-2xs">
                    {loading ? 'Consultando horario…' : 'Horario no disponible'}
                  </div>
                )}
              </div>

              <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                <Link
                  to={ROUTES.HACKATHON.REGISTER}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold shadow-xs transition-all active:scale-[0.98]"
                >
                  <span>Mi Equipo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={ROUTES.HACKATHON.SUBMISSION}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all"
                >
                  <span>Ir a Entrega</span>
                </Link>
              </div>
            </div>
          </div>

          {import.meta.env.DEV && isOrganizer && challenge && (
            <div className="mt-4 flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-xs font-mono text-amber-900">
                Modo desarrollo · Vista local del organizador
              </span>
              <button
                type="button"
                onClick={() => setDevHideChallenge((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-mono font-bold transition-all cursor-pointer"
              >
                {devHideChallenge ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                <span>{devHideChallenge ? 'Mostrar reto' : 'Ocultar reto'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        {loading && (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-[#0F47AD] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-mono">Consultando estado del reto…</p>
          </div>
        )}

        {!loading && notConfigured && (
          <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-white border border-amber-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Reto aún no configurado</h2>
            <p className="text-sm text-slate-600">
              El reto oficial y el calendario de entregas todavía no se han habilitado. Horario no disponible.
            </p>
          </div>
        )}

        {!loading && fetchError && (
          <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-white border border-red-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-red-500" />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Horario no disponible</h2>
            <p className="text-sm text-slate-600">
              No se pudo conectar con el servidor para obtener el estado del reto.
            </p>
            <button
              type="button"
              onClick={loadChallenge}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reintentar</span>
            </button>
          </div>
        )}

        {!loading && challenge && (
          <div
            ref={contentRef}
            className={`space-y-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {!showFullChallenge ? (
              <div className="relative bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-sm overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#ff9900] shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-mono font-bold uppercase">
                        Protegido hasta la apertura
                      </span>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                        {PUBLIC_TITLE}
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="pt-6 space-y-6">
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
                    <PublicTeaserText text={PUBLIC_TEASER} />
                  </p>

                  <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-mono text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#ff9900]" />
                      <span>{dateLabel || 'Horario no disponible'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#0F47AD]" />
                      <span>{timeRangeLabel || 'Horario no disponible'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {isOrganizer && !challenge.is_unlocked && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-xs sm:text-sm text-amber-900 font-medium">
                    <Eye className="w-4 h-4 text-[#ff9900] shrink-0" />
                    <span>Vista previa de organizador: los participantes aún no lo ven</span>
                  </div>
                )}

                <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#16a34a]" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                        {challenge.is_unlocked ? (
                          <Unlock className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-mono font-bold uppercase">
                          {challenge.is_unlocked ? 'Reto Desbloqueado' : 'Vista Previa'}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                          {challenge.title}
                        </h2>
                      </div>
                    </div>

                    <div className="text-xs font-mono text-slate-500 space-y-1">
                      <div>
                        Apertura:{' '}
                        <span className="text-slate-800 font-semibold">
                          {formatEventDateTime(challenge.release_at) || 'Horario no disponible'}
                        </span>
                      </div>
                      <div>
                        Cierre:{' '}
                        <span className="text-slate-800 font-semibold">
                          {formatEventDateTime(challenge.deadline_at) || 'Horario no disponible'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 space-y-6">
                    <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                      {challenge.description}
                    </div>

                    {challenge.rules && (
                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <ListChecks className="w-4 h-4 text-[#0F47AD]" />
                          <span>Reglas Específicas del Reto</span>
                        </h3>
                        <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {challenge.rules}
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                      <Link
                        to={ROUTES.HACKATHON.SUBMISSION}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-95"
                      >
                        <span>Ir a Entrega de Solución</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Reglas Generales del Evento (no secretas, siempre visibles) */}
            <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
              <div className="pb-5 border-b border-slate-100">
                <span className="font-mono text-xs font-semibold text-slate-400">
                  # rules: general-event-guidelines
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                  Lineamientos Generales del Evento
                </h3>
              </div>

              <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {GENERAL_EVENT_RULES.map((rule) => (
                  <div
                    key={rule.num}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#08265E] text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        {rule.num}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm">{rule.title}</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{rule.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
