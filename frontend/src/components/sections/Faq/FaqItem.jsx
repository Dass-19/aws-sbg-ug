import React from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqItem({ faq, index, isOpen, onToggle }) {
  const questionId = `faq-q-${index}`;
  const answerId = `faq-a-${index}`;

  return (
    <div className="rounded-2xl border border-[#253241] bg-[#161d26] overflow-hidden transition-all duration-200 hover:border-[#42b4ff]/40">
      <button
        id={questionId}
        onClick={() => onToggle(index)}
        aria-expanded={isOpen}
        aria-controls={answerId}
        className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#1c2430] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42b4ff] cursor-pointer"
      >
        <span className="font-semibold text-white text-xs sm:text-sm">
          {faq.q}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#42b4ff] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      {isOpen && (
        <div
          id={answerId}
          role="region"
          aria-labelledby={questionId}
          className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-[#253241] pt-3.5 bg-[#121820]"
        >
          {faq.a}
        </div>
      )}
    </div>
  );
}
