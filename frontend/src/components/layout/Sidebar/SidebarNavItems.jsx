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
  onModuleHover,
  onCollapseAll,
  onItemClick,
}) {
  return (
    <div className="space-y-3">
      {/* Top Standalone Item (e.g. Inicio Comunidad) */}
      <div
        className="space-y-1"
        onMouseEnter={() => {
          if (onCollapseAll) onCollapseAll();
        }}
      >
        {standaloneItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              onClick={onItemClick}
              className={({ isActive }) =>
                `w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 cursor-pointer text-left border ${
                  isActive
                    ? 'bg-[#08265E] hover:bg-[#051a42] text-white font-bold border-[#08265E] shadow-md shadow-[#08265E]/20'
                    : 'bg-white text-slate-700 hover:text-[#08265E] hover:bg-slate-100 hover:border-slate-300 border-slate-200 shadow-2xs'
                }`
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-5 h-5 shrink-0 transition-colors text-inherit" />
                <span className="truncate">{item.label}</span>
              </div>
            </NavLink>
          );
        })}
      </div>

      {/* Nav Modules with Accordion (Interleaved Blue Ribbons) */}
      {modules.map((mod, modIdx) => {
        const isExpanded = !!expandedModules[mod.id];
        const hasActiveChild = mod.items.some((item) =>
          item.path === '/'
            ? currentPath === '/'
            : currentPath === item.path || currentPath.startsWith(item.path + '/')
        );
        const ModIcon = mod.icon;

        return (
          <div
            key={mod.id}
            className="space-y-1"
            onMouseEnter={() => {
              if (onModuleHover) onModuleHover(mod.id);
            }}
          >
            {/* Accordion Trigger in UG Blue */}
            <button
              type="button"
              onClick={() => onToggleModule(mod.id)}
              aria-expanded={isExpanded}
              aria-controls={`module-menu-${mod.id}`}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-bold transition-colors duration-250 cursor-pointer group text-left border ${
                hasActiveChild
                  ? 'bg-sbg-blue text-white border-[#0b3687] shadow-md shadow-sbg-blue/20'
                  : 'bg-sbg-blue/95 text-white hover:bg-sbg-blue border-[#0b3687] shadow-xs'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ModIcon className="w-5 h-5 shrink-0 text-white transition-transform duration-250 group-hover:scale-105" />
                <span className="truncate tracking-wide">{mod.title}</span>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-white/90 transition-transform duration-400 ease-[cubic-bezier(0.25,1,0.5,1)] shrink-0 ${
                  isExpanded ? 'rotate-180 text-white' : ''
                }`}
              />
            </button>

            {/* Accordion Subitems with ultra smooth spring-like grid expansion */}
            <div
              id={`module-menu-${mod.id}`}
              role="region"
              aria-label={mod.title}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
              }`}
            >
              <div className="overflow-hidden">
                <div className="my-1.5 p-1 rounded-xl bg-slate-50 border border-slate-200/90 space-y-0.5 shadow-2xs">
                  {mod.items.map((item, itemIdx) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.id}
                        to={item.path}
                        end={item.path === '/rewards' || item.path === '/hackathon'}
                        onClick={onItemClick}
                        style={{
                          transitionDelay: isExpanded ? `${itemIdx * 30}ms` : '0ms',
                        }}
                        className={({ isActive }) =>
                          `w-full group flex items-center justify-between px-2.5 py-2 rounded-lg text-[12.5px] font-medium transition-all duration-350 ease-out cursor-pointer text-left ${
                            isActive
                              ? 'bg-[#08265E] hover:bg-[#051a42] text-white font-bold shadow-xs'
                              : 'text-slate-700 hover:text-[#08265E] hover:bg-slate-200/60'
                          } ${
                            isExpanded
                              ? 'translate-x-0 opacity-100'
                              : '-translate-x-1.5 opacity-0'
                          }`
                        }
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110 text-inherit" />
                          <span className="truncate">{item.label}</span>
                        </div>

                        {(item.roleRequired === 'judge' || item.roleRequired === 'organizer' || item.roleRequired === 'admin') && (
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider bg-slate-200/70 text-slate-700 group-hover:bg-slate-300 shrink-0">
                            {item.roleRequired === 'judge' ? 'Jurado' : 'Staff'}
                          </span>
                        )}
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
        <div
          className="space-y-1 pt-1"
          onMouseEnter={() => {
            if (onCollapseAll) onCollapseAll();
          }}
        >
          {bottomItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/contact'}
                onClick={onItemClick}
                className={({ isActive }) =>
                  `w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 cursor-pointer text-left border ${
                    isActive
                      ? 'bg-[#08265E] hover:bg-[#051a42] text-white font-bold border-[#08265E] shadow-md shadow-[#08265E]/20'
                    : 'bg-white text-slate-700 hover:text-[#08265E] hover:bg-slate-100 hover:border-slate-300 border-slate-200 shadow-2xs'
                  }`
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-5 h-5 shrink-0 transition-colors text-inherit" />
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