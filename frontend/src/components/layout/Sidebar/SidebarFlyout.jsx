import React from 'react';
import { NavLink } from 'react-router-dom';

export default function SidebarFlyout({
  module,
  onClose,
}) {
  if (!module) return null;

  return (
    <div className="absolute left-[calc(100%+10px)] top-0 z-50 w-64 bg-black border border-white/15 shadow-2xl p-2.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
      {/* Module Title Header */}
      <div className="px-2.5 py-1.5 border-b border-white/15 mb-1 flex items-center justify-between">
        <span className="text-[11px] font-mono uppercase tracking-wider text-white/60">
          {module.title}
        </span>
        <span className="w-1.5 h-1.5 bg-builder-green animate-pulse" />
      </div>

      {/* Subitems */}
      {module.items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/rewards' || item.path === '/hackathon'}
            onClick={onClose}
            className={({ isActive }) =>
              `w-full group flex items-center justify-between px-3 py-2 text-[12.5px] font-medium transition-colors duration-150 cursor-pointer text-left ${
                isActive
                  ? 'bg-white text-black font-semibold'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-[17px] h-[17px] shrink-0 transition-colors text-inherit" />
              <span className="truncate">{item.label}</span>
            </div>
          </NavLink>
        );
      })}
    </div>
  );
}