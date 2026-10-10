import React from 'react';
import { Hero } from '@components/sections/Hero';
import { Benefits } from '@components/sections/Benefits';
import { VerificationSteps, PostVerificationSteps } from '@components/sections/VerificationSteps';
import { RedemptionGuide } from '@components/sections/RedemptionGuide';
import { InteractiveChecklist } from '@components/sections/Checklist';
import { RecommendedCourses } from '@components/sections/Courses';
import { FaqSection } from '@components/sections/Faq';

export default function RewardsModuleView() {
  return (
    <div className="space-y-6">
      {/* Banner de Módulo Activo */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F47AD] animate-pulse shrink-0 hidden sm:inline-block" />
            <div>
              <span className="text-xs font-mono font-bold uppercase text-[#0F47AD] block sm:inline mr-2">
                Módulo Activo:
              </span>
              <span className="text-xs sm:text-sm text-slate-900 font-semibold">
                Guía de Verificación, Canje de Beneficios y Student Rewards de AWS
              </span>
            </div>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#0F47AD] text-white font-semibold shrink-0 shadow-xs">
            12 Meses Skill Builder + $30 Créditos
          </span>
        </div>
      </div>

      {/* Secciones de Recompensas */}
      <Hero />
      <div id="beneficios-info">
        <Benefits />
      </div>
      <div id="verificacion">
        <VerificationSteps />
      </div>
      <div id="guia-canje">
        <RedemptionGuide />
      </div>
      <PostVerificationSteps />
      <div id="checklist">
        <InteractiveChecklist />
      </div>
      <div id="cursos">
        <RecommendedCourses />
      </div>
      <div id="faq">
        <FaqSection />
      </div>
    </div>
  );
}
