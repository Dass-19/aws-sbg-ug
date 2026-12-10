import React, { useState } from 'react';
import { FAQS } from '@/data/faqData';
import FaqItem from './FaqItem';

// Cuerpo de la zona clara: el título vive en el PageHero de FaqPage.
export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(null);

  const toggleFaq = (idx) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="pt-10 sm:pt-14 pb-14">
      {/* Acordeón separado para dejar ver los servicios AWS del fondo */}
      <div className="grid grid-cols-1 gap-4 px-4 sm:px-6 [&>*]:border [&>*]:border-black/15 [&>*]:bg-white/90">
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

      <p className="mt-6 px-6 sm:px-10 font-mono text-xs text-black/55">
        Basado en la{' '}
        <a
          href="https://builder.aws.com/faq#student-rewards"
          target="_blank"
          rel="noopener noreferrer"
          className="text-black underline underline-offset-4 hover:no-underline"
        >
          FAQ oficial de AWS Builder Center
        </a>
        .
      </p>
    </section>
  );
}
