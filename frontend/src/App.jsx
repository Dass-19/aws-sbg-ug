import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/components';
import {
  HomePage,
  AboutPage,
  TeamPage,
  ContactPage,
  LegacyPage,
  EventsPage,
  GalleryPage,
  BadgesPage,
  RewardsOverviewPage,
  VerificationPage,
  RedemptionPage,
  ChecklistPage,
  CoursesPage,
  FaqPage,
  NotFoundPage,
} from '@/pages';

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          {/* Main Community Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/nosotros" element={<AboutPage />} />
          <Route path="/equipo" element={<TeamPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/contacto" element={<ContactPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/legado" element={<LegacyPage />} />
          <Route path="/eventos" element={<EventsPage />} />
          <Route path="/galeria" element={<GalleryPage />} />
          <Route path="/badges" element={<BadgesPage />} />

          {/* Student Rewards & Beneficios Routes */}
          <Route path="/rewards" element={<RewardsOverviewPage />} />
          <Route path="/rewards/verificacion" element={<VerificationPage />} />
          <Route path="/rewards/canje" element={<RedemptionPage />} />
          <Route path="/rewards/checklist" element={<ChecklistPage />} />
          <Route path="/rewards/cursos" element={<CoursesPage />} />
          <Route path="/rewards/faq" element={<FaqPage />} />

          {/* Catch-all 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
