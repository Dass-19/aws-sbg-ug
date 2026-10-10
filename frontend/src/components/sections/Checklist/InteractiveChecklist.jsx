import React, { useState } from 'react';
import { INITIAL_TASKS } from '@/data/checklistData';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import ChecklistHeader from './ChecklistHeader';
import ChecklistProgress from './ChecklistProgress';
import ChecklistItem from './ChecklistItem';
import ChecklistModal from './ChecklistModal';

const fireConfetti = async (options) => {
  const confetti = (await import('canvas-confetti')).default;
  confetti(options);
};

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

    fireConfetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.75 },
      colors: ['#42b4ff', '#008be3', '#ff9900', '#f59e0b', '#22c55e'],
    });

    if (index + 1 < tasks.length) {
      const nextTask = tasks[index + 1];
      setJustUnlockedId(nextTask.id);

      setTimeout(() => {
        fireConfetti({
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
        fireConfetti({
          particleCount: 160,
          spread: 110,
          origin: { y: 0.6 },
          colors: ['#42b4ff', '#008be3', '#ff9900', '#22c55e', '#ad5cff'],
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
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;
  const firstIncompleteIndex = tasks.findIndex((t) => !t.done);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-12 sm:pb-16">
      <ChecklistHeader onReset={resetChecklist} />

      <div className="mt-8 space-y-6">
        <ChecklistProgress
          completedCount={completedCount}
          totalCount={tasks.length}
          progressPercent={progressPercent}
        />

        <div className="space-y-3">
          {tasks.map((task, index) => {
            const isUnlocked = index === 0 || tasks[index - 1].done;
            const isCurrentActive = index === firstIncompleteIndex;

            return (
              <ChecklistItem
                key={task.id}
                task={task}
                index={index}
                isUnlocked={isUnlocked}
                isCurrentActive={isCurrentActive}
                isJustUnlocked={justUnlockedId === task.id}
                isShaking={shakeId === task.id}
                onToggle={() => toggleTask(index)}
                onOpenModal={() => setPlusModalOpen(true)}
                onTriggerShake={triggerShake}
              />
            );
          })}
        </div>
      </div>

      <ChecklistModal
        isOpen={plusModalOpen}
        onClose={() => setPlusModalOpen(false)}
      />
    </div>
  );
}
