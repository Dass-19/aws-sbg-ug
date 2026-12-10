import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, NavLink } from 'react-router-dom';
// [DESACTIVADO TEMPORALMENTE — Login y Hackathon fuera de deploy]
// import { LogIn, LogOut, User, QrCode } from 'lucide-react';
// import { useAuth } from '@/context/AuthContext';
// import { isHackathonRouteUnlocked } from '@data/hackathonData';
// import { AuthModal, UserQrModal, hasRequiredRole } from '@/components/auth';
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
  // [DESACTIVADO TEMPORALMENTE — Auth]
  // const { user, userProfile, isAuthenticated, logout } = useAuth();
  // const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  // const [showQrModal, setShowQrModal] = useState(false);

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

  // Filter module subitems based on the active user's role [DESACTIVADO TEMPORALMENTE — sin Auth/Hackathon]
  // const currentRole = userProfile?.role;
  const visibleModules = useMemo(
    () =>
      modules
        .map((mod) => ({
          ...mod,
          items: mod.items || [],
          // items: (mod.items || []).filter(
          //   (item) =>
          //     hasRequiredRole(currentRole, item.roleRequired) &&
          //     !(item.hideForRoles && currentRole && item.hideForRoles.includes(currentRole)) &&
          //     isHackathonRouteUnlocked(item.availableFrom, currentRole)
          // ),
        }))
        .filter((mod) => mod.items.length > 0),
    [modules]
  );

  // Auto-expand module only on route navigation if user hasn't explicitly set preferences
  const prevPathRef = useRef(currentPath);
  useEffect(() => {
    // Only auto-expand if the route has actually changed during user navigation
    if (prevPathRef.current !== currentPath) {
      prevPathRef.current = currentPath;
      visibleModules.forEach((mod) => {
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
  }, [currentPath, visibleModules]);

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
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('aws-sbg-sidebar-collapsed', String(next));
      } catch {}
      if (next) setOpenFlyout(null);
      return next;
    });
  };

  const toggleModule = (id) => {
    setExpandedModules((prev) => {
      const isCurrentlyExpanded = !!prev[id];
      const next = isCurrentlyExpanded ? {} : { [id]: true };
      try {
        localStorage.setItem('aws-sbg-sidebar-expanded', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleFlyout = (id) => {
    setOpenFlyout((prev) => (prev === id ? null : id));
  };

  const activeFlyoutModule = visibleModules.find((m) => m.id === openFlyout);
  const isUnpinnedHover = !isMobile && isCollapsed && isHovered;

  return (
    <div
      className={`relative flex-shrink-0 transition-all duration-350 ease-[cubic-bezier(0.25,1,0.5,1)] ${
        isMobile
          ? 'w-full h-full'
          : isCollapsed
          ? 'w-[74px] h-screen'
          : 'w-[272px] h-screen'
      }`}
    >
      <aside
        ref={sidebarRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
        className={`bg-black text-white flex flex-col select-none transition-all duration-350 ease-[cubic-bezier(0.25,1,0.5,1)] ${
          isMobile
            ? 'w-full h-full max-h-[100dvh] overflow-hidden pb-[env(safe-area-inset-bottom)]'
            : isUnpinnedHover
            ? 'absolute top-0 left-0 w-[272px] h-screen border-r border-white/15 shadow-2xl z-50'
            : `h-screen border-r border-white/15 ${
                isEffectivelyExpanded
                  ? 'w-[272px]'
                  : 'w-[74px]'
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
          className={`flex-1 px-2.5 py-3 custom-scrollbar bg-transparent [scrollbar-color:theme(colors.neutral.700)_transparent] ${
            !isEffectivelyExpanded ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
          }`}
        >
          {isEffectivelyExpanded ? (
            /* Expanded Mode: List with accordions */
            <SidebarNavItems
              standaloneItems={standaloneItems}
              modules={visibleModules}
              bottomItems={bottomItems}
              expandedModules={expandedModules}
              currentPath={currentPath}
              onToggleModule={toggleModule}
              onModuleHover={
                !isMobile
                  ? (modId) => {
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
                      `w-full flex items-center justify-center p-2.5 transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'text-black bg-white'
                          : 'text-white/55 hover:text-white hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                  </NavLink>
                );
              })}

              {/* Modules as Trigger Buttons with Flyout */}
              {visibleModules.map((mod) => {
                const ModIcon = mod.icon;
                const isFlyoutOpen = openFlyout === mod.id;
                const hasActiveChild = mod.items.some((item) =>
                  item.path === '/'
                    ? currentPath === '/'
                    : currentPath === item.path || currentPath.startsWith(item.path + '/')
                );

                return (
                  <div key={mod.id} className="relative pt-1 border-t border-white/15">
                    <button
                      type="button"
                      onClick={() => toggleFlyout(mod.id)}
                      title={mod.title}
                      className={`relative w-full flex items-center justify-center p-2.5 my-0.5 transition-colors duration-150 cursor-pointer ${
                        isFlyoutOpen || hasActiveChild
                          ? 'text-black bg-white'
                          : 'text-white/55 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <ModIcon className="w-5 h-5 shrink-0" />
                    </button>
                  </div>
                );
              })}

              {/* Bottom Standalone Items (e.g. Contacto) */}
              {bottomItems.length > 0 && (
                <div className="pt-1 border-t border-white/15 space-y-1">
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
                          `w-full flex items-center justify-center p-2.5 transition-colors duration-150 cursor-pointer ${
                            isActive
                              ? 'text-black bg-white'
                              : 'text-white/55 hover:text-white hover:bg-white/10'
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

        {/* User Auth Profile Footer [DESACTIVADO TEMPORALMENTE — Login fuera de deploy]
        <div className="p-2.5 border-t border-slate-200 bg-slate-50/70 shrink-0">
          {isEffectivelyExpanded ? (
            isAuthenticated ? (
              <div className="flex items-center justify-between gap-1.5 p-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  title="Abrir mi Gafete QR"
                  className="flex items-center gap-2 min-w-0 text-left hover:opacity-85 transition-opacity cursor-pointer flex-1"
                >
                  <div className="w-8 h-8 rounded-full bg-[#161d26] text-sbg-sky font-bold text-xs flex items-center justify-center shrink-0 border border-[#232f3e]">
                    {(userProfile?.full_name || user?.displayName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                      {userProfile?.full_name || user?.displayName || 'Participante'}
                    </p>
                    <span className="text-[10px] font-mono text-sbg-blue font-semibold uppercase">
                      {userProfile?.role === 'admin'
                        ? 'Admin'
                        : userProfile?.role === 'organizer'
                        ? 'Organizador'
                        : userProfile?.role === 'judge'
                        ? 'Jurado'
                        : 'Hacker'}
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    title="Mostrar mi Ticket QR para Check-in"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-sbg-blueDarker hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-sbg-blue" />
                  </button>

                  <button
                    type="button"
                    onClick={logout}
                    title="Cerrar Sesión"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-sbg-blueDarker hover:bg-[#051a42] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Iniciar Sesión</span>
              </button>
            )
          ) : (
            isAuthenticated ? (
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  title="Abrir mi Gafete QR"
                  className="w-full flex items-center justify-center p-1.5 rounded-xl hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-[#161d26] text-sbg-sky font-bold text-xs flex items-center justify-center border border-[#232f3e]">
                    {(userProfile?.full_name || user?.displayName || 'U').charAt(0).toUpperCase()}
                  </div>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                title="Iniciar Sesión"
                className="w-full flex items-center justify-center p-2 rounded-xl text-slate-600 hover:text-sbg-blueDarker hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <LogIn className="w-5 h-5" />
              </button>
            )
          )}
        </div>

        <UserQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
        */}
      </aside>
    </div>
  );
}
