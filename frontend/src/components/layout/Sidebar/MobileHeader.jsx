import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { PixelMark } from '@/components/builder';

export default function MobileHeader({ isOpen, onToggle }) {
  const location = useLocation();
  const isRewards = location.pathname.startsWith('/rewards');

  return (
    <header className="lg:hidden sticky top-0 z-30 h-16 bg-black text-white border-b border-white/15 px-4 flex items-center justify-between select-none">
      {/* Brand Link to Home */}
      <Link to="/" className="flex items-center gap-2.5">
        <div className="w-9 h-9 flex items-center justify-center shrink-0">
          <PixelMark size={26} />
        </div>
        <div className="flex flex-col">
          <span className="font-mono text-sm text-white leading-tight">
            Student Builder Group
          </span>
          <span className="text-[9px] font-mono text-white/55 tracking-wider uppercase">
            {isRewards ? 'Student Rewards' : 'Comunidad Cloud'}
          </span>
        </div>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggle}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 active:bg-white/20 border border-white/20 text-white transition-colors cursor-pointer"
          aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {isOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
        </button>
      </div>
    </header>
  );
}
