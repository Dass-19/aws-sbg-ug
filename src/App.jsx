import React from 'react';
import {
  SkipLink,
  Navbar,
  Hero,
  Benefits,
  VerificationSteps,
  InteractiveChecklist,
  RecommendedCourses,
  FaqSection,
  CommunityFooter,
} from '@/components';

export default function App() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Background grid mesh */}
      <div className="fixed inset-0 bg-grid-pattern opacity-40 pointer-events-none -z-10" />

      {/* Accessible Skip to content link */}
      <SkipLink />

      {/* Fixed top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main id="main-content" tabIndex="-1" className="flex-grow focus:outline-none">
        <Hero />
        <Benefits />
        <VerificationSteps />
        <InteractiveChecklist />
        <RecommendedCourses />
        <FaqSection />
      </main>

      {/* Footer */}
      <CommunityFooter />
    </div>
  );
}
