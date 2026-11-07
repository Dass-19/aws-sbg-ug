import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Trophy,
  Star,
  CheckCircle2,
  ExternalLink,
  Github,
  Video,
  FileImage,
  Cloud,
  Users,
  ShieldAlert,
  ArrowRight,
  Sliders,
  MessageSquare,
  Sparkles,
  X,
  FileCode,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import { useInView } from '@/hooks/useInView';

export default function HackathonEvaluationPage() {
  const { userProfile, token, isAuthenticated, devLogin } = useAuth();

  const [criteria, setCriteria] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [podium, setPodium] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('submissions'); // 'submissions' | 'podium'

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  // Evaluation modal
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [scores, setScores] = useState({}); // { [criterion_id]: score_number }
  const [feedback, setFeedback] = useState('');
  const [evalSaving, setEvalSaving] = useState(false);
  const [evalSuccess, setEvalSuccess] = useState('');
  const [evalError, setEvalError] = useState('');

  const isJudgeOrOrganizer =
    userProfile?.role === 'judge' ||
    userProfile?.role === 'organizer' ||
    userProfile?.role === 'admin';

  useEffect(() => {
    async function loadData() {
      if (!token || !isJudgeOrOrganizer) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [critData, subsData, podData, statsData] = await Promise.allSettled([
          hackathonApi.getCriteria(),
          hackathonApi.listSubmissions(token),
          hackathonApi.getPodium(token),
          hackathonApi.getStats(token),
        ]);
        if (critData.status === 'fulfilled') setCriteria(critData.value);
        if (subsData.status === 'fulfilled') setSubmissions(subsData.value);
        if (podData.status === 'fulfilled') setPodium(podData.value);
        if (statsData.status === 'fulfilled') setStats(statsData.value);
      } catch (err) {
        console.warn('Evaluation data load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [token, isJudgeOrOrganizer]);

  const openEvaluationModal = (sub) => {
    setSelectedSubmission(sub);
    setEvalSuccess('');
    setEvalError('');
    setFeedback('');
    const initialScores = {};
    criteria.forEach((c) => {
      initialScores[c.id] = 8.0;
    });
    setScores(initialScores);
  };

  const calculateWeightedTotal = () => {
    let total = 0;
    criteria.forEach((c) => {
      const s = scores[c.id] || 0;
      total += s * c.weight;
    });
    return total.toFixed(2);
  };

  const handleScoreChange = (criterionId, val) => {
    setScores((prev) => ({
      ...prev,
      [criterionId]: parseFloat(val),
    }));
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    setEvalSaving(true);
    setEvalError('');
    setEvalSuccess('');

    try {
      await Promise.all(
        criteria.map((c) =>
          hackathonApi.submitScore(
            {
              submission_id: selectedSubmission.id,
              criterion_id: c.id,
              score: scores[c.id] || 5.0,
              feedback: feedback.trim() || undefined,
            },
            token
          )
        )
      );

      setEvalSuccess('¡Calificación guardada exitosamente!');
      const [updatedPodium, updatedStats] = await Promise.allSettled([
        hackathonApi.getPodium(token),
        hackathonApi.getStats(token),
      ]);
      if (updatedPodium.status === 'fulfilled') setPodium(updatedPodium.value);
      if (updatedStats.status === 'fulfilled') setStats(updatedStats.value);

      setTimeout(() => {
        setSelectedSubmission(null);
      }, 1200);
    } catch (err) {
      setEvalError(err.message || 'Error al guardar la calificación');
    } finally {
      setEvalSaving(false);
    }
  };

  // Cálculo de métricas operativas
  const totalTeams = stats?.total_teams ?? Math.max(submissions.length, 1);
  const submittedProjects = stats?.submitted_projects ?? submissions.length;
  const evaluatedProjects = stats?.evaluated_projects ?? podium.length;
  const pendingProjects = stats?.pending_projects ?? Math.max(0, submittedProjects - evaluatedProjects);

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div
          ref={headerRef}
          className={`transition-all duration-700 ease-out ${
            headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pb-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-slate-500">
                <span className="text-[#0F47AD] font-semibold">python</span>
                <span>def evaluate_geospatial_model(submission: Project) -&gt; Score:</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Evaluación &amp; Rúbrica de Jurados
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Panel oficial para la calificación técnica y ponderada del reto de [contenido retirado] [contenido retirado]: evalúa precisión analítica, solidez en arquitectura Multi-Cloud (AWS, Azure o GCP) y pitch ante el jurado.
              </p>
            </div>

            {isJudgeOrOrganizer && (
              <div className="flex flex-wrap items-center gap-3 shrink-0 md:pt-4">
                <Link
                  to={ROUTES.HACKATHON.STAGE}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#0F47AD]/25 hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-[#ff9900]" />
                  <span>Abrir Modo Stage Podio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Métricas operativas de evaluación */}
          {isJudgeOrOrganizer && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 pb-5 border-b border-slate-100">
              {/* 1. Equipos totales */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-mono font-bold uppercase">Equipos Totales</span>
                  <Users className="w-4 h-4 text-[#0F47AD]" />
                </div>
                <span className="text-2xl font-mono font-black text-slate-900 block">{totalTeams}</span>
                <span className="text-[10px] text-slate-500 font-medium">Registrados en la plataforma</span>
              </div>

              {/* 2. Proyectos entregados */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-mono font-bold uppercase">Proyectos Entregados</span>
                  <FileCode className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-2xl font-mono font-black text-slate-900 block">{submittedProjects}</span>
                <span className="text-[10px] text-emerald-700 font-medium">Con entrega oficial enviada</span>
              </div>

              {/* 3. Proyectos evaluados */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-mono font-bold uppercase">Proyectos Evaluados</span>
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-2xl font-mono font-black text-blue-600 block">{evaluatedProjects}</span>
                <span className="text-[10px] text-slate-500 font-medium">Con puntaje consolidado</span>
              </div>

              {/* 4. Proyectos por evaluar */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-mono font-bold uppercase">Proyectos por Evaluar</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <span className={`text-2xl font-mono font-black block ${pendingProjects > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                  {pendingProjects}
                </span>
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1.5">
                  {pendingProjects === 0 ? (
                    <>
                      <span>Mesa al día</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    </>
                  ) : (
                    'Pendientes de rúbrica'
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* UNAUTHORIZED ROLE CARD */}
        {!isJudgeOrOrganizer && (
          <div className="max-w-2xl mx-auto my-8 p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#9333ea]" />
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Acceso Exclusivo para Jurados &amp; Staff</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Este módulo está restringido a jueces evaluadores y organizadores acreditados del AWS Student Builder Group.
            </p>

            {/* Selector de rol: solo en desarrollo local (npm run dev) */}
            {import.meta.env.DEV && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-mono text-slate-400 uppercase">
                Simulador Rápido (Entorno de Desarrollo)
              </p>
              <button
                type="button"
                onClick={() => devLogin('judge')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98]"
              >
                <Award className="w-4 h-4" />
                Simular Sesión como Jurado Calificador
              </button>
            </div>
            )}
          </div>
        )}

        {/* AUTHORIZED VIEW */}
        {isJudgeOrOrganizer && (
          <div
            ref={contentRef}
            className={`space-y-6 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Selector de vistas */}
            <div role="tablist" aria-label="Secciones de evaluación" className="flex justify-center items-center gap-3 pt-3 pb-1">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'submissions'}
                onClick={() => setActiveTab('submissions')}
                className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'submissions'
                    ? 'bg-[#0F47AD] text-white shadow-md shadow-[#0F47AD]/25 border border-[#0F47AD]'
                    : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <Sliders className={`w-4 h-4 ${activeTab === 'submissions' ? 'text-white' : 'text-[#0F47AD]'}`} />
                <span>Entregas de Proyectos</span>
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                    activeTab === 'submissions'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600 border border-slate-200/70'
                  }`}
                >
                  {submissions.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'podium'}
                onClick={() => setActiveTab('podium')}
                className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'podium'
                    ? 'bg-[#0F47AD] text-white shadow-md shadow-[#0F47AD]/25 border border-[#0F47AD]'
                    : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <Trophy className={`w-4 h-4 ${activeTab === 'podium' ? 'text-white' : 'text-[#0F47AD]'}`} />
                <span>Podio &amp; Ranking en Vivo</span>
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                    activeTab === 'podium'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600 border border-slate-200/70'
                  }`}
                >
                  {podium.length}
                </span>
              </button>
            </div>

            {/* Loading */}
            {loading && (
              <div className="text-center py-16">
                <div className="w-10 h-10 border-4 border-[#0F47AD] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-mono">Cargando proyectos para evaluar...</p>
              </div>
            )}

            {/* SUBMISSIONS TAB */}
            {!loading && activeTab === 'submissions' && (
              <div className="space-y-6">
                {submissions.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm shadow-sm">
                    No hay entregas oficiales enviadas aún.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {submissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="relative bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between overflow-hidden"
                      >
                        <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <span className="text-xs font-mono font-bold text-[#0F47AD] uppercase tracking-wider block">
                              {sub.team?.name || 'Equipo'}
                            </span>
                            <h3 className="text-lg font-bold text-slate-900 leading-snug">
                              {sub.project_name}
                            </h3>
                          </div>

                          <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                            {sub.summary}
                          </p>

                          {/* Cloud Services */}
                          {sub.cloud_services && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {sub.cloud_services.split(',').slice(0, 3).map((srv, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-blue-50 text-[#0F47AD] border border-blue-100 font-medium"
                                >
                                  <Cloud className="w-2.5 h-2.5" />
                                  {srv.trim()}
                                </span>
                              ))}
                              {sub.cloud_services.split(',').length > 3 && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-500 font-medium">
                                  +{sub.cloud_services.split(',').length - 3}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Deliverable Links */}
                          <div className="flex items-center gap-3 pt-3 border-t border-slate-100 text-xs">
                            {sub.repo_url && (
                              <a
                                href={sub.repo_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#0F47AD] font-semibold transition-colors"
                              >
                                <Github className="w-3.5 h-3.5" />
                                <span>Repo</span>
                              </a>
                            )}
                            {sub.architecture_url && (
                              <a
                                href={sub.architecture_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-[#0F47AD] hover:underline font-semibold transition-colors"
                              >
                                <FileImage className="w-3.5 h-3.5" />
                                <span>Arquitectura</span>
                              </a>
                            )}
                            {sub.demo_url && (
                              <a
                                href={sub.demo_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-red-600 hover:underline font-semibold transition-colors"
                              >
                                <Video className="w-3.5 h-3.5" />
                                <span>Demo</span>
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => openEvaluationModal(sub)}
                            className="w-full py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>Calificar con Rúbrica</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PODIUM TAB */}
            {!loading && activeTab === 'podium' && (
              <div className="space-y-4 max-w-4xl mx-auto">
                {podium.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm shadow-sm">
                    Aún no se han consolidado calificaciones para generar el podio.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {podium.map((rankItem) => {
                      const isTop3 = rankItem.rank <= 3;
                      const badgeColors =
                        rankItem.rank === 1
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : rankItem.rank === 2
                          ? 'bg-slate-200 text-slate-800 border-slate-300'
                          : rankItem.rank === 3
                          ? 'bg-amber-700/20 text-amber-900 border-amber-700/30'
                          : 'bg-slate-100 text-slate-600 border-slate-200';

                      return (
                        <div
                          key={rankItem.team_id}
                          className={`p-5 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                            isTop3
                              ? 'bg-gradient-to-r from-white via-white to-amber-50/40 border-amber-200 shadow-sm'
                              : 'bg-white border-slate-200 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <span
                              className={`w-11 h-11 rounded-2xl font-mono font-black text-base flex items-center justify-center border shrink-0 ${badgeColors}`}
                            >
                              #{rankItem.rank}
                            </span>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="text-base font-bold text-slate-900 truncate">
                                  {rankItem.project_name}
                                </h4>
                                {rankItem.rank === 1 && (
                                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                                )}
                                {rankItem.rank === 2 && (
                                  <Award className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                                {rankItem.rank === 3 && (
                                  <Star className="w-4 h-4 text-amber-700 shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-slate-500">
                                Equipo: <strong className="text-slate-700 font-semibold">{rankItem.team_name}</strong>
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="block text-xl font-mono font-black text-[#08265E]">
                              {rankItem.final_score.toFixed(2)}
                              <span className="text-xs font-normal text-slate-400"> / 10</span>
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {rankItem.scores_count} {rankItem.scores_count === 1 ? 'evaluación' : 'evaluaciones'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* EVALUATION MODAL (COMPACT 2-COLUMN, NEVER OVERFLOWS SCREEN) */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-5 overflow-hidden">
          <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Top gradient line */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0F47AD] via-[#0284c7] to-[#ff9900]" />

            {/* Pinned Modal Header */}
            <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-[#0F47AD] uppercase tracking-wider">
                    {selectedSubmission.team?.name || 'Equipo'}
                  </span>
                  {selectedSubmission.cloud_services && (
                    <span className="hidden sm:inline-flex text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      Multi-Cloud
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight truncate">
                  {selectedSubmission.project_name}
                </h3>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50/80 border border-blue-200 font-mono text-xs">
                  <span className="text-slate-500 font-medium">Total:</span>
                  <span className="font-black text-[#0F47AD] text-sm">{calculateWeightedTotal()}</span>
                  <span className="text-slate-400">/ 10.0</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedSubmission(null)}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                  title="Cerrar modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Modal Content */}
            <form onSubmit={handleSaveEvaluation} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {/* Deliverables & Quick Summary Strip */}
              <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="text-slate-600 line-clamp-1 max-w-xl">
                  <strong className="text-slate-900 font-semibold">Resumen: </strong>
                  {selectedSubmission.summary}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {selectedSubmission.repo_url && (
                    <a
                      href={selectedSubmission.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-[#0F47AD] hover:border-blue-200 font-semibold transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Repo</span>
                    </a>
                  )}
                  {selectedSubmission.architecture_url && (
                    <a
                      href={selectedSubmission.architecture_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#0F47AD] hover:border-blue-200 font-semibold transition-colors"
                    >
                      <FileImage className="w-3.5 h-3.5" />
                      <span>Arquitectura</span>
                    </a>
                  )}
                  {selectedSubmission.demo_url && (
                    <a
                      href={selectedSubmission.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-red-600 hover:border-red-200 font-semibold transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Demo</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Alerts */}
              {evalError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-800 text-xs border border-red-200 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{evalError}</span>
                </div>
              )}
              {evalSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{evalSuccess}</span>
                </div>
              )}

              {/* Criteria Section (2-COLUMN GRID) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-[#0F47AD]" />
                    <span>Rúbrica de Criterios Ponderados (1 a 10)</span>
                  </h4>
                  <span className="sm:hidden text-xs font-mono font-bold text-[#0F47AD] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    Total: {calculateWeightedTotal()} / 10.0
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {criteria.map((c) => {
                    const currentScore = scores[c.id] || 7.0;
                    return (
                      <div
                        key={c.id}
                        className="p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-blue-200 transition-all flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 text-xs tracking-tight">
                              {c.name}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[10px] font-mono text-slate-400">
                                Peso: {Math.round(c.weight * 100)}%
                              </span>
                              <span className="px-2 py-0.5 rounded-md font-mono font-bold text-xs bg-[#0F47AD] text-white">
                                {currentScore.toFixed(1)}
                              </span>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug line-clamp-1 mt-0.5">
                            {c.description}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <input
                            type="range"
                            min="1"
                            max="10"
                            step="0.5"
                            value={currentScore}
                            onChange={(e) => handleScoreChange(c.id, e.target.value)}
                            className="w-full accent-[#0F47AD] cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                          />
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                            <span>1.0</span>
                            <span className="text-[#0F47AD] font-bold">{currentScore.toFixed(1)}</span>
                            <span>10.0</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Feedback text */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                  <span>Comentarios Constructivos para el Equipo</span>
                  <span className="text-[11px] font-normal text-slate-400 font-sans">(Opcional)</span>
                </label>
                <textarea
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Retroalimentación técnica sobre el modelo de predicción, fuentes de datos y escalabilidad..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F47AD] transition-all resize-none"
                />
              </div>

              {/* Pinned Modal Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Total Ponderado: <strong className="text-slate-900 font-bold">{calculateWeightedTotal()} / 10.0</strong></span>
                </div>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => setSelectedSubmission(null)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={evalSaving}
                    className="px-5 py-2 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center gap-2 active:scale-[0.98] disabled:opacity-50"
                  >
                    {evalSaving ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Guardar Calificación</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
