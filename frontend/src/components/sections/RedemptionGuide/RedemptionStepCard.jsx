import React from 'react';
import {
  Mail,
  Gift,
  PlusCircle,
  CreditCard,
  Tag,
  MousePointerClick,
  PartyPopper,
  ChevronRight,
  ArrowRight,
  QrCode,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { ImageGalleryScroll } from '@components/ui';
import { useInView } from '@/hooks/useInView';
import { useClipboard } from '@/hooks/useClipboard';

const STEP_ICONS = [Mail, Gift, PlusCircle, CreditCard, Tag, MousePointerClick, PartyPopper];

const DEFAULT_ACCENT = { fill: 'bg-builder-blue', text: 'text-builder-blueDark', edge: 'border-l-builder-blue' };

export default function RedemptionStepCard({ stepData, index, accent = DEFAULT_ACCENT, onOpenLightbox }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const { copied, copy } = useClipboard();
  const delayMs = (index % 5) * 100;

  const Icon = stepData.icon || STEP_ICONS[index] || Mail;
  const hasImages = stepData.images?.length > 0;
  const hasInviteQr = Boolean(stepData.inviteQr);
  const hasRightMedia = hasImages || hasInviteQr;
  const { fill, text: accentText, edge } = accent;

  const numberTile = (extra) => (
    <span className={`w-10 h-10 place-items-center bg-black text-white font-mono text-xs ${extra}`}>
      <span className="sr-only">Paso </span>{stepData.step}
    </span>
  );

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`relative flex flex-col md:flex-row gap-6 md:gap-10 items-start px-6 py-6 sm:px-10 sm:py-8 group transition-all duration-700 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      {/* Número de paso + cuadro de color con el ícono */}
      <div className="flex items-center md:items-start gap-4 md:w-16 md:shrink-0">
        <div className={`w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center shrink-0 text-black ${fill}`}>
          <Icon className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>
        {numberTile('grid md:hidden')}
      </div>

      {/* Contenido (título y viñetas) */}
      <div className={`${hasRightMedia ? 'md:w-1/3' : 'md:flex-1 max-w-2xl'} pt-1`}>
        {numberTile('hidden md:grid mb-3')}
        <h3 className="font-mono font-normal text-xl sm:text-2xl text-black mb-3 leading-snug">
          {stepData.title}
        </h3>

        {stepData.bullets && stepData.bullets.length > 0 ? (
          <ul className="space-y-2.5">
            {stepData.bullets.map((bullet, bIdx) => (
              <li
                key={bIdx}
                className="flex items-start gap-2 text-xs sm:text-sm text-black/65 leading-relaxed"
              >
                <ChevronRight className={`w-3.5 h-3.5 ${accentText} shrink-0 mt-1`} />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
            {stepData.description}
          </p>
        )}

        {stepData.tip && (
          <div className={`mt-4 p-3.5 bg-builder-paper border border-black/15 border-l-4 ${edge} text-xs sm:text-sm text-black/80 leading-relaxed`}>
            {stepData.tip}
          </div>
        )}

        {stepData.actionText && (
          <a
            href={stepData.actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 font-mono text-xs sm:text-sm text-black underline underline-offset-4 hover:no-underline group/link"
          >
            <span className={`w-2.5 h-2.5 shrink-0 ${fill}`} aria-hidden="true" />
            <span>{stepData.actionText}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform motion-reduce:transition-none" />
          </a>
        )}
      </div>

      {/* Columna derecha: QR oficial de invitación (sustituye a la captura cuando existe) */}
      {hasInviteQr && !hasImages && (
        <div className="w-full md:flex-1">
          <div className="max-w-xl bg-white border border-black/15 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox?.({
                    src: stepData.inviteQr.src,
                    alt: stepData.inviteQr.alt,
                  })
                }
                aria-label="Ampliar código QR de invitación del SBG Leader"
                className="shrink-0 bg-white p-2.5 border border-black/15 hover:border-black transition-colors cursor-pointer"
              >
                <img
                  src={stepData.inviteQr.src}
                  alt={stepData.inviteQr.alt}
                  width="192"
                  height="192"
                  loading="lazy"
                  className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                />
              </button>

              <div className="min-w-0 flex-1 text-center sm:text-left space-y-3">
                <p className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm text-black">
                  <QrCode className={`w-4 h-4 ${accentText} shrink-0`} />
                  <span>{stepData.inviteQr.label}</span>
                </p>
                <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                  {stepData.inviteQr.hint}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                  <a
                    href={stepData.inviteQr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-black hover:bg-neutral-800 text-white font-mono text-xs sm:text-sm transition-colors"
                  >
                    <span>{stepData.inviteQr.ctaLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => copy(stepData.inviteQr.url)}
                    className="group/copy inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-black text-black hover:bg-black hover:text-white font-mono text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-builder-greenDark group-hover/copy:text-builder-green" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Galería de capturas (mismo componente que Legado) */}
      {hasImages && (
        <ImageGalleryScroll
          images={stepData.images}
          onOpenLightbox={onOpenLightbox}
        />
      )}
    </div>
  );
}
