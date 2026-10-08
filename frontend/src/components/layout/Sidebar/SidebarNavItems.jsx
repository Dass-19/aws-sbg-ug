import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export default function SidebarNavItems({
  standaloneItems,
  modules,
  bottomItems = [],
  expandedModules,
  currentPath,
  onToggleModule,
  onItemClick,
}) {
  return (
    <div className="space-y-3">
      {/* Top Standalone Item (e.g. Inicio Comunidad) */}
      <div className="space-y-1">
        {standaloneItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              onClick={onItemClick}
              className={({ isActive }) =>
                `w-full group flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors duration-150 cursor-pointer text-left ${
                  isActive
                    ? 'bg-[#42b4ff]/15 text-white border border-[#42b4ff]/40 shadow-[0_0_15px_rgba(66,180,255,0.2)] font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-5 h-5 shrink-0 transition-colors text-slate-400 group-hover:text-white" />
                <span className="truncate">{item.label}</span>
              </div>
            </NavLink>
          );
        })}
      </div>

      {/* Nav Modules with Accordion */}
      {modules.map((mod) => {
        const isExpanded = !!expandedModules[mod.id];
        const hasActiveChild = mod.items.some((item) =>
          item.path === '/'
            ? currentPath === '/'
            : currentPath === item.path || currentPath.startsWith(item.path + '/')
        );
        const ModIcon = mod.icon;

        return (
          <div key={mod.id} className="space-y-1">
            {/* Accordion Trigger */}
            <button
              type="button"
              onClick={() => onToggleModule(mod.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors duration-150 cursor-pointer group text-left ${
                hasActiveChild
                  ? 'bg-[#6366f1]/15 text-white border border-[#6366f1]/30'
                  : 'text-slate-300 hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ModIcon
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    hasActiveChild ? 'text-[#818cf8]' : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                <span className="truncate">{mod.title}</span>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                  isExpanded ? 'rotate-180 text-[#42b4ff]' : ''
                }`}
              />
            </button>

            {/* Accordion Subitems */}
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
              }`}
            >
              <div className="overflow-hidden">
                <div className="pl-3.5 my-0.5 space-y-0.5 border-l border-[#253241]/80 ml-4">
                  {mod.items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.id}
                        to={item.path}
                        end={item.path === '/rewards'}
                        onClick={onItemClick}
                        className={({ isActive }) =>
                          `w-full group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors duration-150 cursor-pointer text-left ${
                            isActive
                              ? 'bg-[#42b4ff]/20 text-white font-semibold border border-[#42b4ff]/30 shadow-[0_0_10px_rgba(66,180,255,0.15)]'
                              : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                          }`
                        }
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0 transition-colors text-slate-400 group-hover:text-white" />
                          <span className="truncate">{item.label}</span>
                        </div>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Bottom Standalone Items (e.g. Contacto) */}
      {bottomItems.length > 0 && (
        <div className="space-y-1 pt-1">
          {bottomItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/contacto'}
                onClick={onItemClick}
                className={({ isActive }) =>
                  `w-full group flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors duration-150 cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#42b4ff]/15 text-white border border-[#42b4ff]/40 shadow-[0_0_15px_rgba(66,180,255,0.2)] font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                  }`
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-5 h-5 shrink-0 transition-colors text-slate-400 group-hover:text-white" />
                  <span className="truncate">{item.label}</span>
                </div>
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
