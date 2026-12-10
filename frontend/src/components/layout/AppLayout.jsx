import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sidebar, MobileHeader } from './Sidebar';
import SkipLink from './SkipLink';
import ScrollToTop from './ScrollToTop';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';
import { DARK_ROUTES } from '@/components/builder';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import { STANDALONE_NAV_ITEMS, NAV_MODULES, BOTTOM_NAV_ITEMS } from '@data/navigationData';
import { usePageSeo } from '@hooks/usePageSeo';
import { useModal } from '@hooks/useModal';
import { useToast } from '@/context/ToastContext';

export default function AppLayout({ children }) {
  usePageSeo();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const incomingToast = location.state?.toast;
    if (!incomingToast) return;

    showToast(incomingToast);
    navigate(location.pathname + location.search, { replace: true, state: {} });
  }, [location.pathname, location.search, location.state, navigate, showToast]);

  const handleCloseDrawer = () => {
    setMobileDrawerOpen(false);
  };

  useModal({
    isOpen: mobileDrawerOpen,
    onClose: handleCloseDrawer,
  });

  return (
    <div className="isolate min-h-screen bg-builder-paper text-slate-800 flex flex-col font-sans selection:bg-sbg-blue selection:text-white">
      {/* Scroll restoration helper */}
      <ScrollToTop />

      {/* Background cyber mesh patterns */}
      {/* Zona clara de lectura (ADR-011): gris del kit con puntos */}
      <div className="fixed inset-0 bg-builder-dots pointer-events-none -z-10" />
      {/* Las páginas de zona negra pintan los suyos con DarkPage (ADR-011) */}
      {!DARK_ROUTES.includes(location.pathname) && <FloatingAwsIcons />}

      {/* SkipLink for keyboard accessibility */}
      <SkipLink />

      {/* Mobile Top Header */}
      <MobileHeader
        isOpen={mobileDrawerOpen}
        onToggle={() => setMobileDrawerOpen((prev) => !prev)}
      />

      {/* Main Framework with Sidebar + Content */}
      <div className="flex-1 flex min-h-screen">
        {/* Desktop Sidebar (Fixed sticky viewport) */}
        <div className="hidden lg:block shrink-0 sticky top-0 h-screen z-40">
          <Sidebar
            standaloneItems={STANDALONE_NAV_ITEMS}
            modules={NAV_MODULES}
            bottomItems={BOTTOM_NAV_ITEMS}
          />
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navegación móvil">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 cursor-pointer"
              onClick={handleCloseDrawer}
              role="button"
              tabIndex={0}
              aria-label="Cerrar navegación móvil"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleCloseDrawer();
              }}
            />

            {/* Drawer Content */}
            <div className="relative z-50 w-[272px] max-w-[85vw] h-full max-h-[100dvh] bg-black shadow-2xl animate-in slide-in-from-left duration-200 overflow-hidden">
              <Sidebar
                standaloneItems={STANDALONE_NAV_ITEMS}
                modules={NAV_MODULES}
                bottomItems={BOTTOM_NAV_ITEMS}
                onItemClick={handleCloseDrawer}
                isMobile={true}
                onClose={handleCloseDrawer}
              />
            </div>
          </div>
        )}

        {/* Content View Container - GPU accelerated, min-w-0 ensures no horizontal scroll lag */}
        <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
          <main id="main-content" tabIndex="-1" className="flex-grow focus:outline-none">
            {children}
          </main>
        </div>
      </div>

      {/* Floating Scroll To Top Button (esquina inferior izquierda) */}
      <ScrollToTopButton />
    </div>
  );
}
