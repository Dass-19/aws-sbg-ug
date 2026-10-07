import React from 'react';
import { ExternalLink, HelpCircle } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';

export default function RedemptionHelpCard() {
  return (
    <div className="pixel-corners mt-14 sm:mt-16 max-w-4xl mx-auto p-4 sm:p-5 rounded-2xl bg-[#1c2430] border border-[#253241] shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-[#42b4ff]/40 transition-colors">
      <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#42b4ff]/15 border border-[#42b4ff]/30 flex items-center justify-center shrink-0 shadow-md shadow-[#42b4ff]/10">
          <HelpCircle className="w-5 h-5 text-[#42b4ff]" />
        </div>
        <div>
          <h4 className="text-white font-bold text-sm sm:text-base mb-0.5">
            ¿Necesitas ayuda con el canje?
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
            Únete al grupo de WhatsApp de la comunidad. Estamos para apoyarte en cada paso del proceso si tienes dudas con tu correo institucional o el canje en AWS.
          </p>
        </div>
      </div>

      {/* WhatsApp Community CTA Button */}
      <a
        href="https://chat.whatsapp.com/JcP04n8PYVkJtsconrsy0e?mode=gi_t"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 active:scale-95 transition-all group"
      >
        <WhatsAppIcon className="w-4 h-4 text-slate-950" />
        <span>Comunidad en WhatsApp</span>
        <ExternalLink className="w-3.5 h-3.5 text-slate-950/80 group-hover:translate-x-0.5 transition-transform" />
      </a>
    </div>
  );
}
