import React from 'react';
import { ExternalLink, HelpCircle } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';

export default function RedemptionHelpCard() {
  return (
    <div className="pixel-corners mt-20 sm:mt-24 p-6 sm:p-8 rounded-2xl bg-[#1c2430] border border-[#253241] shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-[#42b4ff]/40 transition-colors">
      <div className="flex items-start sm:items-center gap-4 sm:gap-5 flex-1 min-w-0">
        <div className="w-12 h-12 rounded-xl bg-[#42b4ff]/15 border border-[#42b4ff]/30 flex items-center justify-center shrink-0 shadow-md shadow-[#42b4ff]/10">
          <HelpCircle className="w-6 h-6 text-[#42b4ff]" />
        </div>
        <div>
          <h4 className="text-white font-bold text-base sm:text-lg mb-1">
            ¿Necesitas ayuda con el canje?
          </h4>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            Únete al grupo de WhatsApp de la comunidad. Estamos para apoyarte en cada paso del proceso si tienes dudas con tu correo institucional o el canje en AWS.
          </p>
        </div>
      </div>

      {/* WhatsApp Community CTA Button */}
      <a
        href="https://chat.whatsapp.com/JcP04n8PYVkJtsconrsy0e?mode=gi_t"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 active:scale-95 transition-all group"
      >
        <WhatsAppIcon className="w-4 h-4 text-slate-950" />
        <span>Comunidad en WhatsApp</span>
        <ExternalLink className="w-3.5 h-3.5 text-slate-950/80 group-hover:translate-x-0.5 transition-transform" />
      </a>
    </div>
  );
}
