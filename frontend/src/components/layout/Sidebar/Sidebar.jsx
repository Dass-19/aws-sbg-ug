import React, { useState, useEffect, useRef } from 'react';
import { useLocation, NavLink } from 'react-router-dom';
import SidebarBrand from './SidebarBrand';
import SidebarNavItems from './SidebarNavItems';
import SidebarFlyout from './SidebarFlyout';

export default function Sidebar({
  standaloneItems,
  modules,
  bottomItems = [],
  onItemClick,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openFlyout, setOpenFlyout] = useState(null);
  const location = useLocation();
  const currentPath = location.pathname;

  const [expandedModules, setExpandedModules] = useState({
    'modulo-comunidad': true,
    'modulo-rewards': true,
  });
  const sidebarRef = useRef(null);

  // Restore state from localStorage
  useEffect(() => {
    try {
      const savedCollapsed = localStorage.getItem('aws-sbg-sidebar-collapsed');
      if (savedCollapsed !== null) {
        setIsCollapsed(savedCollapsed === 'true');
      }
      const savedModules = localStorage.getItem('aws-sbg-sidebar-expanded');
      if (savedModules) {
        setExpandedModules(JSON.parse(savedModules));
      }
    } catch {}
  }, []);

  // Auto-expand the module that matches the current route
  useEffect(() => {
    modules.forEach((mod) => {
      const hasActiveChild = mod.items.some((item) =>
        item.path === '/'
          ? currentPath === '/'
          : currentPath === item.path || currentPath.startsWith(item.path + '/')
      );
      if (hasActiveChild) {
        setExpandedModules((prev) => ({ ...prev, [mod.id]: true }));
      }
    });
    setOpenFlyout(null);
  }, [currentPath, modules]);

  // Close flyout on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setOpenFlyout(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenFlyout(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleCollapse = () => {
    setOpenFlyout(null);
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('aws-sbg-sidebar-collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => {
      const next = { ...prev, [moduleId]: !prev[moduleId] };
      try {
        localStorage.setItem('aws-sbg-sidebar-expanded', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleFlyout = (moduleId) => {
    setOpenFlyout((prev) => (prev === moduleId ? null : moduleId));
  };

  const activeFlyoutModule = modules.find((m) => m.id === openFlyout);

  return (
    <aside
      ref={sidebarRef}
      className={`border-r border-[#253241] bg-[#0b0f15]/95 backdrop-blur-xl flex flex-col h-screen sticky top-0 select-none transition-[width] duration-200 ease-in-out z-40 ${
        isCollapsed ? 'w-[74px] overflow-visible' : 'w-[272px]'
      }`}
    >
      {/* Brand Header */}
      <SidebarBrand
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
      />

      {/* Navigation Area */}
      <nav
        className={`flex-1 px-2.5 py-3 custom-scrollbar ${
          isCollapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
        }`}
      >
        {!isCollapsed ? (
          /* Expanded Mode: List with accordions */
          <SidebarNavItems
            standaloneItems={standaloneItems}
            modules={modules}
            bottomItems={bottomItems}
            expandedModules={expandedModules}
            currentPath={currentPath}
            onToggleModule={toggleModule}
            onItemClick={onItemClick}
          />
        ) : (
          /* Collapsed Mode: Icon Buttons triggering flyouts */
          <div className="space-y-2">
            {/* Standalone items (Top) */}
            {standaloneItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => {
                    if (onItemClick) onItemClick();
                  }}
                  title={item.label}
                  className={({ isActive }) =>
                    `w-full flex items-center justify-center p-2.5 rounded-xl transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#42b4ff]/20 text-[#42b4ff] border border-[#42b4ff]/40 shadow-[0_0_15px_rgba(66,180,255,0.25)]'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                </NavLink>
              );
            })}

            {/* Modules as Trigger Buttons with Flyout */}
            {modules.map((mod) => {
              const ModIcon = mod.icon;
              const isFlyoutOpen = openFlyout === mod.id;
              const hasActiveChild = mod.items.some((item) =>
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath === item.path || currentPath.startsWith(item.path + '/')
              );

              return (
                <div key={mod.id} className="relative pt-1 border-t border-[#253241]/60">
                  <button
                    type="button"
                    onClick={() => toggleFlyout(mod.id)}
                    title={mod.title}
                    className={`relative w-full flex items-center justify-center p-2.5 my-0.5 rounded-xl transition-colors duration-150 cursor-pointer ${
                      isFlyoutOpen
                        ? 'bg-[#6366f1]/25 text-[#818cf8] border border-[#6366f1]/40 shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                        : hasActiveChild
                        ? 'bg-[#42b4ff]/20 text-[#42b4ff] border border-[#42b4ff]/30 shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <ModIcon className="w-5 h-5 shrink-0" />
                  </button>
                </div>
              );
            })}

            {/* Bottom Standalone Items (e.g. Contacto) */}
            {bottomItems.length > 0 && (
              <div className="pt-1 border-t border-[#253241]/60 space-y-1">
                {bottomItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.id}
                      to={item.path}
                      end={item.path === '/contacto'}
                      onClick={() => {
                        if (onItemClick) onItemClick();
                      }}
                      title={item.label}
                      className={({ isActive }) =>
                        `w-full flex items-center justify-center p-2.5 rounded-xl transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-[#42b4ff]/20 text-[#42b4ff] border border-[#42b4ff]/40 shadow-[0_0_15px_rgba(66,180,255,0.25)]'
                            : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                    </NavLink>
                  );
                })}
              </div>
            )}

            {/* Flyout Window on Click in Collapsed Mode */}
            {isCollapsed && openFlyout && (
              <SidebarFlyout
                module={activeFlyoutModule}
                onClose={() => setOpenFlyout(null)}
              />
            )}
          </div>
        )}
      </nav>
    </aside>
  );
}
