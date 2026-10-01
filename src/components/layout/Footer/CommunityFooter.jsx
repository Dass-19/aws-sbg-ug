import React from 'react';
import { ArrowUp } from 'lucide-react';
import { NAV_LINKS } from '@/data/navigationData';
import { OFFICIAL_AWS_LINKS } from '@/data/socialData';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import { AwsChipIcon } from '@/components/icons';
import SocialLinksGrid from './SocialLinksGrid';
import FooterNavList from './FooterNavList';

export default function CommunityFooter() {
  const showScrollTop = useScrollThreshold(350);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#253241]/40 bg-[#080c14] text-slate-400 text-xs py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-row lg:justify-between items-start gap-8 lg:gap-6">
          
          {/* Col 1: Brand & UG Community */}
          <div className="w-full sm:w-auto max-w-xs">
            <div className="flex items-center gap-2.5 h-6 mb-3.5">
              <AwsChipIcon className="w-6 h-6 rounded-md border border-[#42b4ff]/40 p-0.5 bg-[#161d26]" />
              <span className="text-white font-bold text-xs uppercase tracking-wider font-mono">
                AWS SBG · UG
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              Somos la comunidad estudiantil de la Universidad de Guayaquil. Te acompañamos a aprender Cloud, Inteligencia Artificial y a certificar tus habilidades en AWS.
            </p>
            <p className="text-[11px] text-slate-500 font-mono pt-1">
              © {new Date().getFullYear()} AWS Student Builder Group · UG
            </p>
          </div>

          {/* Col 2: Redes Sociales Oficiales */}
          <div className="w-full sm:w-auto shrink-0">
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider font-mono h-6 flex items-center mb-3">
              Conéctate con Nosotros
            </h5>
            <SocialLinksGrid />
          </div>

          {/* Col 3: Enlaces Oficiales AWS */}
          <FooterNavList
            title="Enlaces Oficiales"
            items={OFFICIAL_AWS_LINKS}
            isExternal={true}
          />

          {/* Col 4: Navegación Rápida */}
          <FooterNavList
            title="Explora la Guía"
            items={NAV_LINKS}
            isExternal={false}
          />

        </div>
      </div>

      {/* Floating Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        aria-label="Subir al inicio"
        className={`fixed bottom-6 right-6 z-50 p-3 sm:px-4 sm:py-2.5 rounded-full bg-[#161d26]/90 backdrop-blur-md border border-[#42b4ff]/40 text-[#42b4ff] hover:text-[#0b0f15] hover:bg-[#42b4ff] shadow-2xl shadow-black/80 hover:shadow-[#42b4ff]/40 transition-all duration-300 flex items-center gap-2 group cursor-pointer ${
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
