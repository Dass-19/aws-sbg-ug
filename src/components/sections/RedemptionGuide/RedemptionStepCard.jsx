import React from 'react';
import { Mail, Gift, PlusCircle, CreditCard, Tag, MousePointerClick, PartyPopper, ChevronRight } from 'lucide-react';
import RedemptionImagePreview from './RedemptionImagePreview';

const STEP_ICONS = [Mail, Gift, PlusCircle, CreditCard, Tag, MousePointerClick, PartyPopper];

export default function RedemptionStepCard({ stepData, index, totalSteps, onOpenLightbox }) {
  const Icon = STEP_ICONS[index] || Mail;
  const isLastStep = index === totalSteps - 1;
  const accentColor = isLastStep ? 'text-emerald-400' : 'text-[#42b4ff]';
  const accentBg = isLastStep ? 'bg-emerald-500/10' : 'bg-[#42b4ff]/10';
  const accentBorder = isLastStep ? 'border-emerald-500/30' : 'border-[#42b4ff]/30';

  return (
    <div className="relative flex flex-col md:flex-row gap-6 md:gap-10 items-start">
      {/* Step Number & Icon */}
      <div className="flex items-center md:items-start gap-4 md:w-16 md:shrink-0 relative z-10">
        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 border ${accentBg} ${accentBorder} backdrop-blur-sm shadow-xl bg-[#0f151e]`}>
          <Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${accentColor}`} />
        </div>
      </div>

      {/* Content (Title & Bullet Points) */}
      <div className="md:w-1/3 pt-1">
        <div className={`text-xs sm:text-sm font-bold font-mono tracking-widest ${accentColor} mb-1.5`}>
          PASO {stepData.step}
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-snug">
          {stepData.title}
        </h3>

        {stepData.bullets && stepData.bullets.length > 0 ? (
          <ul className="space-y-2.5">
            {stepData.bullets.map((bullet, bIdx) => (
              <li key={bIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <ChevronRight className={`w-3.5 h-3.5 ${accentColor} shrink-0 mt-1`} />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {stepData.description}
          </p>
        )}
      </div>

      {/* Images gallery */}
      <div className="w-full md:w-auto md:flex-1 overflow-hidden">
        <div
          className={`flex ${
            stepData.images.length > 1
              ? 'overflow-x-auto pb-4 snap-x snap-mandatory gap-4 scrollbar-thin scrollbar-thumb-[#253241] scrollbar-track-transparent'
              : 'gap-4'
          }`}
        >
          {stepData.images.map((img, imgIdx) => (
            <RedemptionImagePreview
              key={imgIdx}
              image={img}
              onOpenLightbox={onOpenLightbox}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
