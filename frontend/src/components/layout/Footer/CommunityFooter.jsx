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
    <footer className="border-t border-[#253241]/40 bg-[#080c14] text-slate-400 text-xs py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Brand & Mini Info */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <AwsChipIcon className="w-5 h-5 rounded-md border border-[#42b4ff]/40 p-0.5 bg-[#161d26]" />
              <span className="text-white font-bold text-xs uppercase tracking-wider font-mono">
                AWS SBG · UG
              </span>
            </div>
            <span className="hidden sm:inline text-slate-600">|</span>
            <p className="text-[11px] text-slate-400 font-mono">
              © {new Date().getFullYear()} Universidad de Guayaquil · FCMF
            </p>
          </div>

          {/* Quick Nav Links (English Paths) */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-mono">
            <Link to="/" className="text-slate-400 hover:text-[#42b4ff] transition-colors">
              Inicio
            </Link>
            <Link to="/about" className="text-slate-400 hover:text-[#42b4ff] transition-colors">
              Nosotros
            </Link>
            <Link to="/team" className="text-slate-400 hover:text-[#42b4ff] transition-colors">
              Core Team
            </Link>
            <Link to="/legacy" className="text-slate-400 hover:text-[#42b4ff] transition-colors">
              Legado
            </Link>
            <Link to="/events" className="text-slate-400 hover:text-[#42b4ff] transition-colors">
              Eventos
            </Link>
            <Link to="/badges" className="text-slate-400 hover:text-[#42b4ff] transition-colors">
              Badges
            </Link>
            <Link to="/rewards" className="text-slate-400 hover:text-[#42b4ff] transition-colors">
              Beneficios
            </Link>
            <Link 
              to="/contact" 
              className="px-2.5 py-1 rounded-md bg-[#161d26] border border-[#42b4ff]/30 text-[#42b4ff] hover:bg-[#42b4ff] hover:text-[#0b0f15] transition-all font-bold"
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
        className={`fixed bottom-6 right-6 z-50 p-3 sm:px-4 sm:py-2.5 rounded-full bg-[#161d26]/90 backdrop-blur-md border border-[#42b4ff]/40 text-[#42b4ff] hover:text-[#0b0f15] hover:bg-[#42b4ff] shadow-2xl shadow-black/80 transition-all duration-300 flex items-center gap-2 group cursor-pointer ${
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
