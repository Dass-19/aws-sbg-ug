import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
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

// Hackathon 2027 Management Platform Pages
const HackathonDashboardPage = lazy(() => import('@/pages/hackathon/HackathonDashboardPage'));
const HackathonRegisterPage = lazy(() => import('@/pages/hackathon/HackathonRegisterPage'));
const HackathonChallengePage = lazy(() => import('@/pages/hackathon/HackathonChallengePage'));
const HackathonSubmissionPage = lazy(() => import('@/pages/hackathon/HackathonSubmissionPage'));
const HackathonEvaluationPage = lazy(() => import('@/pages/hackathon/HackathonEvaluationPage'));
const HackathonCheckinPage = lazy(() => import('@/pages/hackathon/HackathonCheckinPage'));
const HackathonStagePage = lazy(() => import('@/pages/hackathon/HackathonStagePage'));

// 404 Not Found Page
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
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

                    {/* Hackathon Management Routes */}
                    <Route path="/hackathon" element={<HackathonDashboardPage />} />
                    <Route path="/hackathon/dashboard" element={<Navigate to="/hackathon" replace />} />
                    <Route path="/hackathon/registro" element={<HackathonRegisterPage />} />
                    <Route path="/hackathon/reto" element={<HackathonChallengePage />} />
                    <Route path="/hackathon/entrega" element={<HackathonSubmissionPage />} />
                    <Route path="/hackathon/evaluacion" element={<HackathonEvaluationPage />} />
                    <Route path="/hackathon/checkin" element={<HackathonCheckinPage />} />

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

            {/* Pantalla Completa para Ceremonia de Premiación (Stage Projection Mode) */}
            <Route path="/hackathon/stage" element={<HackathonStagePage />} />

            {/* Página 404 Aislada (Sin Menú, Sidebar ni Header) */}
            <Route path="/404" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}