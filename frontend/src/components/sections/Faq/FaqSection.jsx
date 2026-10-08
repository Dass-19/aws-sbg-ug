import React, { useState } from 'react';
import { SectionHeader } from '@/components/ui';
import { FAQS } from '@/data/faqData';
import FaqItem from './FaqItem';

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(null);

  const toggleFaq = (idx) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-6 sm:py-10 bg-gradient-to-b from-[#0a0e17]/70 via-[#131a29]/70 to-[#080c14]/70 relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-1/4 -right-10 w-[500px] h-[350px] bg-blue-600/15 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 -left-10 w-[450px] h-[350px] bg-cyan-500/15 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <SectionHeader
          badge="Preguntas Frecuentes"
          code={{ lang: 'python', line: "if tienes_dudas: preguntar()" }}
          title="FAQ"
          subtitle="Reunimos las respuestas a las dudas más comunes que nos hacen los compañeros al iniciar su verificación."
        />

        {/* Accordion list */}
        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <FaqItem
              key={idx}
              faq={faq}
              index={idx}
              isOpen={openIdx === idx}
              onToggle={toggleFaq}
            />
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Basado en la{' '}
          <a
            href="https://builder.aws.com/faq#student-rewards"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#42b4ff] hover:text-[#60c3ff] underline underline-offset-2"
          >
            FAQ oficial de AWS Builder Center
          </a>
          .
        </p>
      </div>
    </section>
  );
}
