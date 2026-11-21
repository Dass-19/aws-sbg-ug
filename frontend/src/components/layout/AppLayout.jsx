import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, X } from 'lucide-react';
import { Sidebar, MobileHeader } from './Sidebar';
import SkipLink from './SkipLink';
import ScrollToTop from './ScrollToTop';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import { STANDALONE_NAV_ITEMS, NAV_MODULES, BOTTOM_NAV_ITEMS } from '@data/navigationData';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useModal } from '@hooks/useModal';

export default function AppLayout({ children }) {
  useDocumentTitle();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const incomingToast = location.state?.toast;
    if (!incomingToast) return;

    setToast(incomingToast);
    navigate(location.pathname + location.search, { replace: true, state: {} });
  }, [location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleCloseDrawer = () => {
    setMobileDrawerOpen(false);
  };

  useModal({
    isOpen: mobileDrawerOpen,
    onClose: handleCloseDrawer,
  });

  return (
    <div className="isolate min-h-screen bg-white text-slate-800 flex flex-col font-sans selection:bg-sbg-blue selection:text-white">
      {/* Scroll restoration helper */}
      <ScrollToTop />

      {/* Background cyber mesh patterns */}
      <div className="fixed inset-0 bg-grid-pattern opacity-60 pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-pixel-dots opacity-20 pointer-events-none -z-10" />
      <FloatingAwsIcons />

      {/* SkipLink for keyboard accessibility */}
      <SkipLink />

      {/* Global Floating Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="fixed top-5 right-5 z-[100] max-w-sm w-[calc(100vw-2.5rem)] rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200"
        >
          <div className="h-1 bg-[#ff9900]" />
          <div className="p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0 text-xs sm:text-sm">
              <p className="font-bold text-slate-900 leading-snug">
                {toast.title || 'Acceso restringido'}
              </p>
              <p className="text-slate-600 mt-0.5 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Cerrar notificación"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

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
            <div className="relative z-50 w-[272px] max-w-[85vw] h-full bg-white shadow-2xl animate-in slide-in-from-left duration-200 overflow-hidden">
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
        <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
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
