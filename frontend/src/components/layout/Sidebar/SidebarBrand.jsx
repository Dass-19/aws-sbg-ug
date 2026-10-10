import React from 'react';
import { Link } from 'react-router-dom';
import { Pin, PinOff } from 'lucide-react';
import AwsChipIcon from '@/components/icons/AwsChipIcon';
import { SidebarExpandIcon } from '@/components/icons/SidebarToggleIcons';

export default function SidebarBrand({
  isCollapsed,
  isPinned = true,
  onToggleCollapse,
  isMobile = false,
  onClose,
}) {
  return (
    <div
      className={`h-[68px] flex items-center border-b border-[#0b3687] bg-[#0F47AD] text-white transition-all duration-200 shadow-sm ${
        isCollapsed ? 'px-3 justify-center' : 'px-4 gap-3'
      }`}
    >
      {!isCollapsed ? (
        <>
          <Link
            to="/"
            className="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
            title="AWS Student Builder Group UG"
          >
            {/* AWS SBG Chip Container */}
            <div className="w-[38px] h-[38px] rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-all duration-200">
              <AwsChipIcon className="w-9 h-9 shrink-0" />
            </div>

            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[11px] text-white tracking-tight leading-tight">
                AWS Student Builder Group
              </span>
              <span className="text-[10px] font-sans text-blue-100 font-medium leading-tight whitespace-nowrap">
                Universidad de Guayaquil
              </span>
            </div>
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto w-8 h-8 flex items-center justify-center rounded-lg text-white/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              title="Cerrar menú"
              aria-label="Cerrar menú"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          ) : (
            /* Desktop Pin / Float Toggle */
            <button
              type="button"
              onClick={onToggleCollapse}
              className={`ml-auto w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-200 cursor-pointer ${
                isPinned
                  ? 'bg-white/20 text-white shadow-inner'
                  : 'text-white/60 hover:text-white hover:bg-white/15'
              }`}
              title={isPinned ? 'Desanclar barra (modo flotante con mouse)' : 'Fijar barra lateral fija'}
              aria-label={isPinned ? 'Desanclar barra lateral' : 'Fijar barra lateral'}
            >
              <Pin
                className={`w-4 h-4 transition-transform duration-200 ${
                  isPinned ? 'fill-white rotate-45' : '-rotate-45'
                }`}
              />
            </button>
          )}
        </>
      ) : (
        /* Collapsed Mode: Clean morphing logo button without card background or shadow */
        <button
          type="button"
          onClick={onToggleCollapse}
          className="relative w-10 h-10 flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer group"
          title="Desplegar barra lateral"
          aria-label="Desplegar barra lateral"
        >
          <AwsChipIcon className="w-9 h-9 group-hover:scale-0 transition-all duration-200 shrink-0" />
          <SidebarExpandIcon className="w-5 h-5 text-white absolute scale-0 group-hover:scale-100 transition-all duration-200" />
        </button>
      )}
    </div>
  );
}
