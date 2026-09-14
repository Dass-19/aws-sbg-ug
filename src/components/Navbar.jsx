import React, { useState, useEffect } from 'react';
import { ExternalLink, Menu, X, Sparkles, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Beneficios', href: '#beneficios' },
    { label: 'Paso a Paso', href: '#paso-a-paso' },
    { label: 'Tu Checklist', href: '#tracker' },
    { label: 'Cursos Recomendados', href: '#recomendaciones' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#080d1a]/95 backdrop-blur-md border-b border-slate-800/80 shadow-lg shadow-black/30 py-2 sm:py-2.5'
          : 'bg-[#070b14]/75 backdrop-blur-sm border-b border-slate-800/30 py-2 sm:py-2.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo and Brand */}
        <a href="#" className="flex items-center gap-2.5 group">
          <div className="relative">
            <img
              src="/images/aws_ug_chip.svg"
              alt="AWS UG Logo"
              className="w-8 h-8 rounded-lg object-contain bg-slate-900/80 p-1 border border-cyan-500/40 shadow-sm shadow-cyan-500/20 group-hover:scale-105 transition-transform"
            />
            <div className="absolute -inset-1 bg-cyan-500/20 rounded-lg blur-sm -z-10 group-hover:bg-cyan-500/40 transition-all" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-white text-sm sm:text-base leading-tight block">
              AWS Student Builder Group
            </span>
            <p className="text-[11px] text-slate-400 font-mono hidden sm:block leading-none mt-0.5">
              Universidad de Guayaquil
            </p>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs sm:text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* CTA Button */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://builder.aws.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 px-3.5 py-1.5 rounded-lg transition-all shadow-md shadow-cyan-500/20 hover:shadow-cyan-500/40 active:scale-95"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verificarme</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0a0f1f]/95 backdrop-blur-xl border-b border-slate-800 px-5 py-4 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-medium text-slate-200 hover:text-cyan-400"
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://builder.aws.com/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full flex items-center justify-center gap-2 text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 px-4 py-2.5 rounded-xl shadow-md"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verificarme en Builder Center</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </header>
  );
}
