import React from 'react';
import { ExternalLink, HelpCircle } from 'lucide-react';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { useInView } from '@/hooks/useInView';

export default function RedemptionHelpCard() {
  const { ref, isInView } = useInView({ threshold: 0.15, triggerOnce: true });

  return (
    <div
      ref={ref}
      className={`mt-14 px-6 sm:px-10 py-5 bg-white border-y border-black/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all duration-700 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
        <div className="w-10 h-10 bg-builder-green text-black flex items-center justify-center shrink-0">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-mono font-normal text-black text-sm sm:text-base mb-0.5">
            ¿Necesitas ayuda con el canje?
          </h4>
          <p className="text-xs text-black/65 leading-relaxed max-w-xl">
            Únete al grupo de WhatsApp de la comunidad. Estamos para apoyarte en cada paso del proceso si tienes dudas con tu correo institucional o el canje en AWS.
          </p>
        </div>
      </div>

      {/* Botón a la comunidad de WhatsApp (texto negro sobre verde) */}
      <a
        href="https://chat.whatsapp.com/JcP04n8PYVkJtsconrsy0e?mode=gi_t"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 font-mono text-xs bg-builder-green text-black hover:bg-black hover:text-white transition-colors group cursor-pointer"
      >
        <WhatsAppIcon className="w-4 h-4" />
        <span>Comunidad en WhatsApp</span>
        <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform motion-reduce:transition-none" />
      </a>
    </div>
  );
}
