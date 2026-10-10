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
  isMobile = false,
  onClose,
}) {
  const [expandedModules, setExpandedModules] = useState(() => {
    try {
      const savedModules = localStorage.getItem('aws-sbg-sidebar-expanded');
      if (savedModules !== null) {
        return JSON.parse(savedModules);
      }
    } catch {}
    return {};
  });
  const sidebarRef = useRef(null);

  // Restore collapsed state from localStorage synchronously
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const savedCollapsed = localStorage.getItem('aws-sbg-sidebar-collapsed');
      if (savedCollapsed !== null) {
        return savedCollapsed === 'true';
      }
    } catch {}
    return false;
  });

  const [isHovered, setIsHovered] = useState(false);
  const [openFlyout, setOpenFlyout] = useState(null);
  const hoverTimeoutRef = useRef(null);
  const location = useLocation();
  const currentPath = location.pathname;

  // Cleanup hover timer on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  // Smooth hover expansion handling (only when collapsed in desktop)
  const handleMouseEnter = () => {
    if (isMobile || !isCollapsed) return;
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (isMobile || !isCollapsed) return;
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    // Slight grace delay (120ms) so quick cursor slips don't jitter
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
      setOpenFlyout(null);
    }, 120);
  };

  // When effectively expanded (either pinned open or temporarily hovered open)
  const isEffectivelyExpanded = isMobile || !isCollapsed || isHovered;

  // Auto-expand module only on route navigation if user hasn't explicitly set preferences
  const prevPathRef = useRef(currentPath);
  useEffect(() => {
    // Only auto-expand if the route has actually changed during user navigation
    if (prevPathRef.current !== currentPath) {
      prevPathRef.current = currentPath;
      modules.forEach((mod) => {
        const hasActiveChild = mod.items.some((item) =>
          item.path === '/'
            ? currentPath === '/'
            : currentPath === item.path || currentPath.startsWith(item.path + '/')
        );
        if (hasActiveChild) {
          setExpandedModules({ [mod.id]: true });
          try {
            localStorage.setItem('aws-sbg-sidebar-expanded', JSON.stringify({ [mod.id]: true }));
          } catch {}
        }
      });
    }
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
      const isCurrentlyOpen = !!prev[moduleId];
      // If opening, close others; if closing, keep it closed
      const next = isCurrentlyOpen ? {} : { [moduleId]: true };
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

  const isUnpinnedHover = !isMobile && isCollapsed && isHovered;

  return (
    <div
      className={`relative h-full shrink-0 ${
        isMobile ? 'w-full' : isCollapsed ? 'w-[74px]' : 'w-[272px]'
      }`}
    >
      <aside
        ref={sidebarRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`bg-white flex flex-col h-screen select-none transition-all duration-350 ease-[cubic-bezier(0.25,1,0.5,1)] ${
          isMobile
            ? 'w-full h-full overflow-hidden'
            : isUnpinnedHover
            ? 'absolute top-0 left-0 w-[272px] h-screen border-r border-slate-200 shadow-2xl shadow-slate-900/15 z-50 rounded-r-2xl'
            : `border-r border-slate-200 ${
                isEffectivelyExpanded
                  ? 'w-[272px] shadow-xs'
                  : 'w-[74px] shadow-xs'
              }`
        }`}
      >
      {/* Brand Header */}
      <SidebarBrand
        isCollapsed={!isEffectivelyExpanded}
        isPinned={!isCollapsed}
        onToggleCollapse={toggleCollapse}
        isMobile={isMobile}
        onClose={onClose}
      />

      {/* Navigation Area */}
      <nav
        className={`flex-1 px-2.5 py-3 custom-scrollbar bg-white ${
          !isEffectivelyExpanded ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
        }`}
      >
        {isEffectivelyExpanded ? (
          /* Expanded Mode: List with accordions */
          <SidebarNavItems
            standaloneItems={standaloneItems}
            modules={modules}
            bottomItems={bottomItems}
            expandedModules={expandedModules}
            currentPath={currentPath}
            onToggleModule={toggleModule}
            onModuleHover={
              !isMobile
                ? (modId) => {
                    // Solo en desktop: pliega los demás y despliega el que tiene el mouse
                    setExpandedModules((prev) => {
                      if (prev[modId] && Object.keys(prev).filter((k) => prev[k]).length === 1) {
                        return prev;
                      }
                      const next = { [modId]: true };
                      try {
                        localStorage.setItem('aws-sbg-sidebar-expanded', JSON.stringify(next));
                      } catch {}
                      return next;
                    });
                  }
                : undefined
            }
            onCollapseAll={
              !isMobile
                ? () => {
                    // Solo en desktop: pliega al pasar por Home o Contacto
                    setExpandedModules((prev) => {
                      if (Object.keys(prev).length === 0 || Object.values(prev).every((v) => !v)) {
                        return prev;
                      }
                      try {
                        localStorage.setItem('aws-sbg-sidebar-expanded', JSON.stringify({}));
                      } catch {}
                      return {};
                    });
                  }
                : undefined
            }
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
                        ? 'text-[#08265E]'
                        : 'text-slate-500 hover:text-[#08265E]'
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
                <div key={mod.id} className="relative pt-1 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => toggleFlyout(mod.id)}
                    title={mod.title}
                    className={`relative w-full flex items-center justify-center p-2.5 my-0.5 rounded-xl transition-colors duration-150 cursor-pointer ${
                      isFlyoutOpen || hasActiveChild
                        ? 'text-[#08265E]'
                        : 'text-slate-500 hover:text-[#08265E]'
                    }`}
                  >
                    <ModIcon className="w-5 h-5 shrink-0" />
                  </button>
                </div>
              );
            })}

            {/* Bottom Standalone Items (e.g. Contacto) */}
            {bottomItems.length > 0 && (
              <div className="pt-1 border-t border-slate-200 space-y-1">
                {bottomItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.id}
                      to={item.path}
                      end={item.path === '/contact'}
                      onClick={() => {
                        if (onItemClick) onItemClick();
                      }}
                      title={item.label}
                      className={({ isActive }) =>
                        `w-full flex items-center justify-center p-2.5 rounded-xl transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'text-[#08265E]'
                            : 'text-slate-500 hover:text-[#08265E]'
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
  </div>
  );
}
