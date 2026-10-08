import React, { useState } from 'react';
import { Sidebar, MobileHeader } from './Sidebar';
import SkipLink from './SkipLink';
import ScrollToTop from './ScrollToTop';
import FloatingAwsIcons from '@/components/ui/FloatingAwsIcons';
import { STANDALONE_NAV_ITEMS, NAV_MODULES, BOTTOM_NAV_ITEMS } from '@/data/navigationData';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AppLayout({ children }) {
  useDocumentTitle();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleCloseDrawer = () => {
    setMobileDrawerOpen(false);
  };

  return (
    <div className="isolate min-h-screen bg-[#0b0f15] text-slate-100 flex flex-col font-sans selection:bg-[#42b4ff] selection:text-[#0b0f15]">
      {/* Scroll restoration helper */}
      <ScrollToTop />

      {/* Background cyber mesh patterns */}
      <div className="fixed inset-0 bg-grid-pattern opacity-60 pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-pixel-dots opacity-20 pointer-events-none -z-10" />
      <FloatingAwsIcons />

      {/* SkipLink for keyboard accessibility */}
      <SkipLink />

      {/* Mobile Top Header */}
      <MobileHeader
        isOpen={mobileDrawerOpen}
        onToggle={() => setMobileDrawerOpen((prev) => !prev)}
      />

      {/* Main Framework with Sidebar + Content */}
      <div className="flex-1 flex min-h-screen">
        {/* Desktop Sidebar (Fixed sticky) */}
        <div className="hidden lg:block shrink-0">
          <Sidebar
            standaloneItems={STANDALONE_NAV_ITEMS}
            modules={NAV_MODULES}
            bottomItems={BOTTOM_NAV_ITEMS}
          />
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
              onClick={handleCloseDrawer}
            />

            {/* Drawer Content */}
            <div className="relative z-50 w-72 h-full bg-[#0b0f15] border-r border-[#253241] shadow-2xl animate-in slide-in-from-left duration-200">
              <Sidebar
                standaloneItems={STANDALONE_NAV_ITEMS}
                modules={NAV_MODULES}
                bottomItems={BOTTOM_NAV_ITEMS}
                onItemClick={handleCloseDrawer}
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
    </div>
  );
}
