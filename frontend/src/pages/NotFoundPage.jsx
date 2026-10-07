import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass, ShieldAlert } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center animate-in fade-in duration-200">
      <div className="max-w-md mx-auto space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#6366f1]/10 border border-[#6366f1]/30 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(99,102,241,0.2)]">
          <ShieldAlert className="w-8 h-8 text-[#818cf8]" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-[#42b4ff] font-bold">
            Error 404 · Ruta no encontrada
          </span>
          <h1 className="text-3xl font-extrabold text-white">
            Página Fuera de Órbita
          </h1>
          <p className="text-sm text-slate-400">
            La sección o recurso al que intentas acceder no existe en el portal de AWS SBG UG.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-[#0b0f15] font-extrabold text-sm shadow-md hover:shadow-[0_0_20px_rgba(66,180,255,0.4)] transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Volver al Inicio</span>
          </Link>
          <Link
            to="/rewards"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#161d26] border border-[#253241] text-slate-300 hover:text-white text-sm font-semibold transition-all"
          >
            <Compass className="w-4 h-4 text-[#42b4ff]" />
            <span>Ver Beneficios</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
