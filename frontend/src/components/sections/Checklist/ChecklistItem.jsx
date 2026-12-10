import React from 'react';
import { CheckCircle2, Circle, Lock, Sparkles, Check, Zap, Eye } from 'lucide-react';
import { useInView } from '@hooks/useInView';

// Etiqueta de estado cuadrada en mono (zona clara, ADR-011).
const chip = 'text-[10px] font-mono px-2 py-0.5 inline-flex items-center gap-1';

export default function ChecklistItem({
  task,
  index,
  isUnlocked,
  isJustUnlocked,
  isShaking,
  isCurrentActive,
  onToggle,
  onOpenModal,
  onTriggerShake,
}) {
  const { ref, isInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const delayMs = (index % 6) * 60;

  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onToggle(index);
    }
  };

  // Número de paso: negro si está hecho, verde si es el siguiente, contorno si está bloqueado.
  const numberClass = task.done
    ? 'bg-black text-white'
    : isCurrentActive
    ? 'bg-builder-green text-black'
    : 'border border-black/20 text-black/40';

  // Paso recién desbloqueado: sin animate-unlock, cuyo keyframe (index.css) pinta un glow azul ajeno a Builder.
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      role="checkbox"
      aria-checked={task.done}
      aria-disabled={!isUnlocked}
      tabIndex={isUnlocked ? 0 : -1}
      onKeyDown={handleKeyDown}
      onClick={() => onToggle(index)}
      className={`py-2.5 px-4 sm:px-10 select-none flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black transition-all duration-500 ease-out motion-reduce:transition-none ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${
        isShaking
          ? 'animate-shake motion-reduce:animate-none bg-builder-pink text-black'
          : isJustUnlocked
          ? 'bg-white border-l-4 border-builder-green text-black'
          : task.done
          ? 'bg-white text-black/50 cursor-pointer hover:bg-builder-paper'
          : isCurrentActive
          ? 'bg-white text-black cursor-pointer hover:bg-builder-paper'
          : 'bg-white text-black/40 cursor-not-allowed'
      }`}
      title={!isUnlocked ? 'Te recomendamos completar el paso anterior para desbloquear este' : ''}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <span className={`w-8 h-8 grid place-items-center shrink-0 font-mono text-xs ${numberClass}`}>
          {String(index + 1).padStart(2, '0')}
        </span>
        {task.done ? (
          <CheckCircle2 className="w-4 h-4 text-builder-greenDark shrink-0" />
        ) : isCurrentActive ? (
          <Circle className="w-4 h-4 text-black shrink-0 animate-pulse motion-reduce:animate-none" />
        ) : (
          <Lock className="w-4 h-4 text-black/35 shrink-0" />
        )}

        <span
          className={`text-xs sm:text-sm leading-snug truncate sm:whitespace-normal ${
            task.done
              ? 'line-through text-black/45 font-normal'
              : isCurrentActive
              ? 'font-semibold text-black'
              : 'text-black/50 font-normal'
          }`}
        >
          {task.text}
        </span>

        {/* Botón del recurso plus en unlock-premium */}
        {task.id === 'unlock-premium' && (
          task.done ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenModal();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-builder-orange hover:bg-black hover:text-white text-black font-mono text-[10px] sm:text-[11px] transition-colors shrink-0 cursor-pointer ml-1 animate-pulse motion-reduce:animate-none"
              title="¡Desbloqueado! Ver recurso plus de la comunidad: Simulacro CLF-C02"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Plus UG: Simulacro CLF-C02</span>
              <span className="sm:hidden">Plus UG</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTriggerShake(task.id);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-black/15 text-black/45 font-mono text-[10px] shrink-0 ml-1 cursor-not-allowed hover:text-black/70"
              title="Se desbloquea al marcar este paso como completado"
            >
              <Lock className="w-2.5 h-2.5" />
              <span className="hidden sm:inline">Plus: Simulacro (Bloqueado)</span>
              <span className="sm:hidden">Plus bloqueado</span>
            </button>
          )
        )}
      </div>

      {/* Etiqueta de estado */}
      <div className="shrink-0">
        {task.done ? (
          <span className={`${chip} text-black/70 border border-black/20`}>
            <Check className="w-3 h-3 text-builder-greenDark shrink-0" />
            Completado
          </span>
        ) : isJustUnlocked ? (
          <span className={`${chip} bg-builder-green text-black animate-bounce motion-reduce:animate-none`}>
            <Sparkles className="w-3 h-3 shrink-0" />
            ¡Desbloqueado!
          </span>
        ) : isCurrentActive ? (
          <span className={`${chip} bg-black text-white`}>
            <Zap className="w-2.5 h-2.5 text-builder-green shrink-0" />
            Tu siguiente paso
          </span>
        ) : (
          <span className={`${chip} text-black/45 border border-black/15`}>
            <Lock className="w-2.5 h-2.5 shrink-0" />
            Bloqueado
          </span>
        )}
      </div>
    </div>
  );
}
