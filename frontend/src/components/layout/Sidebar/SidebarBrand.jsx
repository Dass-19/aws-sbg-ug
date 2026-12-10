import React from 'react';
import { Link } from 'react-router-dom';
import { Pin, PinOff } from 'lucide-react';
import { PixelMark } from '@/components/builder';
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
      className={`h-[68px] flex items-center border-b border-white/15 bg-transparent text-white transition-all duration-200 ${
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
            <div className="w-[38px] h-[38px] flex items-center justify-center shrink-0 group-hover:scale-105 transition-all duration-200">
              <PixelMark size={28} />
            </div>

            <div className="flex flex-col min-w-0">
              <span className="font-mono text-[10px] tracking-tight text-white leading-tight whitespace-nowrap" title="AWS Student Builder Group">
                AWS Student Builder Group
              </span>
              <span className="text-[10px] font-mono text-white/55 leading-tight whitespace-nowrap">
                Universidad de Guayaquil
              </span>
            </div>
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto w-8 h-8 flex items-center justify-center text-white/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
              className={`ml-auto w-8 h-8 flex items-center justify-center border transition-all duration-200 cursor-pointer ${
                isPinned
                  ? 'bg-white/10 text-white border-white/30 hover:bg-white/15'
                  : 'text-white/55 border-white/15 hover:text-white hover:bg-white/10 hover:border-white/30'
              }`}
              title={isPinned ? 'Desanclar barra (modo flotante con mouse)' : 'Fijar barra lateral fija'}
              aria-label={isPinned ? 'Desanclar barra lateral' : 'Fijar barra lateral'}
            >
              <Pin
                className={`w-4 h-4 transition-transform duration-200 ${
                  isPinned ? 'fill-current rotate-45' : '-rotate-45'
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
          <span className="group-hover:scale-0 transition-all duration-200 shrink-0"><PixelMark size={26} /></span>
          <SidebarExpandIcon className="w-5 h-5 text-white absolute scale-0 group-hover:scale-100 transition-all duration-200" />
        </button>
      )}
    </div>
  );
}
