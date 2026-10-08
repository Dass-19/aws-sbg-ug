import React from 'react';
import { Mail, Gift, PlusCircle, CreditCard, Tag, MousePointerClick, PartyPopper, ChevronRight, ArrowRight } from 'lucide-react';
import RedemptionImagePreview from './RedemptionImagePreview';

const STEP_ICONS = [Mail, Gift, PlusCircle, CreditCard, Tag, MousePointerClick, PartyPopper];

const DEFAULT_ACCENT = { block: 'bg-sbg-blue', text: 'text-sbg-blue', tint: 'bg-sbg-blue/10', border: 'border-sbg-blue/30' };

export default function RedemptionStepCard({ stepData, index, accent = DEFAULT_ACCENT, onOpenLightbox }) {
  const Icon = stepData.icon || STEP_ICONS[index] || Mail;
  const hasImages = stepData.images?.length > 0;
  const { block: numberBlock, text: accentColor, tint: accentBg, border: accentBorder } = accent;
  const numberTile = (extra) => (
    <span className={`w-10 h-10 place-items-center ${numberBlock} text-sbg-onAccent font-mono text-xs ${extra}`}>
      <span className="sr-only">Paso </span>{stepData.step}
    </span>
  );

  return (
    <div className="relative flex flex-col md:flex-row gap-6 md:gap-10 items-start">
      {/* Step Number & Icon */}
      <div className="flex items-center md:items-start gap-4 md:w-16 md:shrink-0 relative z-10">
        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 border ${accentBg} ${accentBorder} bg-[#0f151e]`}>
          <Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${accentColor}`} />
        </div>
        {numberTile('grid md:hidden')}
      </div>

      {/* Content (Title & Bullet Points) */}
      <div className={`${hasImages ? 'md:w-1/3' : 'md:flex-1 max-w-2xl'} pt-1`}>
        {numberTile('hidden md:grid mb-3')}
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

        {stepData.tip && (
          <div className="mt-4 p-3 rounded-xl bg-[#0f151e] border border-[#253241] text-xs sm:text-sm text-[#60c3ff] leading-relaxed">
            {stepData.tip}
          </div>
        )}

        {stepData.actionText && (
          <a
            href={stepData.actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold ${accentColor} hover:text-white transition-colors`}
          >
            <span>{stepData.actionText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Images gallery */}
      {hasImages && (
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
      )}
    </div>
  );
}
