import React from 'react';
import { ExternalLink, HelpCircle } from 'lucide-react';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { useInView } from '@/hooks/useInView';

export default function RedemptionHelpCard() {
  const { ref, isInView } = useInView({ threshold: 0.15, triggerOnce: true });

  return (
    <div 
      ref={ref}
      className={`pixel-corners mt-14 sm:mt-16 max-w-4xl mx-auto p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-[#0F47AD]/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-[#0F47AD]/40 transition-all duration-700 ease-out hover:-translate-y-1 ${
        isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
          <HelpCircle className="w-5 h-5 text-[#0F47AD]" />
        </div>
        <div>
          <h4 className="text-slate-900 font-bold text-sm sm:text-base mb-0.5">
            ¿Necesitas ayuda con el canje?
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
            Únete al grupo de WhatsApp de la comunidad. Estamos para apoyarte en cada paso del proceso si tienes dudas con tu correo institucional o el canje en AWS.
          </p>
        </div>
      </div>

      {/* WhatsApp Community CTA Button */}
      <a
        href="https://chat.whatsapp.com/JcP04n8PYVkJtsconrsy0e?mode=gi_t"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-sbg-green hover:bg-[#33eb9b] text-sbg-onAccent active:scale-95 transition-all shadow-sm hover:shadow-md hover:scale-[1.02] group cursor-pointer"
      >
        <WhatsAppIcon className="w-4 h-4 text-slate-950 group-hover:rotate-12 transition-transform duration-300" />
        <span>Comunidad en WhatsApp</span>
        <ExternalLink className="w-3.5 h-3.5 text-slate-950/80 group-hover:translate-x-0.5 transition-transform" />
      </a>
    </div>
  );
}
