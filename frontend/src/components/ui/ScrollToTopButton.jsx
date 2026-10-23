import React from 'react';
import { ArrowUp } from 'lucide-react';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';

/**
 * ScrollToTopButton
 * Botón flotante en la esquina inferior para volver al inicio cuando se ha scrolleado considerablemente.
 * - En mobile: bottom-6 left-6
 * - En desktop: bottom-6 left-24 (para no taparse con el sidebar colapsado) o en la esquina del área de contenido
 */
export default function ScrollToTopButton() {
  const isScrolled = useScrollThreshold(380);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Volver arriba"
      title="Volver al principio"
      className={`fixed z-40 flex items-center justify-center w-11 h-11 rounded-xl bg-[#08265E] hover:bg-[#0F47AD] text-white border border-[#0F47AD]/50 shadow-lg shadow-[#08265E]/30 transition-all duration-300 ease-out cursor-pointer active:scale-95 group bottom-6 right-6 sm:right-8 ${
        isScrolled
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-5 h-5 text-white transition-transform duration-200 group-hover:-translate-y-0.5" />
    </button>
  );
}
