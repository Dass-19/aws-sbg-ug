import React from 'react';
import { NavLink } from 'react-router-dom';

export default function SidebarFlyout({
  module,
  onClose,
}) {
  if (!module) return null;

  return (
    <div className="absolute left-[calc(100%+10px)] top-0 z-50 w-64 rounded-2xl bg-white border border-slate-200 shadow-[0_12px_40px_rgba(0,0,0,0.12)] p-2.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
      {/* Module Title Header */}
      <div className="px-2.5 py-1.5 border-b border-slate-200 mb-1 flex items-center justify-between bg-blue-50/70 rounded-lg">
        <span className="text-[11px] font-mono uppercase tracking-wider text-[#0F47AD] font-bold">
          {module.title}
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#0F47AD] animate-pulse" />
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
              `w-full group flex items-center justify-between px-3 py-2 rounded-xl text-[12.5px] font-medium transition-colors duration-150 cursor-pointer text-left ${
                isActive
                  ? 'bg-[#08265E] hover:bg-[#051a42] text-white font-semibold shadow-xs'
                  : 'text-slate-700 hover:text-[#08265E] hover:bg-slate-100'
              }`
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-[17px] h-[17px] shrink-0 transition-colors text-inherit" />
              <span className="truncate">{item.label}</span>
            </div>

            {(item.roleRequired === 'judge' || item.roleRequired === 'organizer' || item.roleRequired === 'admin') && (
              <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider bg-slate-200/70 text-slate-700 shrink-0">
                {item.roleRequired === 'judge' ? 'Jurado' : 'Staff'}
              </span>
            )}
          </NavLink>
        );
      })}
    </div>
  );
}