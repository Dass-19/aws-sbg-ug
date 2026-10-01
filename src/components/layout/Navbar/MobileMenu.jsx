import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { NAV_LINKS } from '@/data/navigationData';

export default function MobileMenu({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="md:hidden bg-[#161d26]/95 backdrop-blur-xl border-b border-[#253241] px-5 py-4 space-y-3">
      {NAV_LINKS.map((link) => (
        <a
          key={link.href}
          href={link.href}
          onClick={onClose}
          className="block py-2 text-base font-medium text-slate-200 hover:text-[#42b4ff]"
        >
          {link.label}
        </a>
      ))}
      <a
        href="https://builder.aws.com/"
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className="w-full flex items-center justify-center gap-2 text-sm font-bold bg-gradient-to-r from-[#42b4ff] to-[#008be3] text-[#0b0f15] px-4 py-2.5 rounded-xl shadow-md shadow-[#42b4ff]/20"
      >
        <ShieldCheck className="w-4 h-4" />
        <span>Verificarme en Builder Center</span>
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}
