import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

export default function FaqItem({ faq, index, isOpen, onToggle }) {
  const { ref, isInView } = useInView({ threshold: 0.08, triggerOnce: true });
  const delayMs = (index % 8) * 50;

  const questionId = `faq-q-${index}`;
  const answerId = `faq-a-${index}`;

  return (
    <div 
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`rounded-2xl border bg-white overflow-hidden transition-all duration-500 ease-out hover:-translate-y-0.5 shadow-xs hover:shadow-md ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${
        isOpen ? 'border-[#0F47AD] ring-1 ring-[#0F47AD]/20' : 'border-slate-200 hover:border-[#0F47AD]/40'
      }`}
    >
      <button
        id={questionId}
        onClick={() => onToggle(index)}
        aria-expanded={isOpen}
        aria-controls={answerId}
        className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD] cursor-pointer group"
      >
        <span className="font-semibold text-slate-900 text-xs sm:text-sm group-hover:text-[#0F47AD] transition-colors">
          {faq.q}
        </span>
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isOpen ? 'bg-blue-50 text-[#0F47AD]' : 'bg-slate-50 text-slate-500 group-hover:text-[#0F47AD]'}`}>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-300 ${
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
          className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3.5 bg-slate-50/50 animate-in fade-in slide-in-from-top-1 duration-200"
        >
          {faq.a}
        </div>
      )}
    </div>
  );
}
