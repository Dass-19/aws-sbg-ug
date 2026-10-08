import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/components/layout';
import { PageLoader } from '@/components/ui';

// Main Community Pages (Code-split with lazy loading)
const HomePage = lazy(() => import('@/pages/HomePage'));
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
      <AppLayout>
        <Suspense fallback={<PageLoader />}>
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

            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AppLayout>
    </BrowserRouter>
  );
}
