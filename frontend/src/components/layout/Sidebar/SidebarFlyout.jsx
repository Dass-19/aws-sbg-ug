import React from 'react';
import { NavLink } from 'react-router-dom';

export default function SidebarFlyout({
  module,
  onClose,
}) {
  if (!module) return null;

  return (
    <div className="absolute left-[calc(100%+10px)] top-0 z-50 w-64 rounded-2xl bg-[#0b0f15]/95 backdrop-blur-2xl border border-[#253241] shadow-[0_12px_40px_rgba(0,0,0,0.8),0_0_25px_rgba(66,180,255,0.15)] p-2.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
      {/* Module Title Header */}
      <div className="px-2.5 py-1.5 border-b border-[#253241]/80 mb-1 flex items-center justify-between">
        <span className="text-[11px] font-mono uppercase tracking-wider text-[#42b4ff] font-bold">
          {module.title}
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1] animate-pulse" />
      </div>

      {/* Subitems */}
      {module.items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/rewards'}
            onClick={onClose}
            className={({ isActive }) =>
              `w-full group flex items-center justify-between px-3 py-2 rounded-xl text-[12.5px] font-medium transition-colors duration-150 cursor-pointer text-left ${
                isActive
                  ? 'bg-[#42b4ff]/15 text-white border border-[#42b4ff]/30 shadow-[0_0_12px_rgba(66,180,255,0.2)] font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-[17px] h-[17px] shrink-0 transition-colors text-slate-400 group-hover:text-white" />
              <span className="truncate">{item.label}</span>
            </div>
          </NavLink>
        );
      })}
    </div>
  );
}
