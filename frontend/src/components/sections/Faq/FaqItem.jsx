import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

export default function FaqItem({ faq, index, isOpen, onToggle }) {
  const { ref, isInView } = useInView({ threshold: 0.08, triggerOnce: true });
  const delayMs = (index % 8) * 50;

  const questionId = `faq-q-${index}`;
  const answerId = `faq-a-${index}`;

  return (
    // Celda blanca; abierta lleva un marcador verde a la izquierda (sección Rewards).
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`bg-white border-l-4 transition-all duration-500 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${isOpen ? 'border-builder-green' : 'border-transparent'}`}
    >
      <button
        id={questionId}
        onClick={() => onToggle(index)}
        aria-expanded={isOpen}
        aria-controls={answerId}
        className="w-full text-left px-4 sm:px-10 py-4 sm:py-5 flex items-center justify-between gap-4 hover:bg-builder-paper transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black cursor-pointer group"
      >
        <span className="font-mono text-black text-xs sm:text-sm leading-snug">
          <span className="text-black/40 mr-2" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          {faq.q}
        </span>
        <div className={`w-7 h-7 flex items-center justify-center shrink-0 border transition-colors ${isOpen ? 'bg-black border-black text-white' : 'border-black/20 text-black group-hover:border-black'}`}>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-300 motion-reduce:transition-none ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>
      {isOpen && (
        <div
          id={answerId}
          role="region"
          aria-labelledby={questionId}
          className="px-4 sm:px-10 pb-5 text-xs sm:text-sm text-black/70 leading-relaxed border-t border-black/10 pt-3.5 animate-in fade-in slide-in-from-top-1 duration-200"
        >
          {faq.a}
        </div>
      )}
    </div>
  );
}
