import React from 'react';
import { ExternalLink, ArrowUp } from 'lucide-react';
import { NAV_LINKS } from '@/data/navigationData';
import { SOCIAL_LINKS, OFFICIAL_AWS_LINKS } from '@/data/socialData';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import { AwsChipIcon } from '@/components/icons';

export default function CommunityFooter() {
  const showScrollTop = useScrollThreshold(350);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-700/80 bg-[#03050a] text-slate-400 text-xs py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-row lg:justify-between items-start gap-8 lg:gap-6">
          
          {/* Col 1: Brand & UG Community */}
          <div className="w-full sm:w-auto max-w-xs">
            <div className="flex items-center gap-2.5 h-6 mb-3">
              <AwsChipIcon
                className="w-5 h-5 rounded-md border border-cyan-500/30 p-0.5 bg-slate-900"
              />
              <span className="text-white font-bold text-xs uppercase tracking-wider">
                AWS SBG · UG
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-2.5">
              Somos la comunidad estudiantil de la Universidad de Guayaquil. Te acompañamos a aprender Cloud, Inteligencia Artificial y a certificar tus habilidades en AWS.
            </p>
            <p className="text-[11px] text-slate-500 font-normal pt-1">
              © {new Date().getFullYear()} AWS Student Builder Group · Universidad de Guayaquil
            </p>
          </div>

          {/* Col 2: Redes Sociales Oficiales (Grid 2x2 Compacto) */}
          <div className="w-full sm:w-auto shrink-0">
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider h-6 flex items-center mb-3">
              Conéctate con Nosotros
            </h5>
            <div className="grid grid-cols-2 gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800/90 ${social.hoverBorder} text-slate-300 hover:text-white transition-all shadow-sm`}
                >
                  <div className={`w-5 h-5 rounded-md ${social.iconColor} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                    <social.icon className="w-3 h-3" />
                  </div>
                  <span className={`font-medium text-xs text-slate-200 ${social.hoverText} transition-colors truncate`}>
                    {social.name}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Col 3: Enlaces Oficiales AWS */}
          <div className="w-full sm:w-auto shrink-0">
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider h-6 flex items-center mb-3">
              Enlaces Oficiales
            </h5>
            <ul className="space-y-1.5">
              {OFFICIAL_AWS_LINKS.map((item) => (
                <li key={item.url}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors py-0.5"
                  >
                    <span className="truncate">{item.label}</span>
                    <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Navegación Rápida */}
          <div className="w-full sm:w-auto shrink-0">
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider h-6 flex items-center mb-3">
              Explora la Guía
            </h5>
            <ul className="space-y-1.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-cyan-400 transition-colors py-0.5 inline-block">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

        </div>

      </div>

      {/* Floating Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        aria-label="Subir al inicio"
        className={`fixed bottom-6 right-6 z-50 p-3 sm:px-4 sm:py-2.5 rounded-full bg-slate-900/90 backdrop-blur-md border border-cyan-500/40 text-cyan-400 hover:text-slate-950 hover:bg-cyan-400 shadow-xl shadow-black/70 hover:shadow-cyan-500/40 transition-all duration-300 flex items-center gap-2 group cursor-pointer ${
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
