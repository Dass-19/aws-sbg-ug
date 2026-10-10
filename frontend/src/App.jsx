import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout';
import { PageLoader } from '@/components/ui';

// Main Community Pages
import HomePage from '@/pages/HomePage';
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const TeamPage = lazy(() => import('@/pages/TeamPage'));
const LegacyPage = lazy(() => import('@/pages/LegacyPage'));
const EventsPage = lazy(() => import('@/pages/EventsPage'));
const BadgesPage = lazy(() => import('@/pages/BadgesPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));

// Student Rewards & Benefits Pages (Code-split with lazy loading)
const RewardsOverviewPage = lazy(() => import('@/pages/rewards/RewardsOverviewPage'));
const GuidePage = lazy(() => import('@/pages/rewards/GuidePage'));
const ChecklistPage = lazy(() => import('@/pages/rewards/ChecklistPage'));
const CoursesPage = lazy(() => import('@/pages/rewards/CoursesPage'));
const FaqPage = lazy(() => import('@/pages/rewards/FaqPage'));

// 404 Not Found Page
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Rutas con Menú y Navegación Global (AppLayout) */}
          <Route
            path="/*"
            element={
              <AppLayout>
                <Routes>
                  {/* Main Community Routes (English) */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/team" element={<TeamPage />} />
                  <Route path="/legacy" element={<LegacyPage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/badges" element={<BadgesPage />} />
                  <Route path="/contact" element={<ContactPage />} />

                  {/* Student Rewards & Benefits Routes (English) */}
                  <Route path="/rewards" element={<RewardsOverviewPage />} />
                  <Route path="/rewards/guide" element={<GuidePage />} />
                  <Route path="/rewards/checklist" element={<ChecklistPage />} />
                  <Route path="/rewards/courses" element={<CoursesPage />} />
                  <Route path="/rewards/faq" element={<FaqPage />} />

                  {/* Rutas en español con redirección amigable */}
                  <Route path="/equipo" element={<Navigate to="/team" replace />} />
                  <Route path="/beneficios" element={<Navigate to="/rewards" replace />} />
                  <Route path="/eventos" element={<Navigate to="/events" replace />} />
                  <Route path="/contacto" element={<Navigate to="/contact" replace />} />
                  <Route path="/comunidad" element={<Navigate to="/about" replace />} />

                  {/* Fallback interno a NotFoundPage */}
                  <Route path="*" element={<Navigate to="/404" replace />} />
                </Routes>
              </AppLayout>
            }
          />

          {/* Página 404 Aislada (Sin Menú, Sidebar ni Header) */}
          <Route path="/404" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
