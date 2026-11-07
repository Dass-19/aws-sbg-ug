import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  Cloud,
  Cpu,
  Database,
  BrainCircuit,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Navigation,
  Layers,
  Sparkles,
  Terminal,
  FileCode,
  MapPin,
  TrendingUp,
  Activity,
  Award,
  Zap,
  Target,
  Timer,
  Mic,
  Share2,
  Check,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@constants';
import { hackathonApi } from '@/services/hackathonApi';
import { SectionHeader } from '@/components/ui';
import { useInView } from '@/hooks/useInView';

export default function HackathonChallengePage() {
  const { token } = useAuth();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('problematica');
  const [copiedSection, setCopiedSection] = useState(null);

  const { ref: headerRef, isInView: headerInView } = useInView({ threshold: 0.1 });
  const { ref: contentRef, isInView: contentInView } = useInView({ threshold: 0.1 });

  // Default target date for countdown (Jan 23, 2027 09:00:00 -05:00)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    async function loadChallenge() {
      try {
        const data = await hackathonApi.getChallenge(token);
        setChallenge(data);
      } catch (err) {
        console.warn('Challenge fetch:', err);
      } finally {
        setLoading(false);
      }
    }
    loadChallenge();
  }, [token]);

  const currentChallenge = challenge || {
    title: '[contenido retirado]',
    release_at: '2027-01-23T09:00:00-05:00',
  };

  useEffect(() => {
    const target = currentChallenge?.release_at
      ? new Date(currentChallenge.release_at)
      : new Date('2027-01-23T09:00:00-05:00');

    const updateCountdown = () => {
      const now = new Date();
      const diff = target.getTime() - now.getTime();
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [challenge]);

  const handleCopyCode = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(key);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const CHALLENGE_TABS = [
    { id: 'problematica', label: '1. Problemática', icon: Target },
    { id: 'requerimientos', label: '2. Requerimientos', icon: Terminal },
    { id: 'entregables', label: '3. Entregables', icon: FileCode },
    { id: 'demo', label: '4. Demo en Vivo', icon: Activity },
    { id: 'opcionales', label: '5. Opcionales (+Bonus)', icon: Sparkles },
    { id: 'ecosistemas', label: '6. Ecosistemas Cloud', icon: Cloud },
  ];

  const currentTabIndex = CHALLENGE_TABS.findIndex((t) => t.id === activeTab);
  const prevTab = currentTabIndex > 0 ? CHALLENGE_TABS[currentTabIndex - 1] : null;
  const nextTab = currentTabIndex < CHALLENGE_TABS.length - 1 ? CHALLENGE_TABS[currentTabIndex + 1] : null;

  const goToTab = (tabId) => {
    setActiveTab(tabId);
    const elem = document.getElementById('challenge-tabs');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const recommendedMultiCloudStacks = [
    {
      cloud: 'AWS Cloud Ecosystem',
      icon: Cpu,
      color: 'text-[#ff9900]',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      stripColor: 'bg-[#ff9900]',
      services: ['Amazon SageMaker', 'AWS Bedrock', 'AWS Lambda', 'Amazon DynamoDB', 'AWS Location Service'],
      description: 'Inferencia Serverless, modelos fundacionales para análisis situacional y almacenamiento de telemetría [contenido retirado].',
    },
    {
      cloud: 'Google Cloud Platform (GCP)',
      icon: BrainCircuit,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      stripColor: 'bg-blue-600',
      services: ['Vertex AI', 'BigQuery GIS', 'Google Cloud Run', 'Maps Platform APIs', 'Cloud Spanner'],
      description: 'Analítica [contenido retirado] con SQL espacial sobre BigQuery y pipelines de inferencia contenerizada.',
    },
    {
      cloud: 'Microsoft Azure Cloud',
      icon: Database,
      color: 'text-sky-600',
      bgColor: 'bg-sky-50',
      borderColor: 'border-sky-200',
      stripColor: 'bg-sky-600',
      services: ['Azure Machine Learning', 'Azure OpenAI', 'Azure Functions', 'Cosmos DB', 'Azure Maps'],
      description: 'Modelado predictivo, orquestación de funciones orientadas a eventos y renderizado de [contenido retirado].',
    },
    {
      cloud: 'Híbrido & Open Data Stack',
      icon: Layers,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      stripColor: 'bg-emerald-600',
      services: ['FastAPI / Python', 'GeoPandas & NetworkX', 'Docker / K8s', 'OpenStreetMap', 'PostGIS'],
      description: 'Algoritmos de grafos sobre redes de transporte, cálculo de rutas más cortas y microservicios portables.',
    },
  ];

  const renderSequentialFooter = () => (
    <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
      {prevTab ? (
        <button
          type="button"
          onClick={() => goToTab(prevTab.id)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-all shadow-2xs cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Anterior: {prevTab.label}</span>
        </button>
      ) : <div />}

      {nextTab ? (
        <button
          type="button"
          onClick={() => goToTab(nextTab.id)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#08265E] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-95"
        >
          <span>Siguiente: {nextTab.label}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <Link
          to={ROUTES.HACKATHON.SUBMISSION}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-95"
        >
          <span>¡Ir a Entrega de Solución!</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );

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
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-4">
            <div className="space-y-3 max-w-2xl">
              <SectionHeader
                as="h1"
                code={{ lang: 'python', line: 'def predict_destination(point_x: GeoCoord) -> List[ZoneY]:' }}
                title="[contenido retirado]"
                subtitle="Ante un incidente en un origen X, modela analíticamente las rutas y cuadrantes probables de aparición Y, con libertad para desplegar en arquitecturas Multi-Cloud (AWS, Azure o GCP)."
                align="text-left"
                maxWidth="max-w-2xl"
                className="mb-0"
              />
            </div>

            {/* Countdown & Actions on the right */}
            <div className="shrink-0 flex flex-col sm:flex-row lg:flex-row items-start sm:items-center gap-3.5">
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1.5 text-center sm:text-right">
                  Tiempo Restante al Pitazo Inicial
                </span>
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
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        {/* Loading state */}
        {loading && (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-4 border-[#0F47AD] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-mono">Cargando especificaciones del reto...</p>
          </div>
        )}

        {!loading && (
          <div
            ref={contentRef}
            className={`space-y-8 transition-all duration-700 ease-out ${
              contentInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Sequential Navigation Tabs */}
            <div id="challenge-tabs" className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200/80">
              {CHALLENGE_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => goToTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#0F47AD] text-white shadow-md shadow-[#0F47AD]/25'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    {Icon && <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#0F47AD]'}`} />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 5 STRUCTURED SPACES */}
            <div className="space-y-8">
              {/* ========================================================= */}
              {/* 1. ESPACIO: PROBLEMÁTICA */}
              {/* ========================================================= */}
              {activeTab === 'problematica' && (
                <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden transition-all">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />

                  {/* Header */}
                  <div className="pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-blue-50 text-[#0F47AD] flex items-center justify-center text-xs font-mono font-bold border border-blue-200">
                          01
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          # space: problem-statement / geospatial-modeling
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Target className="w-6 h-6 text-[#0F47AD]" />
                        Problemática: [contenido retirado]
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="pt-6 space-y-6 text-slate-600 text-sm leading-relaxed">
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/90 font-mono text-xs sm:text-sm text-slate-800">
                      <span className="text-[#0F47AD] font-bold">Hipótesis Central: </span>
                      <span className="text-slate-700">
                        P(Destino = Y_k | Origen = X(lat_0, lng_0), t_0, Grafo_Vial, Tráfico_Contextual)
                      </span>
                    </div>

                    <p>
                      En situaciones de emergencia urbana en la zona metropolitana de Guayaquil ([contenido retirado]es, [contenido retirado]es o alertas de [contenido retirado] en rutas viales complejas), los primeros <strong>15 a 60 minutos</strong> son determinantes para la localización de objetivos.
                    </p>

                    <p>
                      Actualmente, cuando un incidente ocurre en un <strong>[contenido retirado]</strong> conocido, los centros de respuesta enfrentan un perímetro de búsqueda que se expande radialmente superando los <strong>120 km²</strong> en menos de 25 minutos. El reto de los equipos es reducir esta incertidumbre espacial aplicando modelos predictivos de Machine Learning y grafos de movilidad urbana para estimar <strong>con alta probabilidad hacia qué cuadrante o destino Y se dirige el objetivo</strong>.
                    </p>

                    {/* 3 Core Impact Columns */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0F47AD] flex items-center justify-center font-bold">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">Acotamiento del Perímetro</h4>
                        <p className="text-xs text-slate-500 leading-normal">
                          Reducir el radio de búsqueda de 120 km² a un Top-3 de cuadrantes prioritarios con áreas menores a 6 km² cada uno.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 text-[#ff9900] flex items-center justify-center font-bold">
                          <Clock className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">Ventanas de [contenido retirado]</h4>
                        <p className="text-xs text-slate-500 leading-normal">
                          Predecir tiempos de tránsito estimados (ETA) en intervalos críticos de 15, 30 y 45 minutos considerando congestión vial.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                          <Navigation className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">[contenido retirado]</h4>
                        <p className="text-xs text-slate-500 leading-normal">
                          Modelar [contenido retirado] primarias ([contenido retirado], [contenido retirado], [contenido retirado], Puentes hacia [contenido retirado] o [contenido retirado]).
                        </p>
                      </div>
                    </div>

                    {renderSequentialFooter()}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* 2. ESPACIO: REQUERIMIENTOS TÉCNICOS */}
              {/* ========================================================= */}
              {activeTab === 'requerimientos' && (
                <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden transition-all">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#ff9900]" />

                  {/* Header */}
                  <div className="pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-amber-50 text-[#ff9900] flex items-center justify-center text-xs font-mono font-bold border border-amber-200">
                          02
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          # space: technical-specs / input-output-contracts
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Terminal className="w-6 h-6 text-[#ff9900]" />
                        Requerimientos Técnicos y de Modelado
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="pt-6 space-y-6">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      La solución debe implementar un pipeline reproducible de Machine Learning (entrenamiento + inferencia en la nube) que cumpla con los esquemas de entrada y salida descritos:
                    </p>

                    {/* Inputs & Outputs Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Input Contract */}
                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-600" />
                            Variables de Entrada (Input Payload)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyCode(
                                JSON.stringify(
                                  {
                                    incident_id: 'INC-2027-0123',
                                    origin_x: { latitude: -2.1485, longitude: -79.9022 },
                                    timestamp_iso: '2027-01-23T14:30:00-05:00',
                                    traffic_condition: 'heavy_rush_hour',
                                    vehicle_type: 'motorcycle_or_sedan',
                                  },
                                  null,
                                  2
                                ),
                                'input-code'
                              )
                            }
                            className="text-[11px] font-mono text-slate-500 hover:text-slate-800 flex items-center gap-1"
                          >
                            {copiedSection === 'input-code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedSection === 'input-code' ? 'Copiado' : 'Copiar JSON'}</span>
                          </button>
                        </div>

                        <div className="font-mono text-xs bg-white p-3.5 rounded-xl border border-slate-200 text-slate-800 overflow-x-auto leading-relaxed">
                          <pre>{`{
  "incident_id": "INC-2027-0123",
  "origin_x": {
    "latitude": -2.1485,
    "longitude": -79.9022
  },
  "timestamp_iso": "2027-01-23T14:30:00-05:00",
  "traffic_condition": "heavy_rush_hour",
  "vehicle_type": "[contenido retirado]"
}`}</pre>
                        </div>

                        <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                          <li>Coordenadas WGS84 del punto $X$ de origen.</li>
                          <li>Timestamp ISO 8601 del suceso con huso horario (-05:00).</li>
                          <li>Variables contextuales: hora pico, sentido vial, tipo de vehículo.</li>
                        </ul>
                      </div>

                      {/* Output Contract */}
                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            Predicción Generada (Output Response)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyCode(
                                JSON.stringify(
                                  {
                                    status: 'success',
                                    predicted_destinations: [
                                      { rank: 1, quadrant_id: 'GYE-SEC-NW4', confidence: 0.68, eta_minutes: 18 },
                                      { rank: 2, quadrant_id: 'GYE-SEC-W2', confidence: 0.22, eta_minutes: 25 },
                                      { rank: 3, quadrant_id: 'GYE-SEC-N1', confidence: 0.10, eta_minutes: 32 },
                                    ],
                                    primary_corridor: 'Av. [contenido retirado] -> [contenido retirado]',
                                    inference_latency_ms: 142,
                                  },
                                  null,
                                  2
                                ),
                                'output-code'
                              )
                            }
                            className="text-[11px] font-mono text-slate-500 hover:text-slate-800 flex items-center gap-1"
                          >
                            {copiedSection === 'output-code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedSection === 'output-code' ? 'Copiado' : 'Copiar JSON'}</span>
                          </button>
                        </div>

                        <div className="font-mono text-xs bg-white p-3.5 rounded-xl border border-slate-200 text-slate-800 overflow-x-auto leading-relaxed">
                          <pre>{`{
  "status": "success",
  "predicted_destinations": [
    { "rank": 1, "quadrant_id": "GYE-NW4", "confidence": 0.68, "eta_min": 18 },
    { "rank": 2, "quadrant_id": "GYE-W2", "confidence": 0.22, "eta_min": 25 },
    { "rank": 3, "quadrant_id": "GYE-N1", "confidence": 0.10, "eta_min": 32 }
  ],
  "primary_corridor": "Av. [contenido retirado] -> [contenido retirado]",
  "inference_latency_ms": 142
}`}</pre>
                        </div>

                        <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                          <li>Top-3 a Top-5 cuadrantes/geohashes clasificados por confianza.</li>
                          <li>Estimación de tiempo de arribo (ETA) en minutos.</li>
                          <li>Latencia de respuesta esperada en backend menor a 1500 ms.</li>
                        </ul>
                      </div>
                    </div>

                    {/* Minimum Quality Benchmarks */}
                    <div className="pt-2">
                      <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-3">
                        Umbrales Mínimos de Calidad del Modelo
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-center shadow-2xs">
                          <span className="block text-xl font-black text-[#0F47AD] font-mono">≥ 75%</span>
                          <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">Top-3 Spatial Accuracy</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-center shadow-2xs">
                          <span className="block text-xl font-black text-emerald-600 font-mono">&lt; 3.5 km</span>
                          <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">Error Haversine Medio</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-center shadow-2xs">
                          <span className="block text-xl font-black text-[#ff9900] font-mono">&lt; 1.5s</span>
                          <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">Latencia de Inferencia</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-center shadow-2xs">
                          <span className="block text-xl font-black text-slate-700 font-mono">seed=42</span>
                          <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">Reproducibilidad</span>
                        </div>
                      </div>
                    </div>

                    {renderSequentialFooter()}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* 3. ESPACIO: ENTREGABLES */}
              {/* ========================================================= */}
              {activeTab === 'entregables' && (
                <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden transition-all">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#16a34a]" />

                  {/* Header */}
                  <div className="pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-mono font-bold border border-emerald-200">
                          03
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          # space: mandatory-deliverables / grading-checklist
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <FileCode className="w-6 h-6 text-emerald-600" />
                        Entregables Obligatorios para la Calificación
                      </h3>
                    </div>
                  </div>

                  {/* Deliverables Cards */}
                  <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        num: '01',
                        title: 'Repositorio GitHub del Proyecto',
                        desc: 'Código modular con README detallado: preparación del dataset, pipeline de entrenamiento y pasos reproducibles para levantar la inferencia.',
                        badge: 'Obligatorio',
                        badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        checkpoints: ['README.md completo', 'requirements.txt o Dockerfile', 'Semilla fija y notebook/scripts'],
                      },
                      {
                        num: '02',
                        title: 'API HTTP / Endpoint de Inferencia',
                        desc: 'Servicio desplegado en la nube (AWS Lambda, Cloud Run, Azure Functions o contenedor) que responda a peticiones POST con el esquema JSON establecido.',
                        badge: 'Obligatorio',
                        badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        checkpoints: ['URL pública o túnel accesible', 'POST /predict activo', 'Tiempo de respuesta < 2s'],
                      },
                      {
                        num: '03',
                        title: 'Diagrama de Arquitectura Cloud',
                        desc: 'Esquema visual formal de arquitectura (AWS, GCP, Azure o Híbrido) explicando el flujo: Ingesta del [contenido retirado] → Modelo Predictivo → Salida y Mapa.',
                        badge: 'Obligatorio',
                        badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        checkpoints: ['PDF o enlace público a Figma/Draw.io', 'Componentes y servicios nombrados', 'Mapeo de seguridad y storage'],
                      },
                      {
                        num: '04',
                        title: 'One-Pager o Reporte Técnico (1-2 págs)',
                        desc: 'Documento ejecutivo que sintetice los algoritmos seleccionados (Random Forest, XGBoost, GNN, LSTM), preprocesamiento [contenido retirado] y limitaciones conocidas.',
                        badge: 'Obligatorio',
                        badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        checkpoints: ['Justificación de métricas', 'Análisis de falsos positivos', 'PDF o Markdown en el repo'],
                      },
                    ].map((deliv) => (
                      <div
                        key={deliv.num}
                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="w-7 h-7 rounded-lg bg-[#08265E] text-white text-xs font-mono font-bold flex items-center justify-center">
                              {deliv.num}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${deliv.badgeColor}`}>
                              {deliv.badge}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm">{deliv.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{deliv.desc}</p>
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 space-y-1">
                          {deliv.checkpoints.map((cp, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-600 font-mono">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>{cp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {renderSequentialFooter()}
                </div>
              )}

              {/* ========================================================= */}
              {/* 4. ESPACIO: DEMO EN VIVO */}
              {/* ========================================================= */}
              {activeTab === 'demo' && (
                <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden transition-all">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#0284c7]" />

                  {/* Header */}
                  <div className="pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center text-xs font-mono font-bold border border-sky-200">
                          04
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          # space: live-demo / pitch-evaluation
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Activity className="w-6 h-6 text-[#0284c7]" />
                        Dinámica de la Demo en Vivo ante Jurados
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="pt-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <span className="text-xs font-mono font-bold text-[#08265E] uppercase flex items-center gap-1.5">
                          <Timer className="w-3.5 h-3.5 text-[#08265E]" />
                          <span>Minuto 00:00 - 02:00</span>
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">Problema & Arquitectura</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Presentación ejecutiva: planteamiento del problema, hipótesis [contenido retirado] y flujo de nube (AWS, Azure o GCP).
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-2">
                        <span className="text-xs font-mono font-bold text-[#0284c7] uppercase flex items-center gap-1.5">
                          <Target className="w-3.5 h-3.5 text-[#0284c7]" />
                          <span>Minuto 02:00 - 03:30</span>
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">Prueba Ciega en Tiempo Real</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          El jurado suministrará un punto $X$ arbitrario en directo. La app debe proyectar en mapa los cuadrantes $Y$ en &lt; 2 segundos.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <span className="text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1.5">
                          <Mic className="w-3.5 h-3.5 text-slate-600" />
                          <span>Minuto 03:30 - 04:30</span>
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">Preguntas Técnicas (Q&A)</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Defensa de decisiones técnicas, costos de cómputo, límites de generalización del modelo y escalabilidad.
                        </p>
                      </div>
                    </div>

                    {/* Rubric Breakdown */}
                    <div className="pt-2">
                      <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-3">
                        Ponderación Oficial de la Rúbrica
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                          <span className="text-2xl font-black text-[#0F47AD] font-mono">35%</span>
                          <h5 className="font-bold text-xs text-slate-900 mt-1">Precisión & Lógica ML</h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">Rigor en features espaciales, entrenamiento y métricas.</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                          <span className="text-2xl font-black text-[#ff9900] font-mono">25%</span>
                          <h5 className="font-bold text-xs text-slate-900 mt-1">Arquitectura Cloud</h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">Uso de servicios administrados, serverless o contenedores.</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                          <span className="text-2xl font-black text-emerald-600 font-mono">25%</span>
                          <h5 className="font-bold text-xs text-slate-900 mt-1">Demo en Vivo & Mapa</h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">Fluidez del mapa, tiempo de respuesta e interactividad.</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                          <span className="text-2xl font-black text-slate-700 font-mono">15%</span>
                          <h5 className="font-bold text-xs text-slate-900 mt-1">Pitch & Impacto Social</h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">Claridad comunicativa y aplicabilidad real en la comunidad.</p>
                        </div>
                      </div>
                    </div>

                    {renderSequentialFooter()}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* 5. ESPACIO: OPCIONALES QUE SUMAN (+ BONUS) */}
              {/* ========================================================= */}
              {activeTab === 'opcionales' && (
                <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden transition-all">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#7c3aed]" />

                  {/* Header */}
                  <div className="pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center text-xs font-mono font-bold border border-purple-200">
                          05
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          # space: bonus-features / extra-points
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-[#7c3aed]" />
                        Opcionales que Suman (+ Puntos Bonus)
                      </h3>
                    </div>
                  </div>

                  {/* Bonus Cards Grid */}
                  <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      {
                        points: '+10 Pts',
                        title: 'Arquitectura Multi-Cloud Activa',
                        tag: 'Multi-Cloud',
                        tagColor: 'text-[#0F47AD] bg-blue-50 border-blue-200',
                        desc: 'Despliegue híbrido real: ingesta y almacenamiento de telemetría en una nube (ej. AWS S3/DynamoDB) e inferencia en otra (GCP Vertex AI o Azure Functions).',
                      },
                      {
                        points: '+8 Pts',
                        title: 'Explicabilidad del Modelo (XAI)',
                        tag: 'SHAP / LIME',
                        tagColor: 'text-amber-800 bg-amber-50 border-amber-200',
                        desc: 'Visualización interactiva que explique al jurado qué variables determinaron la predicción (ej. hora pico, [contenido retirado] rápida hacia [contenido retirado] o ausencia de peajes).',
                      },
                      {
                        points: '+7 Pts',
                        title: '[contenido retirado] Dinámicos',
                        tag: 'NetworkX / OSM',
                        tagColor: 'text-emerald-800 bg-emerald-50 border-emerald-200',
                        desc: 'Incorporación de topología vial urbana real (OpenStreetMap / OSRM) considerando giros prohibidos, sentidos de una sola vía y velocidades máximas.',
                      },
                      {
                        points: '+5 Pts',
                        title: 'Alertas Automatizadas de Emergencia',
                        tag: 'SNS / Webhooks',
                        tagColor: 'text-sky-800 bg-sky-50 border-sky-200',
                        desc: 'Disparo de notificaciones en tiempo real vía Webhook hacia canales de Telegram, Discord o SMS cuando la confianza sobre un cuadrante supere el 80%.',
                      },
                      {
                        points: '+5 Pts',
                        title: 'Empaquetado Contenerizado Reproducible',
                        tag: 'Docker Compose',
                        tagColor: 'text-purple-800 bg-purple-50 border-purple-200',
                        desc: 'Archivo docker-compose.yml que permita levantar en 1 solo comando todo el stack (Frontend, API de inferencia y base de datos local de test).',
                      },
                      {
                        points: '+5 Pts',
                        title: 'Modo Offline con Caché Espacial',
                        tag: 'Resiliencia PWA',
                        tagColor: 'text-slate-800 bg-slate-100 border-slate-200',
                        desc: 'Capacidad del frontend de consultar cuadrantes precargados en IndexedDB o Service Workers si la conectividad en la sala del evento es inestable.',
                      },
                    ].map((bonus, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="px-2.5 py-1 rounded-lg bg-[#7c3aed] text-white text-xs font-mono font-black">
                              {bonus.points}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${bonus.tagColor}`}>
                              {bonus.tag}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm">{bonus.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{bonus.desc}</p>
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 text-[11px] font-mono text-purple-700 font-semibold flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" />
                          <span>Puntos sumables a la rúbrica</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {renderSequentialFooter()}
                </div>
              )}

              {/* ========================================================= */}
              {/* 6. ESPACIO: ECOSISTEMAS CLOUD HABILITADOS */}
              {/* ========================================================= */}
              {activeTab === 'ecosistemas' && (
                <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden transition-all">
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#0F47AD]" />

                  {/* Header */}
                  <div className="pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-blue-50 text-[#0F47AD] flex items-center justify-center text-xs font-mono font-bold border border-blue-200">
                          06
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          # space: cloud-stacks / multi-cloud-architecture
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Cloud className="w-6 h-6 text-[#0F47AD]" />
                        Ecosistemas Cloud Habilitados
                      </h3>
                    </div>
                  </div>

                  <p className="pt-6 text-sm text-slate-600 leading-relaxed mb-6">
                    Elige la plataforma o combinación que mejor se adapte a tu solución predictiva. Tienes libertad tecnológica para desplegar en tu proveedor preferido (AWS, Azure, GCP o híbrido).
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {recommendedMultiCloudStacks.map((cat, idx) => {
                      const Icon = cat.icon;
                      return (
                        <div
                          key={idx}
                          className="relative p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden"
                        >
                          <div className={`absolute inset-x-0 top-0 h-1 ${cat.stripColor}`} />
                          <div>
                            <div className={`w-10 h-10 rounded-xl ${cat.bgColor} border ${cat.borderColor} ${cat.color} flex items-center justify-center mb-3`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 mb-1">{cat.cloud}</h4>
                            <p className="text-xs text-slate-500 mb-4 leading-relaxed">{cat.description}</p>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
                            {cat.services.map((srv, sIdx) => (
                              <span
                                key={sIdx}
                                className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-50 border border-slate-200 text-slate-700"
                              >
                                {srv}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {renderSequentialFooter()}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
