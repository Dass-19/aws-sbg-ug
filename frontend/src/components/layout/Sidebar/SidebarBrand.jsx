import React from 'react';
import { Link } from 'react-router-dom';
import { AwsChipIcon, SidebarCollapseIcon, SidebarExpandIcon } from '@icons';

export default function SidebarBrand({ isCollapsed, onToggleCollapse }) {
  return (
    <div
      className={`h-[68px] flex items-center border-b border-[#253241] bg-[#0b0f15]/90 transition-all duration-200 ${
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
            <div className="w-[38px] h-[38px] rounded-xl bg-[#161d26] border border-[#42b4ff]/40 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(66,180,255,0.2)] group-hover:border-[#6366f1] group-hover:shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all duration-200">
              <AwsChipIcon className="w-6 h-6 text-[#42b4ff] group-hover:text-[#818cf8] transition-colors" />
            </div>

            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[15px] text-white tracking-tight leading-tight">
                AWS SBG
              </span>
              <span className="text-[11px] font-sans text-[#42b4ff] font-medium leading-tight whitespace-nowrap">
                Universidad de Guayaquil
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="ml-auto w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            title="Plegar barra lateral"
            aria-label="Plegar barra lateral"
          >
            <SidebarCollapseIcon className="w-5 h-5" />
          </button>
        </>
      ) : (
        /* Collapsed Mode: Morphing logo button */
        <button
          type="button"
          onClick={onToggleCollapse}
          className="relative w-[40px] h-[40px] rounded-xl bg-[#161d26] border border-[#42b4ff]/30 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(66,180,255,0.2)] hover:border-[#6366f1] hover:shadow-[0_0_22px_rgba(99,102,241,0.4)] transition-all duration-200 cursor-pointer group"
          title="Desplegar barra lateral"
          aria-label="Desplegar barra lateral"
        >
          <AwsChipIcon className="w-6 h-6 text-[#42b4ff] group-hover:scale-0 transition-all duration-200" />
          <SidebarExpandIcon className="w-5 h-5 text-[#818cf8] absolute scale-0 group-hover:scale-100 transition-all duration-200" />
        </button>
      )}
    </div>
  );
}
