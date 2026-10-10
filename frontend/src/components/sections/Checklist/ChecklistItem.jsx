import React from 'react';
import { CheckCircle2, Circle, Lock, Sparkles, Check, Zap, Eye } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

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
      className={`py-2.5 px-3.5 rounded-xl border select-none flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F47AD] transition-all duration-500 ease-out hover:-translate-y-0.5 ${
        isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${
        isShaking
          ? 'animate-shake border-red-400 bg-red-50 text-red-700'
          : isJustUnlocked
          ? 'animate-unlock bg-blue-50 border-[#0F47AD] text-[#0F47AD] ring-2 ring-[#0F47AD]'
          : task.done
          ? 'bg-slate-50/70 border-slate-200 text-slate-500 cursor-pointer hover:bg-slate-100/70 shadow-xs hover:border-slate-300'
          : isCurrentActive
          ? 'bg-white border-[#0F47AD] text-slate-900 ring-1 ring-[#0F47AD]/30 hover:border-[#0F47AD] cursor-pointer shadow-md'
          : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
      }`}
      title={!isUnlocked ? 'Te recomendamos completar el paso anterior para desbloquear este' : ''}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <span className="w-8 h-8 grid place-items-center shrink-0 bg-[#0F47AD] text-white font-mono text-xs font-bold rounded-lg">
          {String(index + 1).padStart(2, '0')}
        </span>
        {task.done ? (
          <CheckCircle2 className="w-4 h-4 text-[#0F47AD] shrink-0" />
        ) : isCurrentActive ? (
          <Circle className="w-4 h-4 text-[#0F47AD] shrink-0 animate-pulse" />
        ) : (
          <Lock className="w-4 h-4 text-slate-400 shrink-0" />
        )}

        <span
          className={`text-xs sm:text-sm leading-snug truncate sm:whitespace-normal ${
            task.done
              ? 'line-through text-slate-400 font-normal'
              : isCurrentActive
              ? 'font-semibold text-slate-900'
              : 'text-slate-500 font-normal'
          }`}
        >
          {task.text}
        </span>

        {/* Eye Button for unlock-premium */}
        {task.id === 'unlock-premium' && (
          task.done ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenModal();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-[10px] sm:text-[11px] font-semibold transition-all hover:scale-105 shrink-0 cursor-pointer ml-1 animate-pulse shadow-xs"
              title="¡Desbloqueado! Ver recurso plus de la comunidad: Simulacro CLF-C02"
            >
              <Eye className="w-3.5 h-3.5 text-amber-600" />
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
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-400 text-[10px] shrink-0 ml-1 cursor-not-allowed opacity-75 hover:opacity-100"
              title="Se desbloquea al marcar este paso como completado"
            >
              <Lock className="w-2.5 h-2.5" />
              <span className="hidden sm:inline">Plus: Simulacro (Bloqueado)</span>
              <span className="sm:hidden">Plus bloqueado</span>
            </button>
          )
        )}
      </div>

      {/* Gamification Status Badge */}
      <div className="shrink-0">
        {task.done ? (
          <span className="text-[10px] font-semibold text-[#0F47AD] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Check className="w-3 h-3 text-[#0F47AD] shrink-0" />
            Completado
          </span>
        ) : isJustUnlocked ? (
          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1 animate-bounce">
            <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
            ¡Desbloqueado!
          </span>
        ) : isCurrentActive ? (
          <span className="text-[10px] font-semibold text-[#0F47AD] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-[#0F47AD] shrink-0" />
            Tu siguiente paso
          </span>
        ) : (
          <span className="text-[10px] text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Lock className="w-2.5 h-2.5 shrink-0" />
            Bloqueado
          </span>
        )}
      </div>
    </div>
  );
}
