import React from 'react';
import { ExternalLink } from 'lucide-react';

export default function VerificationCtaCard() {
  return (
    <div className="pixel-corners bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-center items-center text-center shadow-lg">
      <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-[#0F47AD] flex items-center justify-center mb-2.5 shadow-xs">
        <ExternalLink className="w-4 h-4" />
      </div>
      <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1.5">
        ¿Te ayudamos a dar el primer paso?
      </h3>
      <p className="text-xs text-slate-600 mb-3.5 max-w-xs leading-relaxed">
        Llenar la solicitud toma solo un par de minutos. La verificación suele tomar minutos; si SheerID pide documentos, de 24 a 48 horas. Si tienes cualquier duda, cuentas con el apoyo del grupo.
      </p>
      <a
        href="https://builder.aws.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2 bg-[#0F47AD] hover:bg-[#0c398a] text-white font-bold text-xs rounded-xl transition-colors active:scale-95 shadow-md"
      >
        Comenzar Verificación Ahora
      </a>
    </div>
  );
}
