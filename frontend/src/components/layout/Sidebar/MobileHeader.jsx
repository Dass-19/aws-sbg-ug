import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AwsChipIcon } from '@icons';

export default function MobileHeader({ isOpen, onToggle }) {
  const location = useLocation();
  const isRewards = location.pathname.startsWith('/rewards');

  return (
    <header className="lg:hidden sticky top-0 z-30 h-16 bg-[#0b0f15]/90 backdrop-blur-xl border-b border-[#253241] px-4 flex items-center justify-between select-none">
      {/* Brand Link to Home */}
      <Link to="/" className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[#161d26] border border-[#42b4ff]/40 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(66,180,255,0.2)]">
          <AwsChipIcon className="w-5 h-5 text-[#42b4ff]" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-sm text-white tracking-tight leading-tight">
            AWS SBG UG
          </span>
          <span className="text-[9px] font-mono text-[#42b4ff] tracking-wider uppercase font-semibold">
            {isRewards ? 'Student Rewards' : 'Portal Comunidad'}
          </span>
        </div>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Link
          to={isRewards ? '/' : '/rewards'}
          className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-[#6366f1]/20 text-[#818cf8] border border-[#6366f1]/30 hover:bg-[#6366f1]/30 transition-colors"
        >
          {isRewards ? '👥 Comunidad' : '🎁 Recompensas'}
        </Link>

        <button
          type="button"
          onClick={onToggle}
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#161d26] border border-[#253241] text-slate-300 hover:text-white transition-colors cursor-pointer"
          aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {isOpen ? <X className="w-5 h-5 text-[#42b4ff]" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
}
