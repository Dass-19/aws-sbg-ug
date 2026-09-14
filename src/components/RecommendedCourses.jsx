import React, { useState } from 'react';
import { ExternalLink, BookOpen, Terminal, Bot, GitBranch, Star, Tag, Clock, Globe } from 'lucide-react';

export default function RecommendedCourses() {
  const [filter, setFilter] = useState('all');

  const courses = [
    {
      id: 'cloud-practitioner',
      category: 'fundamentals',
      title: 'AWS Cloud Practitioner Essentials',
      subtitle: 'Edición en Español LATAM',
      url: 'https://skillbuilder.aws/learn/94T2BEN85A/aws-cloud-practitioner-essentials-espaol-latam/RX7XZB6CTM',
      icon: BookOpen,
      iconColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      level: 'Principiante',
      duration: '6 Horas · Autodidacta',
      language: 'Español LATAM',
      tags: ['Cloud Basics', 'Certificación', 'CLF-C02', 'Arquitectura'],
      description: 'El curso oficial indispensable para dominar los fundamentos de la nube de AWS: conceptos clave, seguridad, bases de datos, cómputo, almacenamiento y modelos de precios.',
      myRecommendation: '¡Es nuestro punto de partida favorito! Si no tienes experiencia previa o quieres asegurar con nosotros tu certificación Foundational, este curso te dejará con bases sólidas.',
      badgeText: 'Esencial para Certificarse',
    },
    {
      id: 'builder-labs',
      category: 'labs',
      title: 'Builder Labs - Introduction to AWS Cloud',
      subtitle: 'Learning Plan con Laboratorios Reales',
      url: 'https://skillbuilder.aws/learning-plan/JE1AJBF5ZP/builder-labs-introduction-to-aws-cloud/955TYR1UFV',
      icon: Terminal,
      iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      level: 'Principiante a Intermedio',
      duration: 'Hands-on Sandbox',
      language: 'Inglés con subtítulos',
      tags: ['Consola Real', 'S3 & EC2', 'IAM', 'VPC Networking'],
      description: 'Prácticas guiadas paso a paso en una consola de AWS real. Aprende desplegando instancias, configurando permisos de seguridad y levantando infraestructura sin costos.',
      myRecommendation: 'Te lo recomendamos porque la teoría no basta para destacar. En este lab accedes a una cuenta sandbox oficial de AWS para practicar y aprender haciendo sin costos.',
      badgeText: 'Práctica con Consola Real',
    },
    {
      id: 'agentic-ai',
      category: 'ai',
      title: 'AWS Agentic AI Demonstrated',
      subtitle: 'Agentes Inteligentes y Modelos Fundacionales',
      url: 'https://skillbuilder.aws/learn/GTGKXBWUGU/aws-agentic-ai-demonstrated/SJK9ZKVCYU',
      icon: Bot,
      iconColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      level: 'Intermedio / Avanzado',
      duration: 'Técnico Especializado',
      language: 'Inglés técnico',
      tags: ['Generative AI', 'Amazon Bedrock', 'AI Agents', 'Automation'],
      description: 'Aprende a concebir y construir agentes autónomos impulsados por IA que pueden razonar, invocar herramientas externas y ejecutar flujos de trabajo complejos en la nube.',
      myRecommendation: 'La Inteligencia Artificial con agentes es la tendencia líder en tecnología. Te sugerimos tomarlo para que aprendas a implementar agentes en Amazon Bedrock antes que la mayoría.',
      badgeText: 'Top Innovación en IA',
    },
    {
      id: 'mlops',
      category: 'ai',
      title: 'AWS MLOps Demonstrated',
      subtitle: 'Operaciones de Machine Learning en Producción',
      url: 'https://skillbuilder.aws/learn/JWNE2TPE6J/aws-mlops-demonstrated/FV55WQPV8G',
      icon: GitBranch,
      iconColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      level: 'Intermedio / Avanzado',
      duration: 'Arquitectura & CI/CD',
      language: 'Inglés técnico',
      tags: ['SageMaker', 'ML Pipelines', 'Model Drift', 'DevOps + ML'],
      description: 'Domina el ciclo de vida completo de modelos de machine learning: desde entrenamiento, versionado, pruebas automatizadas hasta despliegue continuo y monitoreo en producción.',
      myRecommendation: 'Te recomendamos este curso para que lleves tus conocimientos a nivel profesional. Pasar de notebooks experimentales a flujos productivos en AWS potenciará enormemente tu perfil.',
      badgeText: 'Alta Demanda Laboral',
    },
  ];

  const filteredCourses = filter === 'all' 
    ? courses 
    : courses.filter(c => c.category === filter);

  return (
    <section id="recomendaciones" className="py-14 sm:py-20 bg-gradient-to-b from-[#050812] via-[#03060e] to-[#0a1020] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Cursos que te recomendamos como comunidad
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Entre los más de 900 cursos disponibles en Skill Builder, desde el grupo seleccionamos estas <strong className="text-white">4 joyas formativas</strong> para que arranques desde las bases hasta lo más demandado hoy en día.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              filter === 'all'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Todos ({courses.length})
          </button>
          <button
            onClick={() => setFilter('fundamentals')}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              filter === 'fundamentals'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Fundamentos Cloud
          </button>
          <button
            onClick={() => setFilter('labs')}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              filter === 'labs'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Laboratorios Prácticos
          </button>
          <button
            onClick={() => setFilter('ai')}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              filter === 'ai'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            IA & MLOps
          </button>
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {filteredCourses.map((course) => {
            const Icon = course.icon;
            return (
              <div
                key={course.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 shadow-xl hover:-translate-y-1 group"
              >
                <div>
                  {/* Top bar: Level & Tag Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                      {course.badgeText}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {course.level}
                    </span>
                  </div>

                  {/* Header with Icon */}
                  <div className="flex items-start gap-3.5 mb-3">
                    <div className={`p-2.5 rounded-xl border ${course.iconColor} shrink-0 group-hover:scale-105 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white leading-tight group-hover:text-cyan-300 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {course.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Course Details Info bar */}
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400 mb-3 py-1.5 border-y border-slate-800/80">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{course.duration}</span>
                    </div>
                    <span className="text-slate-700">•</span>
                    <div className="flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-slate-500" />
                      <span>{course.language}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
                    {course.description}
                  </p>

                  {/* Personal Recommendation Quote */}
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 relative mb-3">
                    <div className="flex items-center gap-1 font-bold text-cyan-400 mb-0.5">
                      <Star className="w-3 h-3 fill-cyan-400" />
                      <span>Por qué te lo recomendamos en el grupo:</span>
                    </div>
                    <p className="italic text-slate-300 leading-relaxed text-xs">
                      "{course.myRecommendation}"
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {course.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/60 text-slate-400 border border-slate-700/60"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Direct Action Link */}
                <a
                  href={course.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 transition-all shadow-md shadow-cyan-500/20 active:scale-98"
                >
                  <span>Abrir Curso en Skill Builder</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
