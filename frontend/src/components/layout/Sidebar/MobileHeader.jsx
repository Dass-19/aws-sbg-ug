import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import AwsChipIcon from '@/components/icons/AwsChipIcon';

export default function MobileHeader({ isOpen, onToggle }) {
  const location = useLocation();
  const isRewards = location.pathname.startsWith('/rewards');

  return (
    <header className="lg:hidden sticky top-0 z-30 h-16 bg-[#0F47AD] text-white border-b border-[#0b3687] px-4 flex items-center justify-between select-none shadow-md">
      {/* Brand Link to Home */}
      <Link to="/" className="flex items-center gap-2.5">
        <div className="w-9 h-9 flex items-center justify-center shrink-0">
          <AwsChipIcon className="w-9 h-9 shrink-0" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-sm text-white tracking-tight leading-tight">
            AWS SBG UG
          </span>
          <span className="text-[9px] font-mono text-blue-100 tracking-wider uppercase font-semibold">
            {isRewards ? 'Student Rewards' : 'Comunidad Cloud'}
          </span>
        </div>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggle}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 border border-white/20 text-white transition-all cursor-pointer shadow-xs"
          aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {isOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
        </button>
      </div>
    </header>
  );
}
