import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  ExternalLink, 
  X
} from 'lucide-react';
import LinkedInIcon from '@/components/icons/LinkedInIcon';
import ResearchGateIcon from '@/components/icons/ResearchGateIcon';
import GoogleScholarIcon from '@/components/icons/GoogleScholarIcon';
import { FACULTY_ADVISOR } from '@/data/teamData';
import { fireConfetti } from '@/utils/confetti';

// Enlaces académicos del mentor (los íconos van en blanco, sin colores de marca).
const ACADEMIC_LINKS = [
  { key: 'scholar', label: 'Google Scholar', title: 'Ver publicaciones y citas en Google Scholar', Icon: GoogleScholarIcon },
  { key: 'researchgate', label: 'ResearchGate', title: 'Ver perfil científico e investigaciones en ResearchGate', Icon: ResearchGateIcon },
  { key: 'linkedin', label: 'LinkedIn', title: 'Conectar en LinkedIn', Icon: LinkedInIcon },
];

export default function FacultyAdvisorCard({ className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const advisor = FACULTY_ADVISOR;

  const handleOpen = () => {
    setIsOpen(true);
    fireConfetti();
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  // Lock body scroll and support Escape key
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') handleClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen]);

  return (
    <>
      {/* Botón de Mención de Honor (secundario, zona negra) */}
      <div className={className || "flex justify-center mb-4"}>
        <button
          type="button"
          onClick={handleOpen}
          className="inline-flex items-center gap-2 px-4 py-3 border border-white/70 bg-black text-white font-mono text-xs whitespace-nowrap hover:bg-neutral-900 active:scale-95 transition-colors cursor-pointer"
        >
          <span className="w-2.5 h-2.5 bg-builder-purple" aria-hidden="true" />
          <span>{advisor.roleBadge || 'Mención de Honor'}</span>
        </button>
      </div>

      {/* Diálogo modal: en un portal para quedar sobre el sidebar (DarkPage aísla su contexto de apilamiento) */}
      {isOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 transition-opacity duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="faculty-advisor-title"
        >
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden bg-black text-white border border-white/25 border-t-4 border-t-builder-purple">

            {/* Botón de cierre */}
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-3 right-3 z-20 w-9 h-9 border border-white/25 text-white/70 hover:text-white hover:bg-neutral-900 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Cerrar modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Contenido con scroll */}
            <div className="p-6 sm:p-8 pt-7 sm:pt-8 overflow-y-auto">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-6">

                {/* Foto cuadrada enmarcada con línea de 1px */}
                <div className="shrink-0 w-28 h-28 sm:w-32 sm:h-32 border border-white/25 bg-neutral-900">
                  {advisor.avatar ? (
                    <img
                      src={advisor.avatar}
                      alt={advisor.name}
                      className="w-full h-full object-cover select-none"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-mono text-2xl">
                      {advisor.initials}
                    </div>
                  )}
                </div>

                {/* Títulos */}
                <div className="text-center sm:text-left flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                  <h3 id="faculty-advisor-title" className="font-mono font-normal text-2xl sm:text-3xl tracking-tight">
                    {advisor.name}
                  </h3>
                  <p className="text-xs sm:text-[13.5px] text-builder-purple leading-snug">
                    {advisor.title}
                  </p>
                  <p className="font-mono text-[11px] sm:text-xs text-white/55">
                    {advisor.faculty}
                  </p>
                </div>
              </div>

              {/* Bio y agradecimiento */}
              <div className="p-4 sm:p-5 border border-white/15 text-white/75 text-xs sm:text-sm leading-relaxed mb-6">
                <p>{advisor.bio}</p>
              </div>

              {/* Enlaces académicos y profesionales (siempre centrados) */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {ACADEMIC_LINKS.map(({ key, label, title, Icon }) => (
                  <a
                    key={key}
                    href={advisor.socials[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link inline-flex items-center gap-2 px-4 py-2.5 border border-white/70 font-mono text-xs hover:bg-neutral-900 transition-colors"
                    title={title}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                    <ExternalLink className="w-3 h-3 text-white/50 group-hover/link:text-builder-green transition-colors" />
                  </a>
                ))}
              </div>

            </div>

          </div>
        </div>,
        document.body
      )}
    </>
  );
}
