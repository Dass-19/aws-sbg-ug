import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// [DESACTIVADO TEMPORALMENTE — Login y Hackathon fuera de deploy]
// import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
// import { RoleRoute } from '@/components/auth';
import { AppLayout } from '@/components/layout';
import { PageLoader } from '@/components/ui';
import { ROUTES, SPANISH_REDIRECTS } from '@constants';
// import { HACKATHON_CHALLENGE_RELEASE_AT } from '@data/hackathonData';

// Main Community Pages
import HomePage from '@/pages/HomePage';
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const TeamPage = lazy(() => import('@/pages/TeamPage'));
const LegacyPage = lazy(() => import('@/pages/LegacyPage'));
const EventsPage = lazy(() => import('@/pages/EventsPage'));
const NextEventPage = lazy(() => import('@/pages/NextEventPage'));
const BadgesPage = lazy(() => import('@/pages/BadgesPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));

// Student Rewards & Benefits Pages (Code-split with lazy loading)
const RewardsOverviewPage = lazy(() => import('@/pages/rewards/RewardsOverviewPage'));
const GuidePage = lazy(() => import('@/pages/rewards/GuidePage'));
const ChecklistPage = lazy(() => import('@/pages/rewards/ChecklistPage'));
const CoursesPage = lazy(() => import('@/pages/rewards/CoursesPage'));
const MicrocredentialsPage = lazy(() => import('@/pages/rewards/MicrocredentialsPage'));
const CertificationsPage = lazy(() => import('@/pages/rewards/CertificationsPage'));
const FaqPage = lazy(() => import('@/pages/rewards/FaqPage'));

// Hackathon 2027 Management Platform Pages [DESACTIVADO TEMPORALMENTE — fuera de deploy]
// const HackathonDashboardPage = lazy(() => import('@/pages/hackathon/HackathonDashboardPage'));
// const HackathonRegisterPage = lazy(() => import('@/pages/hackathon/HackathonRegisterPage'));
// const HackathonChallengePage = lazy(() => import('@/pages/hackathon/HackathonChallengePage'));
// const HackathonSubmissionPage = lazy(() => import('@/pages/hackathon/HackathonSubmissionPage'));
// const HackathonEvaluationPage = lazy(() => import('@/pages/hackathon/HackathonEvaluationPage'));
// const HackathonJudgesStatusPage = lazy(() => import('@/pages/hackathon/HackathonJudgesStatusPage'));
// const HackathonCheckinPage = lazy(() => import('@/pages/hackathon/HackathonCheckinPage'));
// const HackathonStagePage = lazy(() => import('@/pages/hackathon/HackathonStagePage'));

// 404 Not Found Page
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export default function App() {
  const [splashState, setSplashState] = useState('visible');

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashState('fading'), 1700);
    const doneTimer = setTimeout(() => setSplashState('done'), 2000);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  return (
    <BrowserRouter>
      {splashState !== 'done' && (
        <PageLoader fullscreen fadingOut={splashState === 'fading'} />
      )}
      {/* [DESACTIVADO TEMPORALMENTE — AuthProvider] <AuthProvider> */}
        <ToastProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Rutas con Menú y Navegación Global (AppLayout) */}
            <Route
              path="/*"
              element={
                <AppLayout>
                  <Routes>
                    {/* Rutas principales de la comunidad */}
                    <Route path={ROUTES.HOME} element={<HomePage />} />
                    <Route path={ROUTES.ABOUT} element={<AboutPage />} />
                    <Route path={ROUTES.TEAM} element={<TeamPage />} />
                    <Route path={ROUTES.LEGACY} element={<LegacyPage />} />
                    <Route path={ROUTES.EVENTS} element={<EventsPage />} />
                    <Route path={ROUTES.BADGES} element={<BadgesPage />} />
                    <Route path={ROUTES.CONTACT} element={<ContactPage />} />

                    {/* Rutas de Student Rewards */}
                    <Route path={ROUTES.REWARDS.ROOT} element={<RewardsOverviewPage />} />
                    <Route path={ROUTES.REWARDS.GUIDE} element={<GuidePage />} />
                    <Route path={ROUTES.REWARDS.CHECKLIST} element={<ChecklistPage />} />
                    <Route path={ROUTES.REWARDS.COURSES} element={<CoursesPage />} />
                    <Route path={ROUTES.REWARDS.MICROCREDENTIALS} element={<MicrocredentialsPage />} />
                    <Route path={ROUTES.REWARDS.CERTIFICATIONS} element={<CertificationsPage />} />
                    <Route path={ROUTES.REWARDS.FAQ} element={<FaqPage />} />

                    {/* Rutas del módulo Hackathon [DESACTIVADO TEMPORALMENTE — fuera de deploy]
                    <Route path={ROUTES.HACKATHON.ROOT} element={<HackathonDashboardPage />} />
                    <Route path="/hackathon/dashboard" element={<Navigate to={ROUTES.HACKATHON.ROOT} replace />} />
                    <Route path={ROUTES.HACKATHON.REGISTER} element={<HackathonRegisterPage />} />
                    <Route
                      path={ROUTES.HACKATHON.CHALLENGE}
                      element={
                        <RoleRoute requiredRole="competitor">
                          <HackathonChallengePage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path={ROUTES.HACKATHON.SUBMISSION}
                      element={
                        <RoleRoute
                          requiredRole="competitor"
                          availableFrom={HACKATHON_CHALLENGE_RELEASE_AT}
                          lockedToast={{
                            type: 'info',
                            title: 'Entrega aún no habilitada',
                            message:
                              'La entrega de soluciones se habilita el 23 de enero de 2027 a las 09:00 AM (GMT-5), con la revelación del reto.',
                          }}
                        >
                          <HackathonSubmissionPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path={ROUTES.HACKATHON.EVALUATION}
                      element={
                        <RoleRoute requiredRole="judge">
                          <HackathonEvaluationPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path={ROUTES.HACKATHON.JUDGES}
                      element={
                        <RoleRoute requiredRole="organizer">
                          <HackathonJudgesStatusPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path={ROUTES.HACKATHON.CHECKIN}
                      element={
                        <RoleRoute requiredRole="organizer">
                          <HackathonCheckinPage />
                        </RoleRoute>
                      }
                    />
                    */}

                    {/* Redirecciones de rutas canónicas */}
                    {SPANISH_REDIRECTS.map(({ from, to }) => (
                      <Route key={from} path={from} element={<Navigate to={to} replace />} />
                    ))}

                    {/* Fallback interno a NotFoundPage */}
                    <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} replace />} />
                  </Routes>
                </AppLayout>
              }
            />

            {/* Modo proyección Stage Premiación [DESACTIVADO TEMPORALMENTE — fuera de deploy]
            <Route
              path={ROUTES.HACKATHON.STAGE}
              element={
                <RoleRoute requiredRole="organizer">
                  <HackathonStagePage />
                </RoleRoute>
              }
            />
            */}

            {/* Landing del próximo evento: sin sidebar, solo por enlace */}
            <Route path={ROUTES.NEXT_EVENT} element={<NextEventPage />} />
            {/* LAB: prueba del rebranding Builder sobre el Home, solo por enlace */}

            {/* Vista 404 independiente */}
            <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        </ToastProvider>
      {/* </AuthProvider> */}
    </BrowserRouter>
  );
}
