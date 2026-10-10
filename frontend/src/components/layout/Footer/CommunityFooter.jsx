import React from 'react';
import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import AwsChipIcon from '@/components/icons/AwsChipIcon';

export default function CommunityFooter() {
  const showScrollTop = useScrollThreshold(350);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 text-xs py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Brand & Mini Info */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <AwsChipIcon className="w-5 h-5 shrink-0" />
              <span className="text-slate-900 font-bold text-xs uppercase tracking-wider font-mono">
                AWS SBG · UG
              </span>
            </div>
            <span className="hidden sm:inline text-slate-300">|</span>
            <p className="text-[11px] text-slate-500 font-mono">
              © {new Date().getFullYear()} Universidad de Guayaquil · FCMF
            </p>
          </div>

          {/* Quick Nav Links (English Paths) */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-mono">
            <Link to="/" className="text-slate-600 hover:text-[#0F47AD] transition-colors">
              Inicio
            </Link>
            <Link to="/about" className="text-slate-600 hover:text-[#0F47AD] transition-colors">
              Nosotros
            </Link>
            <Link to="/team" className="text-slate-600 hover:text-[#0F47AD] transition-colors">
              Core Team
            </Link>
            <Link to="/legacy" className="text-slate-600 hover:text-[#0F47AD] transition-colors">
              Legado
            </Link>
            <Link to="/events" className="text-slate-600 hover:text-[#0F47AD] transition-colors">
              Eventos
            </Link>
            <Link to="/badges" className="text-slate-600 hover:text-[#0F47AD] transition-colors">
              Badges
            </Link>
            <Link to="/rewards" className="text-slate-600 hover:text-[#0F47AD] transition-colors">
              Beneficios
            </Link>
            <Link 
              to="/contact" 
              className="px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-[#0F47AD] hover:bg-[#0F47AD] hover:text-white transition-all font-bold shadow-xs"
            >
              Contacto & Redes →
            </Link>
          </div>

        </div>
      </div>

      {/* Floating Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        aria-label="Subir al inicio"
        className={`fixed bottom-6 right-6 z-50 p-3 sm:px-4 sm:py-2.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-300 text-[#0F47AD] hover:text-white hover:bg-[#0F47AD] shadow-lg transition-all duration-300 flex items-center gap-2 group cursor-pointer ${
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
      </button>
    </footer>
  );
}
