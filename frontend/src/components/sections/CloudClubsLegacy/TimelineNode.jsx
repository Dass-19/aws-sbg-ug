import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

const line = 'border-black/15';

export default function TimelineNode({ milestone, index, totalMilestones, onOpenLightbox }) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 4) * 120;

  const Icon = milestone.icon;
  const hasImages = milestone.images?.length > 0;
  const isLast = index === totalMilestones - 1;
  const accentColor = milestone.accentColor || (isLast ? 'text-builder-greenDark' : 'text-builder-blue');

  return (
    <li
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`group grid md:grid-cols-[96px_minmax(0,1fr)] bg-white/90 backdrop-blur-[1px] text-black border ${line} transition-all duration-700 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 motion-reduce:opacity-100 motion-reduce:translate-y-0'
      }`}
    >
      {/* Columna del hito: número en naranja (identidad Legacy) + ícono. Su borde derecho es la línea del tiempo */}
      <div className={`flex md:flex-col border-b md:border-b-0 md:border-r ${line}`}>
        <span className="w-14 md:w-full aspect-square grid place-items-center bg-builder-orange text-black font-mono text-lg md:text-2xl">
          {milestone.step || String(index + 1).padStart(2, '0')}
        </span>
        <span className={`w-14 md:w-full aspect-square grid place-items-center border-l md:border-l-0 md:border-t ${line}`}>
          <Icon className={`w-9 h-9 md:w-12 md:h-12 ${accentColor} transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none`} />
        </span>
      </div>

      <div className={`p-6 sm:p-8 flex flex-col ${hasImages ? 'lg:flex-row' : ''} gap-6 lg:gap-10 min-w-0`}>
        {/* Contenido: título, año y viñetas */}
        <div className={hasImages ? 'lg:w-1/3 shrink-0' : 'max-w-2xl'}>
          {milestone.year && (
            <p className="font-mono text-xs sm:text-sm text-black/50 mb-2">{milestone.year}</p>
          )}
          <h3 className="font-mono font-normal text-xl sm:text-2xl leading-snug mb-4">
            {milestone.title}
          </h3>

          {milestone.bullets && milestone.bullets.length > 0 ? (
            <ul className="space-y-2.5">
              {milestone.bullets.map((bullet, bIdx) => (
                <li
                  key={bIdx}
                  className="flex items-start gap-2 text-xs sm:text-sm text-black/70 leading-relaxed group/item hover:text-black transition-colors"
                >
                  <ChevronRight className={`w-3.5 h-3.5 ${accentColor} shrink-0 mt-1 transition-transform group-hover/item:translate-x-1 duration-200 motion-reduce:transition-none`} />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs sm:text-sm text-black/70 leading-relaxed">
              {milestone.description}
            </p>
          )}
        </div>

        {/* Galería: fotos sin esquinas redondeadas, enmarcadas con línea de 1px */}
        {hasImages && (
          <div className="min-w-0 flex-1">
            <div className={`flex items-start gap-4 ${milestone.images.length > 1 ? 'overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin' : ''}`}>
              {milestone.images.map((img, idx) => (
                <button
                  type="button"
                  key={idx}
                  className={`group/img relative shrink-0 w-full sm:w-[360px] md:w-[400px] h-60 sm:h-64 border ${line} hover:border-builder-orange overflow-hidden snap-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-builder-orange`}
                  onClick={() => onOpenLightbox && onOpenLightbox(img)}
                  aria-label={img.alt ? `Ampliar foto: ${img.alt}` : 'Ampliar imagen de la comunidad'}
                >
                  <img src={img.src} alt="" className="w-full h-full object-cover select-none" loading="lazy" />
                  <span className="absolute left-0 bottom-0 px-3 py-2 bg-black text-white font-mono text-xs opacity-0 group-hover/img:opacity-100 group-focus-visible/img:opacity-100 transition-opacity">
                    Ampliar foto
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
