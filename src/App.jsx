import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Benefits from './components/Benefits';
import VerificationSteps from './components/VerificationSteps';
import InteractiveChecklist from './components/InteractiveChecklist';
import RecommendedCourses from './components/RecommendedCourses';
import FaqSection from './components/FaqSection';
import CommunityFooter from './components/CommunityFooter';

export default function App() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Background grid mesh */}
      <div className="fixed inset-0 bg-grid-pattern opacity-40 pointer-events-none -z-10" />

      {/* Fixed top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-grow">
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
