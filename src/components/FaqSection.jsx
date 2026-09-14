import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(null);

  const faqs = [
    {
      q: '¿Cualquier estudiante de la Universidad de Guayaquil puede participar?',
      a: '¡Totalmente! Si estás matriculado en cualquier facultad o carrera de la Universidad de Guayaquil, eres elegible. En el grupo te acompañamos para que aproveches este beneficio al máximo.',
    },
    {
      q: '¿Nos van a pedir tarjeta de crédito en algún momento?',
      a: 'Para nada. Tanto la cuenta de AWS Builder ID como la verificación en SheerID y el acceso a Skill Builder Premium son 100% gratuitos y no requieren tarjeta de crédito ni ningún método de pago.',
    },
    {
      q: '¿Qué hago si SheerID no reconoce mi correo institucional al instante?',
      a: 'No te preocupes. Te recomendamos subir una foto nítida de tu certificado de matrícula vigente, comprobante de arancel o carnet universitario estudiantil donde se vea tu nombre y la institución. En el grupo a varios nos funcionó así de manera rápida.',
    },
    {
      q: '¿Cómo se van entregando las recompensas y créditos?',
      a: 'Te lo explicamos en etapas muy claras: 1) Apenas verificas en SheerID y llenas tu perfil (foto + About), recibes tu recompensa de bienvenida: 12 meses de AWS Skill Builder Premium ($449 USD de valor). 2) Al participar en la comunidad vas sumando badges: a los 7 badges recibes $10 USD en créditos; a los 14 badges otros $20 USD ($30 USD acumulados); y a los 21 badges te otorgan tu voucher oficial del 100% para tu examen Foundational ($100 USD).',
    },
    {
      q: '¿El voucher cubre el 100% del costo del examen de certificación?',
      a: 'Sí, el voucher que otorga AWS cubre el 100% del costo ($100 USD) del examen oficial ante Pearson VUE para certificaciones Foundational como AWS Certified Cloud Practitioner.',
    },
    {
      q: '¿Puedo estudiar y hacer las prácticas a mi propio ritmo?',
      a: '¡Por supuesto! Todo el contenido de Skill Builder es autodidacta (on-demand). Puedes conectarte a cualquier hora, organizar tus horarios y sumarte a las dinámicas de estudio que realizamos en el grupo.',
    },
  ];

  const toggleFaq = (idx) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-14 sm:py-20 bg-gradient-to-b from-[#0a1020] via-[#0c1428] to-[#03050a] relative overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-cyan-500/[0.03] blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            FAQ
          </h2>
          <p className="mt-2 text-slate-400 text-xs sm:text-sm">
            Reunimos las respuestas a las dudas más comunes que nos hacen los compañeros al iniciar su verificación.
          </p>
        </div>

        {/* Accordion list */}
        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left p-4 sm:p-4.5 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
                >
                  <span className="font-semibold text-white text-xs sm:text-sm">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 pt-2.5">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
