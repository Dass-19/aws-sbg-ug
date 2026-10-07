import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import NavBrand from './NavBrand';
import NavLinks from './NavLinks';
import NavCta from './NavCta';
import MobileMenu from './MobileMenu';

export default function Navbar() {
  const isScrolled = useScrollThreshold(20);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#161d26]/95 backdrop-blur-md border-b border-[#253241] shadow-xl shadow-black/40 py-2 sm:py-2.5'
          : 'bg-[#161d26]/80 backdrop-blur-sm border-b border-[#253241]/60 py-2.5 sm:py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand */}
        <NavBrand />

        {/* Navigation Links */}
        <NavLinks />

        {/* CTA Button */}
        <NavCta />

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg bg-[#161d26] border border-[#253241] text-slate-300 hover:text-white hover:border-[#42b4ff]/40"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
}
