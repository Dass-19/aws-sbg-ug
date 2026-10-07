import React from 'react';
import { ExternalLink } from 'lucide-react';

export default function FooterNavList({ title, items, isExternal = false }) {
  return (
    <div className="w-full sm:w-auto shrink-0">
      <h5 className="text-white font-semibold text-xs uppercase tracking-wider h-6 flex items-center mb-3">
        {title}
      </h5>
      <ul className="space-y-1.5">
        {items.map((item) => {
          const href = item.url || item.href;
          const label = item.label || item.name;
          return (
            <li key={href}>
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="hover:text-cyan-400 transition-colors py-0.5 inline-flex items-center gap-1.5"
              >
                <span className="truncate">{label}</span>
                {isExternal && <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
