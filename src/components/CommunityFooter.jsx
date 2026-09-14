import React, { useState, useEffect } from 'react';
import { ExternalLink, Heart, Shield, Terminal, ArrowUp } from 'lucide-react';

export default function CommunityFooter() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 350);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
              <img
                src="/images/aws_ug_chip.svg"
                alt="UG AWS Builder Group"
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
              <a
                href="https://www.meetup.com/es-es/aws-cloud-club-at-universidad-de-guayaquil/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800/90 hover:border-red-500/40 text-slate-300 hover:text-white transition-all shadow-sm"
              >
                <div className="w-5 h-5 rounded-md bg-red-500/10 text-[#f64060] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.468 9.387c-.328-1.531-1.391-2.222-2.73-2.115-1.127.09-2.025.753-2.502 1.742-.365-.794-1.123-1.458-2.046-1.636-1.536-.297-2.909.525-3.321 2.059-.446 1.662.06 3.19 1.139 4.382.724.8 1.688 1.34 2.684 1.838 1.196.598 2.457 1.076 3.738 1.488.223.072.456.126.687.165.419.071.748-.216.711-.639-.089-1.026-.062-2.063-.075-3.095-.015-1.189-.12-2.373-.804-3.418-.112-.172-.257-.319-.482-.771zm-9.356 2.375c.196-.948.868-1.534 1.733-1.516.892.019 1.46.643 1.503 1.577.042.923-.526 1.636-1.42 1.682-.937.048-1.644-.667-1.816-1.743z" />
                  </svg>
                </div>
                <span className="font-medium text-xs text-slate-200 group-hover:text-red-400 transition-colors truncate">Meetup</span>
              </a>

              <a
                href="https://www.linkedin.com/company/aws-sbg-at-universidad-de-guayaquil"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800/90 hover:border-blue-500/40 text-slate-300 hover:text-white transition-all shadow-sm"
              >
                <div className="w-5 h-5 rounded-md bg-blue-500/10 text-[#0a66c2] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45c-.89 0-1.61.72-1.61 1.61 0 .88.72 1.6 1.61 1.6.88 0 1.6-.72 1.6-1.6 0-.89-.72-1.61-1.6-1.61Z" />
                  </svg>
                </div>
                <span className="font-medium text-xs text-slate-200 group-hover:text-blue-400 transition-colors truncate">LinkedIn</span>
              </a>

              <a
                href="https://www.instagram.com/aws_sbg_ug/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800/90 hover:border-pink-500/40 text-slate-300 hover:text-white transition-all shadow-sm"
              >
                <div className="w-5 h-5 rounded-md bg-pink-500/10 text-[#e1306c] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </div>
                <span className="font-medium text-xs text-slate-200 group-hover:text-pink-400 transition-colors truncate">Instagram</span>
              </a>

              <a
                href="https://www.tiktok.com/@aws_sbg_ug"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800/90 hover:border-cyan-400/40 text-slate-300 hover:text-white transition-all shadow-sm"
              >
                <div className="w-5 h-5 rounded-md bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-1.01-.02 2.92.02 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 2.85 3.48 2.63 1.5-.1 2.79-1.25 2.96-2.73.07-1.42.04-2.84.04-4.26V.02h-.7z" />
                  </svg>
                </div>
                <span className="font-medium text-xs text-slate-200 group-hover:text-cyan-400 transition-colors truncate">TikTok</span>
              </a>
            </div>
          </div>

          {/* Col 3: Enlaces Oficiales AWS */}
          <div className="w-full sm:w-auto shrink-0">
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider h-6 flex items-center mb-3">
              Enlaces Oficiales
            </h5>
            <ul className="space-y-1.5">
              <li>
                <a
                  href="https://builder.aws.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors py-0.5"
                >
                  <span className="truncate">Student Rewards en Builder Center</span>
                  <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://skillbuilder.aws"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors py-0.5"
                >
                  <span className="truncate">AWS Skill Builder</span>
                  <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://aws.amazon.com/certification/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors py-0.5"
                >
                  <span className="truncate">Certificaciones AWS</span>
                  <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://aws.amazon.com/developer/community/students/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors py-0.5"
                >
                  <span className="truncate">AWS for Students</span>
                  <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Navegación Rápida */}
          <div className="w-full sm:w-auto shrink-0">
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider h-6 flex items-center mb-3">
              Explora la Guía
            </h5>
            <ul className="space-y-1.5">
              <li>
                <a href="#beneficios" className="hover:text-cyan-400 transition-colors py-0.5 inline-block">
                  Beneficios y Premios
                </a>
              </li>
              <li>
                <a href="#paso-a-paso" className="hover:text-cyan-400 transition-colors py-0.5 inline-block">
                  Paso a Paso de Verificación
                </a>
              </li>
              <li>
                <a href="#tracker" className="hover:text-cyan-400 transition-colors py-0.5 inline-block">
                  Tu Checklist de Avance
                </a>
              </li>
              <li>
                <a href="#recomendaciones" className="hover:text-cyan-400 transition-colors py-0.5 inline-block">
                  Cursos que te Recomendamos
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-cyan-400 transition-colors py-0.5 inline-block">
                  FAQ
                </a>
              </li>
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
