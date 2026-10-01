import React from 'react';
import { ExternalLink } from 'lucide-react';

export default function VerificationCtaCard() {
  return (
    <div className="pixel-corners bg-gradient-to-br from-[#161d26] to-[#1c2633] border border-[#42b4ff]/40 rounded-2xl p-4 sm:p-5 flex flex-col justify-center items-center text-center shadow-xl">
      <div className="w-9 h-9 rounded-xl bg-[#42b4ff]/15 border border-[#42b4ff]/30 text-[#42b4ff] flex items-center justify-center mb-2.5 shadow-sm">
        <ExternalLink className="w-4 h-4" />
      </div>
      <h3 className="text-sm sm:text-base font-bold text-white mb-1.5">
        ¿Te ayudamos a dar el primer paso?
      </h3>
      <p className="text-xs text-slate-300 mb-3.5 max-w-xs leading-relaxed">
        Llenar la solicitud toma solo un par de minutos. La verificación suele tomar minutos; si SheerID pide documentos, de 24 a 48 horas. Si tienes cualquier duda, cuentas con el apoyo del grupo.
      </p>
      <a
        href="https://builder.aws.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2 bg-gradient-to-r from-[#42b4ff] to-[#008be3] hover:from-[#60c3ff] hover:to-[#1a9cf0] text-[#0b0f15] font-bold text-xs rounded-xl shadow-lg shadow-[#42b4ff]/25 transition-all active:scale-95"
      >
        Comenzar Verificación Ahora
      </a>
    </div>
  );
}
