import React from 'react';

/**
 * Accessible Skip Link for keyboard and screen-reader users.
 * Invisible by default (sr-only), appears at the top on Tab focus.
 */
export default function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-cyan-400 focus:text-slate-950 focus:font-bold focus:text-xs focus:sm:text-sm focus:rounded-xl focus:shadow-2xl focus:shadow-cyan-500/50 focus:ring-2 focus:ring-white transition-all"
    >
      Saltar al contenido principal
    </a>
  );
}
