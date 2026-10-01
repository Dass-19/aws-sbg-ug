import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

export default function NavCta() {
  return (
    <div className="hidden sm:flex items-center gap-3">
      <a
        href="https://builder.aws.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="nav-cta-button flex items-center gap-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded-lg transition-all shadow-md shadow-cyan-500/20 hover:shadow-cyan-500/40 active:scale-95"
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>Verificarme</span>
        <ExternalLink className="w-3 h-3 opacity-70" />
      </a>
    </div>
  );
}
