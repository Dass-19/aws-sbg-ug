import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { INITIAL_TASKS } from '@/data/checklistData';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import ChecklistHeader from './ChecklistHeader';
import ChecklistProgress from './ChecklistProgress';
import ChecklistItem from './ChecklistItem';
import ChecklistModal from './ChecklistModal';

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
      colors: ['#42b4ff', '#008be3', '#ff9900', '#f59e0b', '#22c55e'],
    });

    if (index + 1 < tasks.length) {
      const nextTask = tasks[index + 1];
      setJustUnlockedId(nextTask.id);

      setTimeout(() => {
        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.7 },
          colors: ['#42b4ff', '#34d399', '#fbbf24'],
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
          colors: ['#42b4ff', '#008be3', '#ff9900', '#22c55e', '#a855f7'],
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
    <section id="tracker" className="py-14 sm:py-20 bg-gradient-to-b from-[#0b1018] via-[#131c2a] to-[#0c111a] relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-1/3 -left-20 w-[500px] h-[350px] bg-emerald-500/15 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-10 -right-20 w-[450px] h-[350px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pixel-corners bg-[#161d26] border border-[#253241] rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-60 h-60 bg-[#42b4ff]/10 blur-3xl rounded-full pointer-events-none" />

          {/* Section Header */}
          <ChecklistHeader onReset={resetChecklist} />

          {/* Progress bar */}
          <ChecklistProgress
            completedCount={completedCount}
            totalCount={tasks.length}
            progressPercent={progressPercent}
          />

          {/* Tasks List */}
          <div className="space-y-2.5">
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
