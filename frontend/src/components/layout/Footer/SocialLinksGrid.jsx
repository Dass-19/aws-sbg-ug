import React from 'react';
import { SOCIAL_LINKS } from '@/data/socialData';

export default function SocialLinksGrid() {
  return (
    <div className="grid grid-cols-3 gap-2">
      {SOCIAL_LINKS.map((social) => (
        <a
          key={social.name}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2.5 p-2 rounded-lg bg-[#161d26] hover:bg-[#1c2430] border border-[#253241] hover:border-[#42b4ff]/40 text-slate-300 hover:text-white transition-all shadow-sm"
        >
          <div className="w-5 h-5 rounded-md bg-[#42b4ff]/10 text-[#42b4ff] border border-[#42b4ff]/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <social.icon className="w-3 h-3" />
          </div>
          <span className="font-medium text-xs text-slate-200 group-hover:text-[#42b4ff] transition-colors truncate">
            {social.name}
          </span>
        </a>
      ))}
    </div>
  );
}
