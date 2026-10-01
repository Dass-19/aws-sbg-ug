import React from 'react';
import {
  SkipLink,
  Navbar,
  Hero,
  Benefits,
  VerificationSteps,
  RedemptionGuide,
  PostVerificationSteps,
  InteractiveChecklist,
  RecommendedCourses,
  FaqSection,
  CommunityFooter,
} from '@/components';

export default function App() {
  return (
    <div className="min-h-screen bg-[#0b0f15] text-slate-100 flex flex-col font-sans selection:bg-[#42b4ff] selection:text-[#0b0f15]">
      {/* Background cyber grid mesh */}
      <div className="fixed inset-0 bg-grid-pattern opacity-60 pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-pixel-dots opacity-20 pointer-events-none -z-10" />

      {/* Accessible Skip to content link */}
      <SkipLink />

      {/* Fixed top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main id="main-content" tabIndex="-1" className="flex-grow focus:outline-none">
        <Hero />
        <Benefits />
        <VerificationSteps />
        <RedemptionGuide />
        <PostVerificationSteps />
        <InteractiveChecklist />
        <RecommendedCourses />
        <FaqSection />
      </main>

      {/* Footer */}
      <CommunityFooter />
    </div>
  );
}
