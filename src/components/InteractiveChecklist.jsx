import React, { useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { INITIAL_TASKS } from '@/data/checklistData';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import ChecklistItem from '@/components/ChecklistItem';
import ChecklistModal from '@/components/ChecklistModal';

export default function InteractiveChecklist() {
  const [tasks, setTasks] = useLocalStorage('aws_ug_verification_checklist', INITIAL_TASKS);
  const [justUnlockedId, setJustUnlockedId] = useState(null);
  const [shakeId, setShakeId] = useState(null);
  const [plusModalOpen, setPlusModalOpen] = useState(false);

  const triggerShake = (taskId) => {
    setShakeId(taskId);
    setTimeout(() => setShakeId(null), 500);
  };

  const toggleTask = (index) => {
    const task = tasks[index];
    const isUnlocked = index === 0 || tasks[index - 1].done;

    if (!isUnlocked) {
      triggerShake(task.id);
      return;
    }

    if (task.done) {
      const updated = tasks.map((t, i) => {
        if (i >= index) return { ...t, done: false };
        return t;
      });
      setTasks(updated);
      setJustUnlockedId(null);
      return;
    }

    const updated = tasks.map((t, i) => {
      if (i === index) return { ...t, done: true };
      return t;
    });

    setTasks(updated);

    confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.75 },
      colors: ['#38bdf8', '#0284c7', '#ff9900', '#f59e0b', '#22c55e'],
    });

    if (index + 1 < tasks.length) {
      const nextTask = tasks[index + 1];
      setJustUnlockedId(nextTask.id);

      setTimeout(() => {
        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.7 },
          colors: ['#38bdf8', '#34d399', '#fbbf24'],
        });
      }, 250);

      setTimeout(() => {
        setJustUnlockedId(null);
      }, 2200);
    }

    const allDone = updated.every((t) => t.done);
    if (allDone) {
      setTimeout(() => {
        confetti({
          particleCount: 160,
          spread: 110,
          origin: { y: 0.6 },
          colors: ['#38bdf8', '#0284c7', '#ff9900', '#22c55e', '#a855f7'],
        });
      }, 350);
    }
  };

  const resetChecklist = () => {
    setTasks(INITIAL_TASKS);
    setJustUnlockedId(null);
    setShakeId(null);
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  return (
    <section id="tracker" className="py-14 sm:py-20 bg-gradient-to-b from-[#0a1224] via-[#0d1830] to-[#050812] relative overflow-hidden">
      <div className="absolute top-1/2 left-10 -translate-y-1/2 w-[500px] h-[350px] bg-blue-600/[0.05] blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-b from-slate-900 to-[#0c1220] border border-cyan-500/30 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-60 h-60 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Tu Checklist de Verificación
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Te preparamos esta lista para que marques tu avance en orden y desbloquees cada beneficio con nosotros.
              </p>
            </div>

            <button
              onClick={resetChecklist}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-lg self-start sm:self-auto transition-colors cursor-pointer"
              title="Reiniciar lista"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reiniciar</span>
            </button>
          </div>

          {/* Progress bar */}
          <div className="mb-4 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
              <span className="text-slate-300">Progreso del Estudiante</span>
              <span className="text-cyan-400 font-mono text-sm">{progressPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5 flex-wrap">
              <span>{completedCount} de {tasks.length} pasos completados</span>
              {progressPercent === 100 && (
                <span className="text-amber-300 font-semibold inline-flex items-center gap-1">
                  — ¡Felicidades! Lograste desbloquear todos los beneficios junto a la comunidad
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                </span>
              )}
            </p>
          </div>

          {/* Tasks List */}
          <div className="space-y-2">
            {tasks.map((task, index) => (
              <ChecklistItem
                key={task.id}
                task={task}
                index={index}
                isUnlocked={index === 0 || tasks[index - 1].done}
                isJustUnlocked={justUnlockedId === task.id}
                isShaking={shakeId === task.id}
                isCurrentActive={!task.done && (index === 0 || tasks[index - 1].done)}
                onToggle={toggleTask}
                onOpenModal={() => setPlusModalOpen(true)}
                onTriggerShake={triggerShake}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Accessible Modal */}
      <ChecklistModal
        isOpen={plusModalOpen}
        onClose={() => setPlusModalOpen(false)}
      />
    </section>
  );
}
