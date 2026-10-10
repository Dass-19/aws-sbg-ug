import React from 'react';
import { Mail, Gift, PlusCircle, CreditCard, Tag, MousePointerClick, PartyPopper, ChevronRight, ArrowRight } from 'lucide-react';
import { ImageGalleryScroll } from '@components/ui';
import { useInView } from '@/hooks/useInView';

const STEP_ICONS = [Mail, Gift, PlusCircle, CreditCard, Tag, MousePointerClick, PartyPopper];

const DEFAULT_ACCENT = { block: 'bg-[#0F47AD]', text: 'text-[#0F47AD]', tint: 'bg-blue-50', border: 'border-blue-200' };

export default function RedemptionStepCard({ stepData, index, accent = DEFAULT_ACCENT, onOpenLightbox }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 5) * 100;

  const Icon = stepData.icon || STEP_ICONS[index] || Mail;
  const hasImages = stepData.images?.length > 0;
  const { block: numberBlock, text: accentColor, tint: accentBg, border: accentBorder } = accent;

  const numberTile = (extra) => (
    <span className={`w-10 h-10 place-items-center ${numberBlock} text-white font-mono text-xs rounded-xl shadow-xs transition-transform duration-300 group-hover:scale-105 ${extra}`}>
      <span className="sr-only">Paso </span>{stepData.step}
    </span>
  );

  return (
    <div 
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`relative flex flex-col md:flex-row gap-6 md:gap-10 items-start group transition-all duration-700 ease-out ${
        isInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
      }`}
    >
      {/* Step Number & Icon */}
      <div className="flex items-center md:items-start gap-4 md:w-16 md:shrink-0 relative z-10">
        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 border ${accentBg} ${accentBorder} bg-white shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md group-hover:border-[#0F47AD]/50`}>
          <Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${accentColor} transition-transform duration-300 group-hover:scale-110`} />
        </div>
        {numberTile('grid md:hidden')}
      </div>

      {/* Content (Title & Bullet Points) */}
      <div className={`${hasImages ? 'md:w-1/3' : 'md:flex-1 max-w-2xl'} pt-1`}>
        {numberTile('hidden md:grid mb-3')}
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 leading-snug group-hover:text-[#0F47AD] transition-colors duration-300">
          {stepData.title}
        </h3>

        {stepData.bullets && stepData.bullets.length > 0 ? (
          <ul className="space-y-2.5">
            {stepData.bullets.map((bullet, bIdx) => (
              <li 
                key={bIdx} 
                className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 leading-relaxed group/item hover:text-slate-900 transition-colors"
              >
                <ChevronRight className={`w-3.5 h-3.5 ${accentColor} shrink-0 mt-1 transition-transform group-hover/item:translate-x-1 duration-200`} />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {stepData.description}
          </p>
        )}

        {stepData.tip && (
          <div className="mt-4 p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs sm:text-sm text-[#0F47AD] leading-relaxed shadow-2xs hover:shadow-xs transition-shadow">
            {stepData.tip}
          </div>
        )}

        {stepData.actionText && (
          <a
            href={stepData.actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold ${accentColor} hover:underline transition-all group/link hover:translate-x-1 duration-200`}
          >
            <span>{stepData.actionText}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
          </a>
        )}
      </div>

      {/* Abstracted Images Gallery (Using same component as Legado) */}
      {hasImages && (
        <ImageGalleryScroll
          images={stepData.images}
          onOpenLightbox={onOpenLightbox}
        />
      )}
    </div>
  );
}
