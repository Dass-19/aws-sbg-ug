import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Cpu,
  Users,
  ShieldAlert,
  ArrowRight,
  Sliders,
  MessageSquare,
  Sparkles,
  X,
  FileCode,
  Clock,
  ClipboardCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ROUTES, COLORS } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import { useInView } from '@/hooks/useInView';
import { parseStackSelection } from '@/data';
import { AWS_ICONS } from '@/data/awsIconsData';

const LAMBDA_ICON = AWS_ICONS.find((i) => i.id === 'lambda');
const DYNAMO_ICON = AWS_ICONS.find((i) => i.id === 'dynamodb');
const S3_ICON = AWS_ICONS.find((i) => i.id === 's3');

export default function HackathonEvaluationPage() {
  const { userProfile, token, isAuthenticated, devLogin } = useAuth();
  const { showToast } = useToast();

  const [criteria, setCriteria] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [podium, setPodium] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState({
    criteria: '',
    submissions: '',
    podium: '',
  });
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

  const closeTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const isJudgeOrOrganizer =
    userProfile?.role === 'judge' ||
    userProfile?.role === 'organizer' ||
    userProfile?.role === 'admin';
  const isOrganizer =
    userProfile?.role === 'organizer' || userProfile?.role === 'admin';

  const loadData = useCallback(async () => {
    if (!token || !isJudgeOrOrganizer) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [critData, subsData, podData, statsData] = await Promise.allSettled([
        hackathonApi.getCriteria(token),
        hackathonApi.listSubmissions(token),
        hackathonApi.getPodium(token),
        hackathonApi.getStats(token),
      ]);
      if (!isMountedRef.current) return;

      if (critData.status === 'fulfilled') setCriteria(critData.value);
      if (subsData.status === 'fulfilled') setSubmissions(subsData.value);
      if (podData.status === 'fulfilled') setPodium(podData.value);
      if (statsData.status === 'fulfilled') setStats(statsData.value);

      setLoadErrors({
        criteria:
          critData.status === 'rejected'
            ? critData.reason?.message || 'No se pudo cargar la rúbrica de evaluación.'
            : '',
        submissions:
          subsData.status === 'rejected'
            ? subsData.reason?.message || 'No se pudieron cargar las entregas oficiales.'
            : '',
        podium:
          podData.status === 'rejected'
            ? podData.reason?.message || 'No se pudo cargar el podio.'
            : '',
      });
    } catch (err) {
      console.warn('Evaluation data load error:', err);
      if (isMountedRef.current) {
        setLoadErrors({
          criteria: 'Error al cargar datos de evaluación.',
          submissions: err?.message || 'Error al cargar entregas.',
          podium: err?.message || 'Error al cargar el podio.',
        });
      }
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  }, [token, isJudgeOrOrganizer]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const closeEvaluationModal = useCallback(() => {
    clearCloseTimer();
    setSelectedSubmission(null);
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!selectedSubmission) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeEvaluationModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSubmission, closeEvaluationModal]);

  const openEvaluationModal = (sub) => {
    clearCloseTimer();
    setSelectedSubmission(sub);
    setEvalSuccess('');
    setEvalError('');
    setFeedback('');
    setScores({});
  };

  const scoredCount = criteria.filter(
    (c) => Number.isInteger(scores[c.id]) && scores[c.id] >= 1 && scores[c.id] <= 10
  ).length;
  const allCriteriaScored = criteria.length > 0 && scoredCount === criteria.length;

  const calculateWeightedTotal = () => {
    const totalWeight = criteria.reduce((sum, c) => sum + Number(c.weight || 0), 0);
    if (totalWeight <= 0) return '0.00';
    let weightedSum = 0;
    criteria.forEach((c) => {
      const s = scores[c.id] ?? 0;
      weightedSum += s * Number(c.weight || 0);
    });
    return (weightedSum / totalWeight).toFixed(2);
  };

  const handleScoreChange = (criterionId, val) => {
    const parsed = parseInt(val, 10);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 10) return;
    setScores((prev) => ({
      ...prev,
      [criterionId]: parsed,
    }));
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!selectedSubmission || !allCriteriaScored) return;

    const savedSubmissionId = selectedSubmission.id;
    clearCloseTimer();
    setEvalSaving(true);
    setEvalError('');
    setEvalSuccess('');

    try {
      await hackathonApi.submitScoresBatch(
        savedSubmissionId,
        {
          scores: criteria.map((c) => ({
            criterion_id: c.id,
            score: scores[c.id],
            feedback: feedback.trim() || null,
          })),
        },
        token
      );

      if (!isMountedRef.current) return;
      showToast({
        type: 'success',
        title: 'Calificación guardada',
        message: `Rúbrica registrada para "${selectedSubmission.project_name}".`,
      });
      const [updatedPodium, updatedStats] = await Promise.allSettled([
        hackathonApi.getPodium(token),
        hackathonApi.getStats(token),
      ]);
      if (!isMountedRef.current) return;
      if (updatedPodium.status === 'fulfilled') setPodium(updatedPodium.value);
      if (updatedStats.status === 'fulfilled') setStats(updatedStats.value);

      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        if (!isMountedRef.current) return;
        setSelectedSubmission((curr) =>
          curr?.id === savedSubmissionId ? null : curr
        );
      }, 450);
    } catch (err) {
      if (isMountedRef.current) {
        const msg = err.message || 'Error al guardar la calificación';
        setEvalError(msg);
        showToast({ type: 'error', title: 'Error al calificar', message: msg });
      }
    } finally {
      if (isMountedRef.current) {
        setEvalSaving(false);
      }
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
                <span className="text-sbg-blue font-semibold">python</span>
                <span>def evaluate_rubric(project: Submission) -&gt; Score:</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Evaluación &amp; Rúbrica de Jurados
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Panel oficial para la calificación técnica y ponderada del Hackathon de Data Science &amp; IA en AWS: evalúa innovación, arquitectura cloud, impacto y pitch ante el jurado.
              </p>
            </div>

            {isOrganizer && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0 md:pt-4">
                <Link
                  to={ROUTES.HACKATHON.JUDGES}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 text-xs sm:text-sm font-bold shadow-2xs transition-all active:scale-[0.98]"
                >
                  <ClipboardCheck className="w-4 h-4 text-sbg-blue" />
                  <span>Estado de Jurados</span>
                </Link>
                <Link
                  to={ROUTES.HACKATHON.STAGE}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs sm:text-sm font-bold shadow-md shadow-sbg-blue/25 hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-aws-orange" />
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
                  <Users className="w-4 h-4 text-sbg-blue" />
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
                    ? 'bg-sbg-blue text-white shadow-md shadow-sbg-blue/25 border border-sbg-blue'
                    : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <Sliders className={`w-4 h-4 ${activeTab === 'submissions' ? 'text-white' : 'text-sbg-blue'}`} />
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
                    ? 'bg-sbg-blue text-white shadow-md shadow-sbg-blue/25 border border-sbg-blue'
                    : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <Trophy className={`w-4 h-4 ${activeTab === 'podium' ? 'text-white' : 'text-sbg-blue'}`} />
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
                <div className="w-10 h-10 border-4 border-sbg-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-mono">Cargando proyectos para evaluar...</p>
              </div>
            )}

            {/* SUBMISSIONS TAB */}
            {!loading && activeTab === 'submissions' && (
              <div className="space-y-6">
                {loadErrors.criteria && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-aws-orange shrink-0" />
                      <span>{loadErrors.criteria}</span>
                    </div>
                    <button
                      type="button"
                      onClick={loadData}
                      className="px-3 py-1 rounded-lg bg-white border border-amber-200 font-bold text-amber-900 hover:bg-amber-100 shrink-0 cursor-pointer"
                    >
                      Reintentar
                    </button>
                  </div>
                )}

                {loadErrors.submissions ? (
                  <div className="p-10 text-center rounded-2xl bg-red-50 border border-red-200 text-red-900 text-sm space-y-3 shadow-sm">
                    <p className="font-semibold">{loadErrors.submissions}</p>
                    <button
                      type="button"
                      onClick={loadData}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Reintentar
                    </button>
                  </div>
                ) : submissions.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm shadow-sm">
                    No hay entregas oficiales enviadas aún.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {submissions.map((sub) => {
                      const { awsServices, technologies } = parseStackSelection(sub.cloud_services);
                      return (
                      <div
                        key={sub.id}
                        className="relative bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between overflow-hidden"
                      >
                        <div className="absolute inset-x-0 top-0 h-1 bg-sbg-blue" />
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-mono font-bold text-sbg-blue uppercase tracking-wider truncate">
                                {sub.team?.name || 'Equipo'}
                              </span>
                              {sub.auto_submitted && (
                                <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                  <Clock className="w-2.5 h-2.5" />
                                  Autoentregada
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 leading-snug">
                              {sub.project_name}
                            </h3>
                          </div>

                          <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                            {sub.summary}
                          </p>

                          {/* AWS Services & Technologies */}
                          {(awsServices.length > 0 || technologies.length > 0) && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {awsServices.slice(0, 3).map((srv, sIdx) => (
                                <span
                                  key={`aws-${sIdx}`}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-amber-50 text-amber-900 border border-amber-200 font-medium"
                                >
                                  <Cloud className="w-2.5 h-2.5 text-aws-orange" />
                                  {srv}
                                </span>
                              ))}
                              {technologies.slice(0, 2).map((tech, tIdx) => (
                                <span
                                  key={`tech-${tIdx}`}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-blue-50 text-sbg-blue border border-blue-100 font-medium"
                                >
                                  <Cpu className="w-2.5 h-2.5" />
                                  {tech}
                                </span>
                              ))}
                              {awsServices.length + technologies.length > 5 && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-500 font-medium">
                                  +{awsServices.length + technologies.length - 5}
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
                                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-sbg-blue font-semibold transition-colors"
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
                                className="inline-flex items-center gap-1.5 text-sbg-blue hover:underline font-semibold transition-colors"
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
                            className="w-full py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>Calificar con Rúbrica</span>
                          </button>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* PODIUM TAB */}
            {!loading && activeTab === 'podium' && (
              <div className="space-y-4 max-w-4xl mx-auto">
                {loadErrors.podium ? (
                  <div className="p-10 text-center rounded-2xl bg-red-50 border border-red-200 text-red-900 text-sm space-y-3 shadow-sm">
                    <p className="font-semibold">{loadErrors.podium}</p>
                    <button
                      type="button"
                      onClick={loadData}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Reintentar
                    </button>
                  </div>
                ) : podium.length === 0 ? (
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
                              <div className="flex flex-wrap items-center gap-2">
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
                                {rankItem.tied_with_previous && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-blue-50 text-sbg-blue border border-blue-200">
                                    Empate
                                  </span>
                                )}
                                {rankItem.auto_submitted && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                    <Clock className="w-2.5 h-2.5" />
                                    Autoentregada
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">
                                Equipo: <strong className="text-slate-700 font-semibold">{rankItem.team_name}</strong>
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="block text-xl font-mono font-black text-sbg-blueDarker">
                              {rankItem.final_score.toFixed(2)}
                              <span className="text-xs font-normal text-slate-400"> / 10</span>
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              {rankItem.judges_complete}{' '}
                              {rankItem.judges_complete === 1 ? 'jurado completo' : 'jurados completos'}
                              {rankItem.judges_partial > 0 ? ` · ${rankItem.judges_partial} parcial` : ''}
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

      {/* EVALUATION MODAL (COMPACT 2-COLUMN, PORTAL GRID + FLOATING AWS ICONS) */}
      {selectedSubmission && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="eval-modal-title"
          onClick={closeEvaluationModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-5 overflow-hidden cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200/90 overflow-hidden animate-in fade-in zoom-in-95 duration-150 cursor-default"
            style={{
              borderTopWidth: '4px',
              borderTopStyle: 'solid',
              borderTopColor: COLORS.ugBlue,
            }}
          >
            {/* Fondo cuadriculado + puntos del portal */}
            <div className="absolute inset-0 bg-grid-pattern opacity-55 pointer-events-none" />
            <div className="absolute inset-0 bg-pixel-dots opacity-20 pointer-events-none" />

            {/* Iconos flotantes AWS */}
            {LAMBDA_ICON && (
              <div className="absolute top-16 right-8 opacity-15 pointer-events-none text-aws-orange animate-float-left">
                <svg className="w-10 h-10" viewBox={LAMBDA_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={LAMBDA_ICON.path} />
                </svg>
              </div>
            )}
            {DYNAMO_ICON && (
              <div className="absolute bottom-20 left-6 opacity-14 pointer-events-none text-sbg-sky animate-float-right">
                <svg className="w-9 h-9" viewBox={DYNAMO_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={DYNAMO_ICON.path} />
                </svg>
              </div>
            )}
            {S3_ICON && (
              <div className="absolute bottom-14 right-10 opacity-12 pointer-events-none text-[#16a34a] animate-float-left">
                <svg className="w-8 h-8" viewBox={S3_ICON.viewBox} fill="currentColor" aria-hidden="true">
                  <path d={S3_ICON.path} />
                </svg>
              </div>
            )}

            {/* Pinned Modal Header */}
            <div className="relative z-10 px-5 py-4 sm:px-6 border-b border-slate-200/80 flex items-center justify-between gap-4 bg-white/85 backdrop-blur-xs shrink-0">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-sbg-blue uppercase tracking-wider">
                    <Users className="w-3.5 h-3.5" />
                    {selectedSubmission.team?.name || 'Equipo'}
                  </span>
                  {selectedSubmission.team?.members?.length > 0 && (
                    <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                      {selectedSubmission.team.members.length}{' '}
                      {selectedSubmission.team.members.length === 1 ? 'integrante' : 'integrantes'}
                    </span>
                  )}
                  {selectedSubmission.auto_submitted && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                      <Clock className="w-2.5 h-2.5" />
                      Autoentregada
                    </span>
                  )}
                </div>
                <h3 id="eval-modal-title" className="text-lg sm:text-xl font-black text-slate-900 tracking-tight truncate mt-0.5">
                  {selectedSubmission.project_name}
                </h3>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50/90 border border-blue-200 font-mono text-xs shadow-2xs">
                  <span className="text-slate-500 font-medium">Total:</span>
                  <span className="font-black text-sbg-blue text-sm">{calculateWeightedTotal()}</span>
                  <span className="text-slate-400">/ 10.0</span>
                </div>

                <button
                  type="button"
                  onClick={closeEvaluationModal}
                  aria-label="Cerrar modal de evaluación"
                  className="w-8 h-8 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                  title="Cerrar modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Modal Content */}
            <form onSubmit={handleSaveEvaluation} className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {/* Deliverables, Team & Stack Details Card */}
              <div className="p-4 rounded-2xl bg-white/90 backdrop-blur-xs border border-slate-200/90 shadow-2xs space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="text-slate-600 leading-relaxed break-words min-w-0 flex-1">
                    <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      Resumen del proyecto
                    </span>
                    <p className="text-slate-700">{selectedSubmission.summary || 'Sin resumen registrado.'}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {selectedSubmission.repo_url && (
                      <a
                        href={selectedSubmission.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-slate-700 hover:text-sbg-blue font-semibold transition-colors"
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50/70 hover:bg-blue-50 border border-blue-200 text-sbg-blue font-semibold transition-colors"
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50/70 hover:bg-red-50 border border-red-200 text-red-600 font-semibold transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Demo</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Integrantes del equipo (si vienen en la entrega) */}
                {selectedSubmission.team?.members?.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mr-1">
                      Integrantes:
                    </span>
                    {selectedSubmission.team.members.map((m, idx) => (
                      <span
                        key={m.id || idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 text-[11px] font-medium"
                      >
                        <span>{m.user?.full_name || 'Participante'}</span>
                        {m.user?.github_login && (
                          <span className="font-mono text-[10px] text-sbg-blue">@{m.user.github_login}</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                {/* Servicios AWS y Tecnologías separadas y etiquetadas */}
                {selectedSubmission.cloud_services && (() => {
                  const { awsServices, technologies } = parseStackSelection(selectedSubmission.cloud_services);
                  return (awsServices.length > 0 || technologies.length > 0) ? (
                    <div className="pt-2.5 border-t border-slate-200/70 space-y-2">
                      {awsServices.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mr-1">
                            Servicios AWS:
                          </span>
                          {awsServices.map((srv, idx) => (
                            <span
                              key={`m-aws-${idx}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-mono bg-amber-50 text-amber-900 border border-amber-200 font-medium"
                            >
                              <Cloud className="w-2.5 h-2.5 text-aws-orange" />
                              {srv}
                            </span>
                          ))}
                        </div>
                      )}
                      {technologies.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mr-1">
                            Tecnologías:
                          </span>
                          {technologies.map((tech, idx) => (
                            <span
                              key={`m-tech-${idx}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-mono bg-blue-50 text-sbg-blue border border-blue-200/80 font-medium"
                            >
                              <Cpu className="w-2.5 h-2.5" />
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null;
                })()}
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
                    <Sliders className="w-3.5 h-3.5 text-sbg-blue" />
                    <span>Rúbrica de Criterios Ponderados (1 a 10)</span>
                  </h4>
                  <span className="sm:hidden text-xs font-mono font-bold text-sbg-blue bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    Total: {calculateWeightedTotal()} / 10.0
                  </span>
                </div>

                {criteria.length === 0 && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
                    <span>{loadErrors.criteria || 'No hay criterios de rúbrica cargados para evaluar.'}</span>
                    <button
                      type="button"
                      onClick={loadData}
                      className="px-3 py-1 rounded-lg bg-white border border-amber-200 font-bold text-amber-900 hover:bg-amber-100 shrink-0 cursor-pointer"
                    >
                      Reintentar
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {criteria.map((c) => {
                    const currentScore = scores[c.id];
                    const isScored = Number.isInteger(currentScore);
                    return (
                      <div
                        key={c.id}
                        className={`p-3 sm:p-3.5 rounded-xl bg-white border shadow-2xs transition-all flex flex-col justify-between gap-2.5 ${
                          isScored ? 'border-blue-200' : 'border-slate-200/90'
                        }`}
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
                              <span
                                className={`px-2 py-0.5 rounded-md font-mono font-bold text-xs ${
                                  isScored
                                    ? 'bg-sbg-blue text-white'
                                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                                }`}
                              >
                                {isScored ? `${currentScore} / 10` : 'Pendiente'}
                              </span>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug line-clamp-1 mt-0.5">
                            {c.description}
                          </p>
                        </div>

                        <div className="grid grid-cols-10 gap-1" role="group" aria-label={`Puntaje para ${c.name}`}>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                            const selected = currentScore === num;
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() => handleScoreChange(c.id, num)}
                                aria-pressed={selected}
                                className={`h-7 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer border ${
                                  selected
                                    ? 'bg-sbg-blue border-sbg-blue text-white shadow-2xs scale-[1.03]'
                                    : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-700 hover:border-blue-300'
                                }`}
                              >
                                {num}
                              </button>
                            );
                          })}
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
                  placeholder="Retroalimentación técnica sobre el modelo, arquitectura AWS y escalabilidad..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-sbg-blue transition-all resize-none"
                />
              </div>

              {/* Pinned Modal Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-500">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      allCriteriaScored ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {allCriteriaScored ? (
                    <span>
                      Total Ponderado: <strong className="text-slate-900 font-bold">{calculateWeightedTotal()} / 10.0</strong>
                    </span>
                  ) : (
                    <span>
                      Progreso: <strong className="text-slate-900 font-bold">{scoredCount}/{criteria.length}</strong> criterios puntuados
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={closeEvaluationModal}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={evalSaving || !allCriteriaScored}
                    title={!allCriteriaScored ? 'Califica todos los criterios (1-10) para guardar' : undefined}
                    className="px-5 py-2 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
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
