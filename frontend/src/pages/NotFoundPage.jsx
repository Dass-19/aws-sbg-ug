import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '@constants';
import {
  Home,
  Compass,
  ArrowLeft,
  Search,
  BookOpen,
  Calendar,
  Users,
  CheckCircle2,
} from 'lucide-react';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';
import { usePageSeo } from '@hooks/usePageSeo';

export default function NotFoundPage() {
  usePageSeo('/404');
  const location = useLocation();

  const QUICK_LINKS = [
    { label: 'Sobre la Comunidad', path: ROUTES.ABOUT, icon: Users, desc: 'Conoce nuestro propósito y directiva' },
    { label: 'Equipo Organizador', path: ROUTES.TEAM, icon: Users, desc: 'Líderes y miembros del Core Team' },
    { label: 'Eventos & Workshops', path: ROUTES.EVENTS, icon: Calendar, desc: 'Próximos talleres y conferencias' },
    { label: 'Beneficios Estudiantiles', path: ROUTES.REWARDS.ROOT, icon: Compass, desc: 'Créditos AWS, Skill Builder y vouchers' },
    { label: 'Guía de Verificación', path: ROUTES.REWARDS.GUIDE, icon: BookOpen, desc: 'Paso a paso para el Builder Center' },
    { label: 'Checklist de Activación', path: ROUTES.REWARDS.CHECKLIST, icon: CheckCircle2, desc: 'Seguimiento de tus recompensas' },
  ];

  return (
    <div className="isolate relative min-h-screen bg-white text-slate-800 flex items-center justify-center px-4 py-6 sm:py-8 text-center animate-in fade-in duration-200 selection:bg-[#0F47AD] selection:text-white">
      {/* Background cyber mesh patterns */}
      <div className="fixed inset-0 bg-grid-pattern opacity-60 pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-pixel-dots opacity-20 pointer-events-none -z-10" />
      <FloatingAwsIcons />

      <div className="max-w-2xl mx-auto space-y-5 sm:space-y-6">
        {/* Python Code Format Badge */}
        <p className="font-mono text-xs sm:text-[13px] tracking-tight">
          <span className="text-slate-400 mr-2">python</span>
          <span className="text-[#9333ea] font-medium">raise</span>{' '}
          <span className="text-[#0F47AD] font-bold">Http404</span>
          <span className="text-slate-500">(</span>
          <span className="text-[#059669]">"Ruta no encontrada"</span>
          <span className="text-slate-500">)</span>
        </p>

        {/* Big Stylized 404 Numbers */}
        <div className="relative select-none">
          <div className="text-6xl sm:text-8xl font-black tracking-tight text-slate-900/10 font-mono">
            404
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Página Fuera de Órbita
            </h1>
            <p className="font-mono text-xs text-slate-500 mt-1 max-w-md truncate px-4">
              Ruta solicitada: <span className="text-[#0F47AD] font-semibold">{location.pathname}</span>
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          La coordenada o sección a la que intentas acceder no existe en el portal de la comunidad o cambió de ubicación.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F47AD] hover:bg-[#0c398a] text-white font-bold text-sm transition-all duration-200 shadow-md shadow-[#0F47AD]/20 active:scale-95"
          >
            <Home className="w-4 h-4" />
            <span>Volver al Inicio</span>
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 text-sm font-semibold transition-all shadow-xs cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Regresar Atrás</span>
          </button>
        </div>

        {/* Quick Suggestions Cards */}
        <div className="pt-4 text-left border-t border-slate-200">
          <p className="font-mono text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3 text-center sm:text-left flex items-center justify-center sm:justify-start gap-1.5">
            <Search className="w-3.5 h-3.5 text-[#0F47AD]" />
            <span>¿Buscabas alguna de estas secciones?</span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {QUICK_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className="group p-3 rounded-xl bg-white border border-slate-200 hover:border-[#0F47AD]/40 hover:bg-slate-50/70 transition-all shadow-2xs hover:shadow-sm"
                >
                  <div className="flex items-center gap-2.5 text-[13px] font-bold text-slate-800 group-hover:text-[#0F47AD]">
                    <Icon className="w-4 h-4 text-[#0F47AD] shrink-0" />
                    <span className="truncate">{link.label}</span>
                  </div>
                  <p className="text-[11.5px] text-slate-500 mt-1 line-clamp-1">
                    {link.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
