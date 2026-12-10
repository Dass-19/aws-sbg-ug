import React, { useState, useEffect, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Save,
  Send,
  Github,
  Video,
  Cloud,
  Cpu,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
  ExternalLink,
  Users,
  Info,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ROUTES } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks/useInView';
import {
  AWS_SERVICES,
  HACKATHON_CHALLENGE_RELEASE_AT,
  PROJECT_TECHNOLOGIES,
  formatEventDateTime,
  isHackathonRouteUnlocked,
  parseStackSelection,
  serializeStackSelection,
} from '@/data';

const isValidUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidGithubRepo = (url) => {
  if (!isValidUrl(url)) return false;
  try {
    const parsed = new URL(url.trim());
    const isGithub = parsed.hostname === 'github.com' || parsed.hostname === 'www.github.com';
    const parts = parsed.pathname.split('/').filter(Boolean);
    return isGithub && parts.length >= 2;
  } catch {
    return false;
  }
};

const getVideoWarning = (url) => {
  if (!url || !url.trim()) return null;
  if (!isValidUrl(url)) return 'URL no válida. Debe comenzar con https://';
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes('github.com')) {
      return 'Nota: Ingresaste un repo de GitHub. Se recomienda enlazar tu video en YouTube, Loom o Drive.';
    }
  } catch {
    // ignore invalid URL handled above
  }
  return null;
};

export default function HackathonSubmissionPage() {
  const { userProfile, token, isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const isOrganizer =
    userProfile?.role === 'organizer' || userProfile?.role === 'admin';
  const isSubmissionUnlocked = isHackathonRouteUnlocked(
    HACKATHON_CHALLENGE_RELEASE_AT,
    userProfile?.role
  );

  const [team, setTeam] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [challengeNotConfigured, setChallengeNotConfigured] = useState(false);
  const [challengeLoadError, setChallengeLoadError] = useState('');
  const [submissionLoadError, setSubmissionLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  // Form inputs
  const [projectName, setProjectName] = useState('');
  const [summary, setSummary] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [selectedAwsServices, setSelectedAwsServices] = useState([]);
  const [customAwsService, setCustomAwsService] = useState('');
  const [selectedTechnologies, setSelectedTechnologies] = useState([]);
  const [customTechnology, setCustomTechnology] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState('draft');
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [isEvaluatedLocked, setIsEvaluatedLocked] = useState(false);
  const [submittedAt, setSubmittedAt] = useState(null);

  const loadData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setChallengeNotConfigured(false);
    setChallengeLoadError('');
    setSubmissionLoadError('');

    try {
      const [teamResult, challengeResult] = await Promise.allSettled([
        hackathonApi.getMyTeam(token),
        hackathonApi.getChallenge(token),
      ]);

      if (challengeResult.status === 'fulfilled') {
        setChallenge(challengeResult.value);
      } else {
        setChallenge(null);
        const status = challengeResult.reason?.status;
        if (status === 404) {
          setChallengeNotConfigured(true);
        } else {
          setChallengeLoadError(
            challengeResult.reason?.message || 'No se pudo verificar el estado y cierre del reto.'
          );
        }
      }

      if (teamResult.status !== 'fulfilled' || !teamResult.value) {
        setTeam(null);
        setLoading(false);
        return;
      }
      setTeam(teamResult.value);

      try {
        const sub = await hackathonApi.getMySubmission(token);
        if (sub) {
          setProjectName(sub.project_name || '');
          setSummary(sub.summary || '');
          setRepoUrl(sub.repo_url || '');
          setDemoUrl(sub.demo_url || '');
          setSubmissionStatus(sub.status || 'draft');
          setAutoSubmitted(Boolean(sub.auto_submitted));
          setIsEvaluatedLocked(Boolean(sub.is_locked));
          setSubmittedAt(sub.submitted_at || null);

          const { awsServices, technologies } = parseStackSelection(sub.cloud_services);
          setSelectedAwsServices(awsServices);
          setSelectedTechnologies(technologies);
        }
      } catch (subErr) {
        if (subErr?.status !== 404) {
          setSubmissionLoadError(
            subErr?.message ||
              'No se pudo cargar tu entrega actual. Recarga o reintenta para evitar sobrescribir datos.'
          );
        }
      }
    } catch (err) {
      console.error('Error loading submission data:', err);
      setSubmissionLoadError('Error inesperado al cargar la entrega.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!confirmModalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setConfirmModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmModalOpen]);

  const deadlineMs = challenge?.deadline_at
    ? new Date(challenge.deadline_at).getTime()
    : NaN;
  const isPastDeadline = Number.isFinite(deadlineMs) && Date.now() > deadlineMs;
  const isChallengeUnavailable =
    challengeNotConfigured || Boolean(challengeLoadError) || !challenge;
  const isReadOnly =
    (isPastDeadline && !isOrganizer) || isEvaluatedLocked || isChallengeUnavailable;

  const toggleItem = (setter, value) => {
    if (isReadOnly) return;
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const addCustomItem = (value, setValue, setList) => {
    if (isReadOnly) return;
    const trimmed = value.trim();
    if (!trimmed) return;
    setList((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setValue('');
  };

  const removeItem = (setter, value) => {
    if (isReadOnly) return;
    setter((prev) => prev.filter((item) => item !== value));
  };

  // Validación de requerimientos (6 campos del formulario)
  const isProjectNameValid = projectName.trim().length >= 3;
  const isSummaryValid = summary.trim().length >= 30;
  const isRepoValid = isValidGithubRepo(repoUrl);
  const isAwsValid = selectedAwsServices.length >= 1;
  const isTechValid = selectedTechnologies.length >= 1;
  const isDemoValid = !demoUrl.trim() || isValidUrl(demoUrl);
  const isDemoProvided = Boolean(demoUrl.trim()) && isValidUrl(demoUrl);

  const requirementsMet = [
    isProjectNameValid,
    isSummaryValid,
    isRepoValid,
    isDemoProvided,
    isAwsValid,
    isTechValid,
  ].filter(Boolean).length;
  const progressPercentage = Math.round((requirementsMet / 6) * 100);

  const demoWarning = getVideoWarning(demoUrl);

  const getValidationError = (targetStatus) => {
    if (targetStatus === 'draft') {
      if (!projectName.trim()) {
        return 'Para guardar un borrador, asigna al menos el Nombre del Proyecto.';
      }
      if (repoUrl.trim() && !isValidUrl(repoUrl)) {
        return 'La URL del repositorio debe ser válida (ej: https://github.com/...)';
      }
      return null;
    }

    if (!isProjectNameValid) {
      return 'El nombre del proyecto es obligatorio (mínimo 3 caracteres).';
    }
    if (!isSummaryValid) {
      return 'El resumen ejecutivo debe explicar tu solución y arquitectura AWS (mínimo 30 caracteres).';
    }
    if (!isRepoValid) {
      return 'Debes ingresar una URL válida de repositorio en GitHub (ej: https://github.com/usuario/proyecto).';
    }
    if (!isAwsValid) {
      return 'Debes seleccionar al menos un servicio de AWS utilizado en tu despliegue.';
    }
    if (!isTechValid) {
      return 'Debes seleccionar al menos una tecnología o librería utilizada en tu solución.';
    }
    if (!isDemoValid) {
      return 'La URL del video o demo debe ser una URL válida.';
    }
    return null;
  };

  const handleOpenConfirmSubmit = () => {
    if (isReadOnly) return;
    setErrorMessage('');
    setSuccessMessage('');
    setSubmitAttempted(true);
    const validationErr = getValidationError('submitted');
    if (validationErr) {
      setErrorMessage(validationErr);
      return;
    }
    setConfirmModalOpen(true);
  };

  const handleSave = async (requestedStatus = 'draft') => {
    if (isReadOnly) {
      setConfirmModalOpen(false);
      return;
    }
    const targetStatus =
      submissionStatus === 'submitted' ? 'submitted' : requestedStatus;

    setErrorMessage('');
    setSuccessMessage('');

    if (targetStatus !== 'draft') {
      setSubmitAttempted(true);
    }

    const validationErr = getValidationError(targetStatus);
    if (validationErr) {
      setConfirmModalOpen(false);
      setErrorMessage(validationErr);
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        project_name: projectName.trim(),
        summary: summary.trim(),
        repo_url: repoUrl.trim(),
        demo_url: demoUrl.trim() || null,
        architecture_url: repoUrl.trim(),
        cloud_services: serializeStackSelection(selectedAwsServices, selectedTechnologies),
        status: targetStatus,
      };

      const result = await hackathonApi.saveSubmission(payload, token);
      setSubmissionStatus(result.status);
      setAutoSubmitted(Boolean(result.auto_submitted));
      setSubmittedAt(result.submitted_at);
      setConfirmModalOpen(false);

      if (targetStatus === 'submitted') {
        showToast({
          type: 'success',
          title: submissionStatus === 'submitted' ? 'Entrega actualizada' : '¡Entrega enviada!',
          message:
            submissionStatus === 'submitted'
              ? 'Entrega oficial actualizada correctamente.'
              : 'Proyecto enviado oficialmente. Los jurados evaluarán tu solución desplegada en AWS.',
        });
      } else {
        showToast({
          type: 'info',
          title: 'Borrador guardado',
          message: 'Puedes seguir editando tu entrega antes del cierre oficial.',
        });
      }
    } catch (err) {
      setConfirmModalOpen(false);
      if (err?.status === 409 && String(err?.message || '').toLowerCase().includes('calificada')) {
        setIsEvaluatedLocked(true);
      }
      const msg = err.message || 'Error al guardar la entrega.';
      setErrorMessage(msg);
      showToast({ type: 'error', title: 'Error al guardar', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-sbg-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500 font-mono">Verificando acceso...</p>
      </div>
    );
  }

  if (!isOrganizer && (!isSubmissionUnlocked || (challenge && !challenge.is_unlocked))) {
    return (
      <Navigate
        to={ROUTES.HACKATHON.ROOT}
        replace
        state={{
          toast: {
            type: 'info',
            title: 'Entrega aún no habilitada',
            message:
              'La entrega de soluciones se habilita el 23 de enero de 2027 a las 09:00 AM (GMT-5), con la revelación del reto.',
          },
        }}
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="relative bg-white rounded-3xl border border-amber-200 p-8 shadow-sm space-y-4 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-aws-orange" />
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-aws-orange mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Inicia sesión para entregar tu proyecto</h1>
          <p className="text-sm text-slate-600">
            Debes autenticarte e integrar un equipo para registrar o actualizar la entrega oficial en AWS.
          </p>
          <Link
            to={ROUTES.HACKATHON.REGISTER}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-semibold transition-all"
          >
            <span>Ir a Inscripción &amp; Equipos</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-transparent text-slate-800 overflow-hidden pb-16">
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[360px] bg-sbg-sky/15 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6">
        <div
          ref={headerRef}
          className={`transition-all duration-700 ease-out ${
            headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 lg:gap-12 mb-4">
            <SectionHeader
              as="h1"
              code={{ lang: 'bash', line: '$ git push origin main && agy "verifica el deploy en AWS"' }}
              title="Entrega de Solución & Arquitectura AWS"
              subtitle="Registra el repositorio en GitHub, video demo, servicios de AWS utilizados y tecnologías de tu solución para el Hackathon de Data Science & IA en AWS."
              align="text-center md:text-left"
              maxWidth="max-w-2xl"
              className="mb-0"
            />

            {team && (
              <div className="shrink-0 w-full sm:w-auto min-w-[260px] bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-sbg-blue border border-blue-100 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold leading-tight">
                      Equipo
                    </span>
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      {team.name}
                    </h3>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Estado
                  </span>
                  {submissionStatus === 'submitted' ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold border ${
                        isReadOnly
                          ? 'bg-slate-100 text-slate-700 border-slate-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {isReadOnly ? (
                        <Lock className="w-3 h-3 text-slate-500" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      )}
                      {isEvaluatedLocked
                        ? 'En evaluación'
                        : autoSubmitted
                          ? 'Autoentregada'
                          : 'Enviada'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Borrador
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {loading && (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-sbg-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-mono">Cargando estado de la entrega...</p>
          </div>
        )}

        {!loading && !team && (
          <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-white border border-amber-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-aws-orange" />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Equipo Requerido</h2>
            <p className="text-sm text-slate-600">
              Para registrar una entrega debes ser parte de un equipo inscrito en el Hackathon.
            </p>
            <Link
              to={ROUTES.HACKATHON.REGISTER}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-semibold transition-all active:scale-[0.98] shadow-sm"
            >
              Crear o Unirme a un Equipo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && team && (
          <div
            ref={contentRef}
            className={`max-w-7xl mx-auto space-y-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Unified Submission Status Card */}
            {submissionStatus === 'submitted' && (
              <div
                className={`relative rounded-2xl border p-4 sm:p-5 shadow-2xs overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isReadOnly
                    ? 'bg-slate-50/95 border-slate-200 text-slate-800'
                    : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                }`}
              >
                <div
                  className={`absolute inset-y-0 left-0 w-1.5 ${
                    isReadOnly ? 'bg-slate-400' : 'bg-emerald-500'
                  }`}
                />
                <div className="flex items-start sm:items-center gap-3.5 pl-2 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isReadOnly
                        ? 'bg-white text-slate-600 border-slate-200'
                        : 'bg-white text-emerald-600 border-emerald-200'
                    }`}
                  >
                    {isReadOnly ? (
                      <Lock className="w-5 h-5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-extrabold leading-snug">
                      {autoSubmitted
                        ? 'Entrega autoenviada al cierre oficial'
                        : isEvaluatedLocked
                          ? 'Entrega oficial registrada · En evaluación'
                          : 'Entrega oficial registrada'}
                    </h2>
                    <p className="text-xs font-mono text-slate-600 mt-0.5">
                      Enviada el {formatEventDateTime(submittedAt) || '—'}
                      {isEvaluatedLocked
                        ? ' · Ya recibió calificación del jurado y quedó en solo lectura.'
                        : isPastDeadline
                          ? ' · El plazo de entregas ya cerró.'
                          : ''}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold shrink-0 self-start sm:self-center border ${
                    isReadOnly
                      ? 'bg-white text-slate-600 border-slate-200'
                      : 'bg-white text-emerald-700 border-emerald-200'
                  }`}
                >
                  {isReadOnly ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Solo lectura</span>
                    </>
                  ) : (
                    <span>Editable hasta el cierre o calificación</span>
                  )}
                </span>
              </div>
            )}

            {submissionLoadError ? (
              <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-900 space-y-3">
                <div className="flex items-start gap-2.5 text-sm">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">No se pudo cargar la entrega del equipo</p>
                    <p className="text-xs text-red-800 mt-0.5">{submissionLoadError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={loadData}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
            {challengeNotConfigured && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-center gap-2">
                <Lock className="w-5 h-5 text-aws-orange shrink-0" />
                <span className="font-medium">
                  Reto aún no configurado. Las entregas se habilitarán cuando la organización publique el evento oficial.
                </span>
              </div>
            )}

            {challengeLoadError && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <span className="font-medium">{challengeLoadError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadData}
                  className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-bold text-red-700 hover:bg-red-100 shrink-0 cursor-pointer"
                >
                  Reintentar
                </button>
              </div>
            )}

            {isPastDeadline && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-center gap-2">
                <Lock className="w-5 h-5 text-aws-orange shrink-0" />
                <span className="font-medium">
                  El plazo de entregas cerró el {formatEventDateTime(challenge?.deadline_at)}. El formulario está en solo lectura.
                </span>
              </div>
            )}

            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}
            {successMessage && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="font-medium">{successMessage}</span>
              </div>
            )}

            {/* Progress Bar (6 requirements) */}
            <div className="w-full pb-2">
              <div className="flex items-center gap-2.5 sm:gap-3 w-full">
                <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-700 uppercase tracking-wider shrink-0">
                  Requisitos completados:
                </span>
                <span
                  className={`text-xs sm:text-sm font-mono font-black shrink-0 ${
                    requirementsMet === 6 ? 'text-emerald-600' : 'text-sbg-blue'
                  }`}
                >
                  {requirementsMet}
                </span>
                <div
                  className="flex-1 bg-slate-200/90 rounded-full h-2 sm:h-2.5 overflow-hidden shadow-2xs"
                  role="progressbar"
                  aria-valuenow={progressPercentage}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  title={`Requisitos completados: ${requirementsMet} / 6 (${progressPercentage}%)`}
                >
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      requirementsMet === 6 ? 'bg-emerald-500' : 'bg-sbg-blue'
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-400 shrink-0">
                  / 6
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Columna Izquierda: Información del Proyecto */}
              <div className="space-y-6 flex flex-col">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      1. Nombre del Proyecto *
                      {isProjectNameValid && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </label>
                    <span className="text-[11px] font-mono text-slate-400">
                      {projectName.trim().length}/3 mín.
                    </span>
                  </div>
                  <input
                    type="text"
                    value={projectName}
                    disabled={isReadOnly || submitting}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Ej: CloudML Predictor — Arquitectura Serverless en AWS"
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm transition-all focus:outline-none focus:ring-2 shadow-2xs disabled:bg-slate-50 disabled:text-slate-600 ${
                      submitAttempted && !isProjectNameValid
                        ? 'border-red-300 focus:ring-red-400 bg-red-50/20'
                        : 'border-slate-300 focus:ring-sbg-blue'
                    }`}
                    required
                  />
                  {submitAttempted && !isProjectNameValid && (
                    <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Ingresa el nombre de tu proyecto (mínimo 3 caracteres).
                    </p>
                  )}
                </div>

                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      2. Resumen Ejecutivo &amp; Arquitectura *
                      {isSummaryValid && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </label>
                    <span
                      className={`text-[11px] font-mono ${
                        isSummaryValid ? 'text-emerald-600 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {summary.trim().length} / 30 mín.
                    </span>
                  </div>
                  <textarea
                    rows={6}
                    value={summary}
                    disabled={isReadOnly || submitting}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Describe el problema abordado, el modelo o flujo de datos construido y cómo se despliega exclusivamente sobre AWS..."
                    className={`w-full flex-1 min-h-[140px] px-4 py-3 rounded-xl border bg-white text-sm leading-relaxed transition-all focus:outline-none focus:ring-2 shadow-2xs disabled:bg-slate-50 disabled:text-slate-600 ${
                      submitAttempted && !isSummaryValid
                        ? 'border-red-300 focus:ring-red-400 bg-red-50/20'
                        : 'border-slate-300 focus:ring-sbg-blue'
                    }`}
                    required
                  />
                  {submitAttempted && !isSummaryValid && (
                    <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      El resumen debe contener al menos 30 caracteres detallando la solución.
                    </p>
                  )}
                </div>
              </div>

              {/* Columna Derecha: Repositorio y Video Demo */}
              <div className="space-y-6 flex flex-col">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Github className="w-4 h-4 text-slate-800" />
                      3. Repositorio en GitHub (Público) *
                      {isRepoValid && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </label>
                    {isValidUrl(repoUrl) && (
                      <a
                        href={repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-sbg-blue hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Probar enlace
                      </a>
                    )}
                  </div>
                  <input
                    type="url"
                    value={repoUrl}
                    disabled={isReadOnly || submitting}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/usuario/hackathon-aws-solution"
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm font-mono transition-all focus:outline-none focus:ring-2 shadow-2xs disabled:bg-slate-50 disabled:text-slate-600 ${
                      submitAttempted && !isRepoValid
                        ? 'border-red-300 focus:ring-red-400 bg-red-50/20'
                        : repoUrl && !isRepoValid
                        ? 'border-amber-300 focus:ring-amber-400'
                        : 'border-slate-300 focus:ring-sbg-blue'
                    }`}
                    required
                  />
                  {repoUrl && !isRepoValid && (
                    <p className="text-xs text-amber-700 mt-1.5 flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      Debe ser un repositorio de GitHub (ej: https://github.com/usuario/repo).
                    </p>
                  )}
                  {submitAttempted && !repoUrl.trim() && (
                    <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      El enlace al repositorio de GitHub es obligatorio.
                    </p>
                  )}
                </div>

                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-aws-orange" />
                      4. Video Pitch o Demo (YouTube / Loom) — Opcional
                      {demoUrl.trim() && isDemoValid && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </label>
                    {isValidUrl(demoUrl) && (
                      <a
                        href={demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-sbg-blue hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Ver demo
                      </a>
                    )}
                  </div>
                  <input
                    type="url"
                    value={demoUrl}
                    disabled={isReadOnly || submitting}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://youtu.be/... o https://www.loom.com/share/..."
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm font-mono transition-all focus:outline-none focus:ring-2 shadow-2xs disabled:bg-slate-50 disabled:text-slate-600 ${
                      demoWarning ? 'border-amber-300 focus:ring-amber-400' : 'border-slate-300 focus:ring-sbg-blue'
                    }`}
                  />
                  {demoWarning && (
                    <p className="text-xs text-amber-700 mt-1.5 flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      {demoWarning}
                    </p>
                  )}
                </div>
              </div>

              {/* 5 & 6: Servicios de AWS + Tecnologías en 2 columnas */}
              <div className="md:col-span-2 pt-2 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* 5. Servicios de AWS Utilizados */}
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Cloud className="w-4 h-4 text-aws-orange shrink-0" />
                      <span>5. Servicios AWS *</span>
                      {isAwsValid && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    </label>
                    <span
                      className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                        selectedAwsServices.length > 0
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {selectedAwsServices.length}{' '}
                      {selectedAwsServices.length === 1 ? 'seleccionado' : 'seleccionados'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Despliegue exclusivo en AWS. Selecciona los servicios que componen tu arquitectura:
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {AWS_SERVICES.map((srv) => {
                      const isSelected = selectedAwsServices.includes(srv);
                      return (
                        <button
                          type="button"
                          key={srv}
                          disabled={isReadOnly || submitting}
                          onClick={() => toggleItem(setSelectedAwsServices, srv)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed ${
                            isSelected
                              ? 'bg-sbg-blueDarker text-white shadow-xs font-semibold ring-2 ring-sbg-blueDarker/15'
                              : 'bg-slate-50/70 hover:bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {isSelected ? <Check className="w-3 h-3" /> : <span className="text-slate-400">+</span>}
                          {srv}
                        </button>
                      );
                    })}

                    {selectedAwsServices
                      .filter((s) => !AWS_SERVICES.includes(s))
                      .map((customSrv) => (
                        <span
                          key={customSrv}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sbg-blueDarker text-white shadow-xs"
                        >
                          <Check className="w-3 h-3" />
                          {customSrv}
                          {!isReadOnly && (
                            <button
                              type="button"
                              onClick={() => removeItem(setSelectedAwsServices, customSrv)}
                              className="ml-0.5 hover:bg-white/20 rounded-full p-0.5 cursor-pointer"
                              title="Quitar servicio AWS"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                  </div>

                  {submitAttempted && !isAwsValid && (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      Debes seleccionar al menos un servicio de AWS.
                    </p>
                  )}

                  {!isReadOnly && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={customAwsService}
                        disabled={submitting}
                        onChange={(e) => setCustomAwsService(e.target.value)}
                        placeholder="Otro servicio AWS (ej: Amazon Kinesis...)"
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-sbg-blue shadow-2xs"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomItem(customAwsService, setCustomAwsService, setSelectedAwsServices);
                          }
                        }}
                      />
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => addCustomItem(customAwsService, setCustomAwsService, setSelectedAwsServices)}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer transition-colors active:scale-95 shrink-0"
                      >
                        Agregar
                      </button>
                    </div>
                  )}
                </div>

                {/* 6. Tecnologías y Librerías Utilizadas */}
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-sbg-blue shrink-0" />
                      <span>6. Tecnologías *</span>
                      {isTechValid && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    </label>
                    <span
                      className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                        selectedTechnologies.length > 0
                          ? 'bg-blue-50 text-sbg-blue border border-blue-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {selectedTechnologies.length}{' '}
                      {selectedTechnologies.length === 1 ? 'seleccionada' : 'seleccionadas'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Lenguajes, frameworks, motores de ML y librerías usadas en el desarrollo:
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {PROJECT_TECHNOLOGIES.map((tech) => {
                      const isSelected = selectedTechnologies.includes(tech);
                      return (
                        <button
                          type="button"
                          key={tech}
                          disabled={isReadOnly || submitting}
                          onClick={() => toggleItem(setSelectedTechnologies, tech)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed ${
                            isSelected
                              ? 'bg-sbg-blue text-white shadow-xs font-semibold ring-2 ring-sbg-blue/15'
                              : 'bg-slate-50/70 hover:bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {isSelected ? <Check className="w-3 h-3" /> : <span className="text-slate-400">+</span>}
                          {tech}
                        </button>
                      );
                    })}

                    {selectedTechnologies
                      .filter((t) => !PROJECT_TECHNOLOGIES.includes(t))
                      .map((customTech) => (
                        <span
                          key={customTech}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sbg-blue text-white shadow-xs"
                        >
                          <Check className="w-3 h-3" />
                          {customTech}
                          {!isReadOnly && (
                            <button
                              type="button"
                              onClick={() => removeItem(setSelectedTechnologies, customTech)}
                              className="ml-0.5 hover:bg-white/20 rounded-full p-0.5 cursor-pointer"
                              title="Quitar tecnología"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                  </div>

                  {submitAttempted && !isTechValid && (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      Debes seleccionar al menos una tecnología o librería.
                    </p>
                  )}

                  {!isReadOnly && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={customTechnology}
                        disabled={submitting}
                        onChange={(e) => setCustomTechnology(e.target.value)}
                        placeholder="Otra tecnología (ej: XGBoost, Tailwind...)"
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-sbg-blue shadow-2xs"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomItem(customTechnology, setCustomTechnology, setSelectedTechnologies);
                          }
                        }}
                      />
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => addCustomItem(customTechnology, setCustomTechnology, setSelectedTechnologies)}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer transition-colors active:scale-95 shrink-0"
                      >
                        Agregar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons (siempre visible; gris y deshabilitado cuando está en solo lectura) */}
            <div className="pt-6 border-t border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {isReadOnly ? (
                  <span className="text-xs font-mono text-slate-500 inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {isEvaluatedLocked
                      ? 'La entrega ya fue evaluada por el jurado y no admite modificaciones.'
                      : isPastDeadline
                        ? 'El plazo de entregas cerró. Esta vista es de solo lectura.'
                        : 'Las entregas no están habilitadas en este momento.'}
                  </span>
                ) : submissionStatus !== 'submitted' ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSave('draft')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-xs transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-slate-500" />
                    Guardar como Borrador
                  </button>
                ) : (
                  <span className="text-xs font-mono text-slate-500">
                    Entrega oficial registrada (no puede volver a borrador).
                  </span>
                )}

                <div className="w-full sm:w-auto flex flex-col sm:items-end gap-2">
                  {isReadOnly ? (
                    <button
                      type="button"
                      disabled
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-slate-200 text-slate-500 border border-slate-300 text-sm font-bold cursor-not-allowed select-none"
                    >
                      <Lock className="w-4 h-4" />
                      {isEvaluatedLocked
                        ? 'Entrega bloqueada'
                        : isPastDeadline
                          ? 'Plazo cerrado'
                          : 'Envío restringido'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        submissionStatus === 'submitted'
                          ? handleSave('submitted')
                          : handleOpenConfirmSubmit()
                      }
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-bold shadow-md transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      {submissionStatus === 'submitted'
                        ? 'Actualizar entrega'
                        : 'Enviar Entrega Final'}
                    </button>
                  )}

                  {errorMessage && !isEvaluatedLocked && (
                    <p
                      role="alert"
                      className="text-xs text-red-700 font-medium flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Confirmation Modal for Initial Final Submit */}
      {confirmModalOpen && !isReadOnly && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
        >
          <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-xl border border-slate-200 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#16a34a]" />
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-sbg-blue border border-blue-200 flex items-center justify-center mx-auto">
              <Send className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 id="confirm-submit-title" className="text-xl font-bold text-slate-900">¿Confirmar Entrega Oficial?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tu entrega pasará a estado oficial y no podrá volver a borrador. Podrás actualizarla antes del cierre mientras ningún jurado la haya calificado.
              </p>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Revisar más
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave('submitted')}
                className="flex-1 py-2.5 rounded-xl bg-sbg-blue hover:bg-sbg-blueDarker text-white text-sm font-bold shadow-sm active:scale-[0.98] cursor-pointer"
              >
                {submitting ? 'Enviando...' : 'Sí, Enviar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
