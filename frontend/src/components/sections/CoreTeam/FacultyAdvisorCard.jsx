import React, { useState, useEffect } from 'react';
import { 
  ExternalLink, 
  X
} from 'lucide-react';
import LinkedInIcon from '@/components/icons/LinkedInIcon';
import ResearchGateIcon from '@/components/icons/ResearchGateIcon';
import GoogleScholarIcon from '@/components/icons/GoogleScholarIcon';
import { FACULTY_ADVISOR } from '@/data/teamData';

const fireConfetti = async () => {
  try {
    const confetti = (await import('canvas-confetti')).default;
    confetti({
      particleCount: 85,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#0F47AD', '#ff9900', '#25d366', '#ad5cff', '#00f2fe'],
    });
  } catch {
    // fallback if confetti fails
  }
};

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
      {/* Sleek Trigger Button */}
      <div className={className || "flex justify-center mb-4"}>
        <button
          type="button"
          onClick={handleOpen}
          className="sbg-btn-honors group"
        >
          <span className="font-semibold sm:font-bold">
            {advisor.roleBadge || 'Mención de Honor'}
          </span>
        </button>
      </div>

      {/* Modal Dialog */}
      {isOpen && (
        <div 
          className="sbg-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="faculty-advisor-title"
        >
          <div className="sbg-modal-panel max-w-2xl">
            
            {/* Absolute Close button */}
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Cerrar modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Scrollable Content */}
            <div className="p-6 sm:p-8 pt-7 sm:pt-8 overflow-y-auto">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-6">
                
                {/* Avatar */}
                <div className="shrink-0">
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-sbg-blue via-blue-700 to-aws-orange p-1 shadow-lg">
                    <div className="w-full h-full rounded-[14px] bg-white overflow-hidden flex items-center justify-center">
                      {advisor.avatar ? (
                        <img
                          src={advisor.avatar}
                          alt={advisor.name}
                          className="w-full h-full object-cover select-none"
                        />
                      ) : (
                        <div className="w-full h-full bg-white flex items-center justify-center text-sbg-blue font-extrabold text-2xl">
                          {advisor.initials}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Main Titles */}
                <div className="text-center sm:text-left flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                  <h3 id="faculty-advisor-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {advisor.name}
                  </h3>
                  <p className="text-xs sm:text-[13.5px] font-bold text-sbg-blue flex items-center justify-center sm:justify-start gap-1.5 leading-snug">
                    {advisor.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    {advisor.faculty}
                  </p>
                </div>
              </div>

              {/* Bio & Appreciation Statement */}
              <div className="relative p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-700 text-xs sm:text-sm leading-relaxed mb-6">
                <p className="font-normal text-slate-700">
                  {advisor.bio}
                </p>
              </div>

              {/* Scientific and Professional Links (Always Centered) */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {/* Google Scholar */}
                <a
                  href={advisor.socials.scholar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sbg-academic-badge hover:bg-blue-50/50 hover:border-[#4285F4]/60 hover:text-[#4285F4] group/link"
                  title="Ver publicaciones y citas en Google Scholar"
                >
                  <GoogleScholarIcon className="w-4 h-4 text-[#4285F4] group-hover/link:scale-110 transition-transform" />
                  <span>Google Scholar</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover/link:text-[#4285F4] group-hover/link:translate-x-0.5 transition-all" />
                </a>

                {/* ResearchGate */}
                <a
                  href={advisor.socials.researchgate}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sbg-academic-badge hover:bg-emerald-50/50 hover:border-[#00CCBB]/60 hover:text-[#008f83] group/link"
                  title="Ver perfil científico e investigaciones en ResearchGate"
                >
                  <ResearchGateIcon className="w-4 h-4 text-[#00CCBB] group-hover/link:scale-110 transition-transform" />
                  <span>ResearchGate</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover/link:text-[#008f83] group-hover/link:translate-x-0.5 transition-all" />
                </a>

                {/* LinkedIn */}
                <a
                  href={advisor.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sbg-academic-badge hover:bg-blue-50/50 hover:border-[#0A66C2]/60 hover:text-[#0A66C2] group/link"
                  title="Conectar en LinkedIn"
                >
                  <LinkedInIcon className="w-4 h-4 text-[#0A66C2] group-hover/link:scale-110 transition-transform" />
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover/link:text-[#0A66C2] group-hover/link:translate-x-0.5 transition-all" />
                </a>
              </div>

            </div>

          </div>
        </div>
      )}
    </>
  );
}
