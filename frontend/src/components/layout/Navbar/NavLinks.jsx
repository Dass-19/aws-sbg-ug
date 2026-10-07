import React from 'react';
import { NAV_LINKS } from '@/data/navigationData';

export default function NavLinks() {
  return (
    <nav className="hidden md:flex items-center gap-5 lg:gap-6">
      {NAV_LINKS.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="nav-link-item"
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
