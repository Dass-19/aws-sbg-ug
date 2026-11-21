import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCode,
  RefreshCw,
  Sliders,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hackathonApi } from '@/services/hackathonApi';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks';
import { formatEventDateTime } from '@/data';
import { ROUTES } from '@constants';

export default function HackathonJudgesStatusPage() {
  const { token } = useAuth();
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  const loadStatus = useCallback(
    async (isManual = false) => {
      if (!token) {
        setLoading(false);
        return;
      }
      if (isManual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const data = await hackathonApi.getJudgesStatus(token);
        setStatusData(data);
      } catch (err) {
        setError(err.message || 'No se pudo obtener el estado de calificación por jurado.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    loadStatus(false);
  }, [loadStatus]);

  const submissionsTotal = statusData?.submissions_total ?? 0;
  const judges = statusData?.judges ?? [];
  const submissions = statusData?.submissions ?? [];

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div
          ref={headerRef}
          className={`transition-all duration-700 ease-out ${
            headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pb-6 border-b border-slate-100">
            <SectionHeader
              as="h1"
              code={{ lang: 'bash', line: '$ aws hackathon describe-judges-status --no-cache' }}
              title="Estado de Calificación por Jurado"
              subtitle="Monitoreo operativo para organizadores: avance por jurado acreditado y cobertura completa de rúbrica por proyecto."
              className="max-w-3xl"
            />

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 md:pt-4">
              <button
                type="button"
                onClick={() => loadStatus(true)}
                disabled={loading || refreshing}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 text-xs sm:text-sm font-bold shadow-2xs transition-all cursor-pointer disabled:opacity-50 active:scale-[0.98]"
              >
                <RefreshCw className={`w-4 h-4 text-[#0F47AD] ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Actualizando…' : 'Actualizar'}</span>
              </button>

              <Link
                to={ROUTES.HACKATHON.STAGE}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#0F47AD]/25 transition-all active:scale-[0.98]"
              >
                <Trophy className="w-4 h-4 text-[#ff9900]" />
                <span>Stage Podio</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {loading && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 border-4 border-[#0F47AD] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-mono">Consultando estado de evaluación sin caché…</p>
          </div>
        )}

        {!loading && error && (
          <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-white border border-red-200 shadow-sm text-center space-y-4 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-red-600" />
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">Error al consultar el avance</h2>
              <p className="text-sm text-slate-600">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => loadStatus(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reintentar</span>
            </button>
          </div>
        )}

        {!loading && !error && statusData && (
          <div
            ref={contentRef}
            className={`space-y-6 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="relative p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[11px] font-mono font-bold uppercase">Entregas Oficiales</span>
                  <FileCode className="w-4 h-4 text-[#0F47AD]" />
                </div>
                <span className="text-2xl font-mono font-black text-slate-900 block">
                  {submissionsTotal}
                </span>
                <span className="text-[11px] text-slate-500">Manuales y autoentregadas</span>
              </div>

              <div className="relative p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-[#16a34a]" />
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[11px] font-mono font-bold uppercase">Jurados Activos</span>
                  <Users className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-2xl font-mono font-black text-slate-900 block">
                  {judges.length}
                </span>
                <span className="text-[11px] text-slate-500">Registrados o con notas</span>
              </div>

              <div className="relative p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[11px] font-mono font-bold uppercase">Criterios Rúbrica</span>
                  <Sliders className="w-4 h-4 text-[#ff9900]" />
                </div>
                <span className="text-2xl font-mono font-black text-slate-900 block">
                  {statusData.criteria_count}
                </span>
                <span className="text-[11px] text-slate-500">Requeridos por evaluación</span>
              </div>

              <div className="relative p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-[#08265E]" />
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[11px] font-mono font-bold uppercase">Última Consulta</span>
                  <Clock className="w-4 h-4 text-[#08265E]" />
                </div>
                <span className="text-xs sm:text-sm font-mono font-bold text-slate-900 block mt-1">
                  {formatEventDateTime(statusData.generated_at) || '—'}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Cierre: {formatEventDateTime(statusData.deadline_at) || '—'}
                </span>
              </div>
            </div>

            {/* Avance por Jurado */}
            <div className="relative rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
              <div className="h-1 bg-[#0F47AD]" />
              <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck className="w-5 h-5 text-[#0F47AD]" />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Avance por Jurado</h2>
                    <p className="text-xs text-slate-500">
                      Cada jurado evalúa todas las entregas enviadas sobre {statusData.criteria_count} criterios ponderados.
                    </p>
                  </div>
                </div>
                <Link
                  to={ROUTES.HACKATHON.EVALUATION}
                  className="text-xs font-bold text-[#0F47AD] hover:text-[#08265E] inline-flex items-center gap-1"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Ir a Rúbrica</span>
                </Link>
              </div>

              {judges.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 font-medium">
                  No hay jurados registrados
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <caption className="sr-only">Avance de evaluaciones completadas, parciales y pendientes por jurado</caption>
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                        <th scope="col" className="py-3 px-5 font-bold">Jurado</th>
                        <th scope="col" className="py-3 px-4 font-bold text-center">Completadas</th>
                        <th scope="col" className="py-3 px-4 font-bold text-center">Parciales</th>
                        <th scope="col" className="py-3 px-4 font-bold text-center">Pendientes</th>
                        <th scope="col" className="py-3 px-5 font-bold min-w-[160px]">Progreso</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {judges.map((judge) => {
                        const pct =
                          submissionsTotal > 0
                            ? Math.round((judge.completed / submissionsTotal) * 100)
                            : 0;
                        return (
                          <tr key={judge.judge_id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3.5 px-5 font-semibold text-slate-900">
                              {judge.full_name}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                              {judge.completed}/{submissionsTotal}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                                  judge.partial > 0
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                    : 'text-slate-400'
                                }`}
                              >
                                {judge.partial}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-600">
                              {judge.pending}
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-2.5">
                                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#0F47AD] rounded-full transition-all duration-300"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-xs font-mono font-bold text-slate-600 w-9 text-right">
                                  {pct}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Estado por Entrega */}
            <div className="relative rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
              <div className="h-1 bg-[#ff9900]" />
              <div className="p-5 sm:p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">Estado por Entrega</h2>
                <p className="text-xs text-slate-500">
                  Resumen de jurados con evaluación completa por proyecto enviado. Solo las evaluaciones completas ingresan al podio.
                </p>
              </div>

              {submissionsTotal === 0 || submissions.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 font-medium">
                  Aún no hay entregas para calificar
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <caption className="sr-only">Estado de calificación por entrega enviada y jurados completos o parciales</caption>
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                        <th scope="col" className="py-3 px-5 font-bold">Equipo</th>
                        <th scope="col" className="py-3 px-4 font-bold">Proyecto</th>
                        <th scope="col" className="py-3 px-4 font-bold">Origen</th>
                        <th scope="col" className="py-3 px-4 font-bold text-center">Jurados Completos</th>
                        <th scope="col" className="py-3 px-5 font-bold text-center">Jurados Parciales</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {submissions.map((sub) => (
                        <tr key={sub.submission_id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-5 font-semibold text-[#08265E]">
                            {sub.team_name}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-800">
                            {sub.project_name}
                          </td>
                          <td className="py-3.5 px-4">
                            {sub.auto_submitted ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                <Clock className="w-3 h-3" />
                                Autoentregada
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3" />
                                Manual
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900">
                            {sub.judges_complete}
                          </td>
                          <td className="py-3.5 px-5 text-center font-mono text-slate-600">
                            {sub.judges_partial}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
