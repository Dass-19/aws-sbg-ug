import React from 'react';
import { CheckCircle2, Circle, Lock, Sparkles, Check, Zap, Eye } from 'lucide-react';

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
      className={`py-2.5 px-3.5 rounded-xl border transition-all duration-300 select-none flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42b4ff] ${
        isShaking
          ? 'animate-shake border-red-500/60 bg-red-950/20'
          : isJustUnlocked
          ? 'animate-unlock bg-[#42b4ff]/20 border-[#42b4ff] text-white ring-2 ring-[#42b4ff]'
          : task.done
          ? 'bg-[#161d26]/80 border-[#42b4ff]/40 text-slate-200 cursor-pointer hover:bg-[#1a232f]'
          : isCurrentActive
          ? 'bg-[#1c2430] border-[#42b4ff]/70 text-white ring-1 ring-[#42b4ff]/40 hover:border-[#42b4ff] cursor-pointer'
          : 'bg-[#0f141c]/60 border-[#253241]/80 text-slate-500 opacity-60 cursor-not-allowed'
      }`}
      title={!isUnlocked ? 'Te recomendamos completar el paso anterior para desbloquear este' : ''}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <span className="w-8 h-8 grid place-items-center shrink-0 bg-sbg-blue text-sbg-onAccent font-mono text-xs">
          {String(index + 1).padStart(2, '0')}
        </span>
        {task.done ? (
          <CheckCircle2 className="w-4 h-4 text-[#42b4ff] shrink-0" />
        ) : isCurrentActive ? (
          <Circle className="w-4 h-4 text-[#42b4ff] shrink-0 animate-pulse" />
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

        {/* Eye Button for unlock-premium */}
        {task.id === 'unlock-premium' && (
          task.done ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenModal();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sbg-orange/25 hover:bg-sbg-orange/35 border border-amber-400/50 text-amber-300 text-[10px] sm:text-[11px] font-semibold transition-all hover:scale-105 shrink-0 cursor-pointer ml-1 animate-pulse"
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
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0f151e] border border-[#253241] text-slate-500 text-[10px] shrink-0 ml-1 cursor-not-allowed opacity-75 hover:opacity-100"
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
          <span className="text-[10px] font-semibold text-[#42b4ff] bg-[#42b4ff]/10 border border-[#42b4ff]/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Check className="w-3 h-3 text-[#42b4ff] shrink-0" />
            Completado
          </span>
        ) : isJustUnlocked ? (
          <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 rounded-full inline-flex items-center gap-1 animate-bounce">
            <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
            ¡Desbloqueado!
          </span>
        ) : isCurrentActive ? (
          <span className="text-[10px] font-semibold text-[#60c3ff] bg-[#42b4ff]/15 border border-[#42b4ff]/40 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-[#42b4ff] shrink-0" />
            Tu siguiente paso
          </span>
        ) : (
          <span className="text-[10px] text-slate-500 bg-[#0f151e] border border-[#253241] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Lock className="w-2.5 h-2.5 shrink-0" />
            Bloqueado
          </span>
        )}
      </div>
    </div>
  );
}
