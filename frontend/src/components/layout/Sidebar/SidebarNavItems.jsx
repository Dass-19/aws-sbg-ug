import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import { BUILDER } from '@/components/builder';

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
    <div className="space-y-1.5">
      {/* Top Standalone Item (e.g. Inicio Comunidad) */}
      <div
        className="space-y-1"
        onMouseEnter={() => {
          if (onCollapseAll) onCollapseAll();
        }}
      >
        {standaloneItems.map((item) => {
          const Icon = item.icon;
          const accent = SECTION_IDENTITY[item.section]?.color || BUILDER.BLUE;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              onClick={onItemClick}
              style={({ isActive }) => (isActive ? { borderLeftColor: accent } : undefined)}
              className={({ isActive }) =>
                `w-full group flex items-center justify-between px-3 py-2.5 font-mono text-[13px] transition-colors duration-150 cursor-pointer text-left border-l-[3px] ${
                  isActive
                    ? 'bg-white/10 text-white font-semibold'
                    : 'border-l-transparent text-white/75 hover:text-white hover:bg-white/[0.06]'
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

      {/* Nav Modules with Accordion */}
      {modules.map((mod) => {
        const isExpanded = !!expandedModules[mod.id];
        const hasActiveChild = mod.items.some((item) =>
          item.path === '/'
            ? currentPath === '/'
            : currentPath === item.path || currentPath.startsWith(item.path + '/')
        );
        const ModIcon = mod.icon;
        const modAccent = SECTION_IDENTITY[mod.section]?.color || BUILDER.GREEN;

        return (
          <div
            key={mod.id}
            className="space-y-1"
            onMouseEnter={() => {
              if (onModuleHover) onModuleHover(mod.id);
            }}
          >
            {/* Accordion Trigger */}
            <button
              type="button"
              onClick={() => onToggleModule(mod.id)}
              aria-expanded={isExpanded}
              aria-controls={`module-menu-${mod.id}`}
              style={hasActiveChild ? { borderLeftColor: modAccent } : undefined}
              className={`w-full flex items-center justify-between px-3 py-2.5 font-mono text-[13px] transition-colors duration-250 cursor-pointer group text-left border-l-[3px] ${
                hasActiveChild
                  ? 'bg-white/10 text-white font-semibold'
                  : 'border-l-transparent text-white/80 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ModIcon className="w-5 h-5 shrink-0 text-white/90 transition-transform duration-250 group-hover:scale-105" />
                <span className="truncate">{mod.title}</span>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-white/60 transition-transform duration-400 ease-[cubic-bezier(0.25,1,0.5,1)] shrink-0 ${
                  isExpanded ? 'rotate-180 text-white' : ''
                }`}
              />
            </button>

            {/* Accordion Subitems with ultra smooth spring-like grid expansion */}
            <div
              id={`module-menu-${mod.id}`}
              role="region"
              aria-label={mod.title}
              aria-hidden={!isExpanded}
              className={`grid transition-[grid-template-rows,opacity,visibility] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                isExpanded ? 'grid-rows-[1fr] opacity-100 visible' : 'grid-rows-[0fr] opacity-0 invisible pointer-events-none'
              }`}
            >
              <div className="overflow-hidden">
                <div className="my-1 ml-4 border-l border-white/15 space-y-0.5">
                  {mod.items.map((item, itemIdx) => {
                    const Icon = item.icon;
                    const itemAccent = SECTION_IDENTITY[item.section || mod.section]?.color || modAccent;

                    return (
                      <NavLink
                        key={item.id}
                        to={item.path}
                        end={item.path === '/rewards' || item.path === '/hackathon'}
                        tabIndex={isExpanded ? 0 : -1}
                        onClick={onItemClick}
                        style={({ isActive }) => ({
                          transitionDelay: isExpanded ? `${itemIdx * 30}ms` : '0ms',
                          ...(isActive ? { borderLeftColor: itemAccent } : {}),
                        })}
                        className={({ isActive }) =>
                          `w-full group flex items-center justify-between px-2.5 py-2 text-[12.5px] font-medium transition-all duration-350 ease-out cursor-pointer text-left border-l-2 -ml-px ${
                            isActive
                              ? 'bg-white/10 text-white font-semibold'
                              : 'border-l-transparent text-white/65 hover:text-white hover:bg-white/[0.06]'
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
                        {SECTION_IDENTITY[item.section || mod.section] && (
                          <span
                            aria-hidden="true"
                            className="w-2 h-2 shrink-0"
                            style={{ backgroundColor: SECTION_IDENTITY[item.section || mod.section].color }}
                          />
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
            const accent = SECTION_IDENTITY[item.section]?.color || BUILDER.ORANGE;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/contact'}
                onClick={onItemClick}
                style={({ isActive }) => (isActive ? { borderLeftColor: accent } : undefined)}
                className={({ isActive }) =>
                  `w-full group flex items-center justify-between px-3 py-2.5 font-mono text-[13px] transition-colors duration-150 cursor-pointer text-left border-l-[3px] ${
                    isActive
                      ? 'bg-white/10 text-white font-semibold'
                      : 'border-l-transparent text-white/75 hover:text-white hover:bg-white/[0.06]'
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