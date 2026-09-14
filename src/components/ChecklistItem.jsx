import React from 'react';
import { CheckCircle2, Circle, Lock, Sparkles, Check, Zap, Eye } from 'lucide-react';

/**
 * Accessible, keyboard-interactive task item for the verification checklist.
 * Supports Space and Enter keys, ARIA checkbox attributes, and gamified animations.
 */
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
  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onToggle(index);
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={task.done}
      aria-disabled={!isUnlocked}
      tabIndex={isUnlocked ? 0 : -1}
      onKeyDown={handleKeyDown}
      onClick={() => onToggle(index)}
      className={`py-2.5 px-3.5 rounded-xl border transition-all duration-300 select-none flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
        isShaking
          ? 'animate-shake border-red-500/60 bg-red-950/20'
          : isJustUnlocked
          ? 'animate-unlock bg-cyan-950/40 border-cyan-400 text-white ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/30'
          : task.done
          ? 'bg-cyan-950/20 border-cyan-500/40 text-slate-200 cursor-pointer hover:bg-cyan-950/30'
          : isCurrentActive
          ? 'bg-slate-900/90 border-cyan-500/60 text-white shadow-md shadow-cyan-950/50 ring-1 ring-cyan-400/40 hover:border-cyan-400 cursor-pointer'
          : 'bg-slate-950/30 border-slate-900/90 text-slate-500 opacity-60 cursor-not-allowed'
      }`}
      title={!isUnlocked ? 'Te recomendamos completar el paso anterior para desbloquear este' : ''}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {task.done ? (
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
        ) : isCurrentActive ? (
          <Circle className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse" />
        ) : (
          <Lock className="w-4 h-4 text-slate-600 shrink-0" />
        )}

        <span
          className={`text-xs sm:text-sm leading-snug truncate sm:whitespace-normal ${
            task.done
              ? 'line-through text-slate-400 font-normal'
              : isCurrentActive
              ? 'font-semibold text-slate-100'
              : 'text-slate-500 font-normal'
          }`}
        >
          {task.text}
        </span>

        {/* Eye Button for unlock-premium - Locked until marked */}
        {task.id === 'unlock-premium' && (
          task.done ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenModal();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/25 to-orange-500/25 hover:from-amber-500/35 hover:to-orange-500/35 border border-amber-400/50 text-amber-300 text-[10px] sm:text-[11px] font-semibold transition-all hover:scale-105 shrink-0 shadow-sm cursor-pointer ml-1 animate-pulse"
              title="¡Desbloqueado! Ver recurso plus de la comunidad: Simulacro CLF-C02"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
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
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/60 border border-slate-800 text-slate-500 text-[10px] shrink-0 ml-1 cursor-not-allowed opacity-75 hover:opacity-100"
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
          <span className="text-[10px] font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Check className="w-3 h-3 text-cyan-400 shrink-0" />
            Completado
          </span>
        ) : isJustUnlocked ? (
          <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 rounded-full inline-flex items-center gap-1 animate-bounce">
            <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
            ¡Desbloqueado!
          </span>
        ) : isCurrentActive ? (
          <span className="text-[10px] font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-cyan-400 shrink-0" />
            Tu siguiente paso
          </span>
        ) : (
          <span className="text-[10px] text-slate-500 bg-slate-900/60 border border-slate-800 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Lock className="w-2.5 h-2.5 shrink-0" />
            Bloqueado
          </span>
        )}
      </div>
    </div>
  );
}
