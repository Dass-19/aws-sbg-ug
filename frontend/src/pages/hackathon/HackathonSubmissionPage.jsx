import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Save,
  Send,
  Github,
  Video,
  Cloud,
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
import { hackathonApi } from '@/services/hackathonApi';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks/useInView';

const POPULAR_CLOUD_SERVICES = [
  // AWS
  'AWS Lambda',
  'Amazon SageMaker',
  'AWS Bedrock',
  'Amazon DynamoDB',
  'Amazon S3',
  'AWS Location Service',
  // GCP
  'Google Vertex AI',
  'BigQuery GIS',
  'Google Cloud Run',
  'Google Maps Platform',
  // Azure
  'Azure Machine Learning',
  'Azure Functions',
  'Azure Maps',
  'Azure Cosmos DB',
  // Open / Multi-Cloud
  'Docker / K8s',
  'PostGIS / GeoPandas',
  'FastAPI Server',
];

// Helpers de validación de URLs y formatos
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
  } catch {}
  return null;
};

export default function HackathonSubmissionPage() {
  const { token, isAuthenticated } = useAuth();

  const [team, setTeam] = useState(null);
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
  const [selectedServices, setSelectedServices] = useState([]);
  const [customService, setCustomService] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState('draft');
  const [submittedAt, setSubmittedAt] = useState(null);

  useEffect(() => {
    async function loadData() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        try {
          const teamData = await hackathonApi.getMyTeam(token);
          setTeam(teamData);
        } catch {
          setTeam(null);
          setLoading(false);
          return;
        }

        try {
          const sub = await hackathonApi.getMySubmission(token);
          if (sub) {
            setProjectName(sub.project_name || '');
            setSummary(sub.summary || '');
            setRepoUrl(sub.repo_url || '');
            setDemoUrl(sub.demo_url || '');
            setSubmissionStatus(sub.status || 'draft');
            setSubmittedAt(sub.submitted_at || null);

            if (sub.cloud_services) {
              const parsed = sub.cloud_services
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              setSelectedServices(parsed);
            }
          }
        } catch {
          // No submission yet, that's fine
        }
      } catch (err) {
        console.error('Error loading submission data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [token]);

  const toggleService = (srv) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((item) => item !== srv) : [...prev, srv]
    );
  };

  const addCustomService = (e) => {
    e.preventDefault();
    if (!customService.trim()) return;
    if (!selectedServices.includes(customService.trim())) {
      setSelectedServices((prev) => [...prev, customService.trim()]);
    }
    setCustomService('');
  };

  const removeService = (srv) => {
    setSelectedServices((prev) => prev.filter((item) => item !== srv));
  };

  // Requisitos de validación (4 requerimientos obligatorios)
  const isProjectNameValid = projectName.trim().length >= 3;
  const isSummaryValid = summary.trim().length >= 30;
  const isRepoValid = isValidGithubRepo(repoUrl);
  const isServicesValid = selectedServices.length >= 1;
  const isDemoValid = !demoUrl.trim() || isValidUrl(demoUrl);

  const requirementsMet = [
    isProjectNameValid,
    isSummaryValid,
    isRepoValid,
    isServicesValid,
  ].filter(Boolean).length;
  const progressPercentage = Math.round((requirementsMet / 4) * 100);

  const demoWarning = getVideoWarning(demoUrl);

  const handleSave = async (targetStatus = 'draft') => {
    setErrorMessage('');
    setSuccessMessage('');

    if (targetStatus === 'draft') {
      if (!projectName.trim()) {
        setErrorMessage('Para guardar un borrador, asigna al menos el Nombre del Proyecto.');
        return;
      }
      if (repoUrl.trim() && !isValidUrl(repoUrl)) {
        setErrorMessage('La URL del repositorio debe ser válida (ej: https://github.com/...)');
        return;
      }
    } else {
      // Envío oficial (submitted)
      setSubmitAttempted(true);

      if (!isProjectNameValid) {
        setErrorMessage('El nombre del proyecto es obligatorio (mínimo 3 caracteres).');
        return;
      }
      if (!isSummaryValid) {
        setErrorMessage('El resumen ejecutivo debe explicar tu modelo y arquitectura (mínimo 30 caracteres).');
        return;
      }
      if (!isRepoValid) {
        setErrorMessage('Debes ingresar una URL válida de repositorio en GitHub (ej: https://github.com/usuario/proyecto).');
        return;
      }
      if (!isServicesValid) {
        setErrorMessage('Debes seleccionar al menos un servicio Cloud utilizado en tu solución.');
        return;
      }
      if (!isDemoValid) {
        setErrorMessage('La URL del video o demo debe ser una URL válida.');
        return;
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        project_name: projectName.trim(),
        summary: summary.trim(),
        repo_url: repoUrl.trim(),
        demo_url: demoUrl.trim() || null,
        architecture_url: repoUrl.trim(),
        cloud_services: selectedServices.join(', '),
        status: targetStatus,
      };

      const result = await hackathonApi.saveSubmission(payload, token);
      setSubmissionStatus(result.status);
      setSubmittedAt(result.submitted_at);
      setConfirmModalOpen(false);

      if (targetStatus === 'submitted') {
        setSuccessMessage('¡Proyecto enviado oficialmente! Los jurados evaluarán tu modelo de trayectorias X ➔ Y.');
      } else {
        setSuccessMessage('Borrador guardado correctamente. Puedes seguir editándolo antes del cierre.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error al guardar la entrega.');
    } finally {
      setSubmitting(false);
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
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 lg:gap-12 mb-4">
            <SectionHeader
              as="h1"
              code={{ lang: 'bash', line: '$ git push origin main && deploy --cloud=multicloud' }}
              title="Entrega de Solución & Arquitectura"
              subtitle="Registra el repositorio de código, video pitch y detalles de tu solución predictiva [contenido retirado] ([contenido retirado]), con despliegue en arquitecturas Multi-Cloud (AWS, Azure o GCP)."
              align="text-center md:text-left"
              maxWidth="max-w-2xl"
              className="mb-0"
            />

            {/* Team Info Card on the right */}
            {team && (
              <div className="shrink-0 w-full sm:w-auto min-w-[260px] bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0F47AD] border border-blue-100 flex items-center justify-center shrink-0">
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

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2 text-xs">
                  {submissionStatus === 'submitted' && submittedAt ? (
                    <span className="font-mono text-slate-600">
                      Enviado el: <span className="font-medium text-slate-800">{new Date(submittedAt).toLocaleString()}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Borrador pendiente de envío
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Loading */}
        {loading && (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-[#0F47AD] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-mono">Cargando estado de la entrega...</p>
          </div>
        )}

        {/* No Team State */}
        {!loading && !team && (
          <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-white border border-amber-200 text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Equipo Requerido</h2>
            <p className="text-sm text-slate-600">
              Para registrar una entrega debes ser parte de un equipo inscrito en el Hackathon.
            </p>
            <Link
              to="/hackathon/registro"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-sm font-semibold transition-all active:scale-[0.98] shadow-sm"
            >
              Crear o Unirme a un Equipo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Main Submission Form (Rendered cleanly without an enclosing card) */}
        {!loading && team && (
          <div
            ref={contentRef}
            className={`max-w-7xl mx-auto space-y-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Alerts */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}
            {successMessage && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="font-medium">{successMessage}</span>
              </div>
            )}

            {/* Horizontal Progress Bar with N and /N */}
            <div className="w-full pb-2">
              <div className="flex items-center gap-2.5 sm:gap-3 w-full">
                <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-700 uppercase tracking-wider shrink-0">
                  Requisitos completados:
                </span>
                <span
                  className={`text-xs sm:text-sm font-mono font-black shrink-0 ${
                    requirementsMet === 4 ? 'text-emerald-600' : 'text-[#0F47AD]'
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
                  title={`Requisitos completados: ${requirementsMet} / 4 (${progressPercentage}%)`}
                >
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      requirementsMet === 4 ? 'bg-emerald-500' : 'bg-[#0F47AD]'
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-400 shrink-0">
                  / 4
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Columna Izquierda: Información del Proyecto */}
              <div className="space-y-6 flex flex-col">
                {/* 1. Project Title */}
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
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Ej: [contenido retirado] AI — Modelo Predictivo de [contenido retirado]"
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm transition-all focus:outline-none focus:ring-2 shadow-2xs ${
                      submitAttempted && !isProjectNameValid
                        ? 'border-red-300 focus:ring-red-400 bg-red-50/20'
                        : 'border-slate-300 focus:ring-[#0F47AD]'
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

                {/* 2. Summary / Pitch */}
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      2. Resumen Ejecutivo & Enfoque Predictivo *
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
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Explica cómo tu solución recibe las coordenadas X, qué análisis vial o de grafos realiza y cómo calcula la probabilidad del punto o cuadrante Y..."
                    className={`w-full flex-1 min-h-[140px] px-4 py-3 rounded-xl border bg-white text-sm leading-relaxed transition-all focus:outline-none focus:ring-2 shadow-2xs ${
                      submitAttempted && !isSummaryValid
                        ? 'border-red-300 focus:ring-red-400 bg-red-50/20'
                        : 'border-slate-300 focus:ring-[#0F47AD]'
                    }`}
                    required
                  />
                  {submitAttempted && !isSummaryValid && (
                    <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      El resumen debe contener al menos 30 caracteres detallando el modelo.
                    </p>
                  )}
                </div>
              </div>

              {/* Columna Derecha: Repositorio y Video Demo */}
              <div className="space-y-6 flex flex-col">
                {/* 3. GitHub Repo URL */}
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
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#0F47AD] hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Probar enlace
                      </a>
                    )}
                  </div>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/usuario/[contenido retirado]-hackathon"
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm font-mono transition-all focus:outline-none focus:ring-2 shadow-2xs ${
                      submitAttempted && !isRepoValid
                        ? 'border-red-300 focus:ring-red-400 bg-red-50/20'
                        : repoUrl && !isRepoValid
                        ? 'border-amber-300 focus:ring-amber-400'
                        : 'border-slate-300 focus:ring-[#0F47AD]'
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

                {/* 4. Demo Video URL */}
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-[#ff9900]" />
                      4. Video Pitch o Demo (YouTube / Loom) — Opcional
                      {demoUrl.trim() && isDemoValid && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </label>
                    {isValidUrl(demoUrl) && (
                      <a
                        href={demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#0F47AD] hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Ver demo
                      </a>
                    )}
                  </div>
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://youtu.be/... o https://www.loom.com/share/..."
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm font-mono transition-all focus:outline-none focus:ring-2 shadow-2xs ${
                      demoWarning ? 'border-amber-300 focus:ring-amber-400' : 'border-slate-300 focus:ring-[#0F47AD]'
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

              {/* 5. Cloud Services Chips (Fila Completa) */}
              <div className="md:col-span-2 pt-6 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Cloud className="w-4 h-4 text-[#0F47AD]" />
                    5. Servicios Cloud & Tecnologías Utilizadas (AWS / GCP / Azure) *
                    {isServicesValid && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                  </label>
                  <span
                    className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
                      selectedServices.length > 0
                        ? 'bg-blue-50 text-[#0F47AD] border border-blue-200'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {selectedServices.length} seleccionados
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  Selecciona o agrega los servicios que conforman tu arquitectura predictiva multi-cloud:
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {POPULAR_CLOUD_SERVICES.map((srv) => {
                    const isSelected = selectedServices.includes(srv);
                    return (
                      <button
                        type="button"
                        key={srv}
                        onClick={() => toggleService(srv)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0F47AD] text-white shadow-xs font-semibold ring-2 ring-[#0F47AD]/20'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        {!isSelected && <span className="text-slate-400">+</span>}
                        {srv}
                      </button>
                    );
                  })}

                  {/* Chips de servicios personalizados agregados por el usuario */}
                  {selectedServices
                    .filter((s) => !POPULAR_CLOUD_SERVICES.includes(s))
                    .map((customSrv) => (
                      <span
                        key={customSrv}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F47AD] text-white shadow-xs"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {customSrv}
                        <button
                          type="button"
                          onClick={() => removeService(customSrv)}
                          className="ml-1 hover:bg-white/20 rounded-full p-0.5 cursor-pointer"
                          title="Quitar servicio"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                </div>

                {submitAttempted && !isServicesValid && (
                  <p className="text-xs text-red-600 mb-3 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Debes seleccionar al menos un servicio Cloud utilizado en tu solución.
                  </p>
                )}

                {/* Add Custom Service Input */}
                <div className="flex gap-2 max-w-xl">
                  <input
                    type="text"
                    value={customService}
                    onChange={(e) => setCustomService(e.target.value)}
                    placeholder="Otro servicio o librería (ej: Azure Maps, LangChain, GeoJSON...)"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0F47AD] shadow-2xs"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomService(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addCustomService}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer transition-colors active:scale-95"
                  >
                    Agregar
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave('draft')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-xs transition-all cursor-pointer"
              >
                <Save className="w-4 h-4 text-slate-500" />
                Guardar como Borrador
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmModalOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-sm font-bold shadow-md transition-all active:scale-[0.98] cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Enviar Entrega Final
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Final Submit */}
      {confirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-xl border border-slate-200 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#16a34a]" />
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0F47AD] border border-blue-200 flex items-center justify-center mx-auto">
              <Send className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-slate-900">¿Confirmar Entrega Oficial?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tu proyecto quedará disponible para la ronda de evaluación y el jurado podrá analizar tu repositorio y video pitch.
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
                className="flex-1 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-sm font-bold shadow-sm active:scale-[0.98] cursor-pointer"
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
