import React, { useState } from 'react';
import { INITIAL_TASKS } from '@data/checklistData';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { fireConfetti } from '@/utils/confetti';
import ChecklistProgress from './ChecklistProgress';
import ChecklistItem from './ChecklistItem';
import ChecklistModal from './ChecklistModal';
import { BUILDER } from '@constants';

// Confeti con la paleta Builder.
const { GREEN, BLUE, PURPLE, PINK, ORANGE } = BUILDER;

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
      colors: [GREEN, BLUE, ORANGE, PINK],
    });

    if (index + 1 < tasks.length) {
      const nextTask = tasks[index + 1];
      setJustUnlockedId(nextTask.id);

      setTimeout(() => {
        fireConfetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.7 },
          colors: [GREEN, BLUE],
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
          colors: [GREEN, BLUE, PURPLE, PINK, ORANGE],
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
    // Cuerpo de la zona clara: el título vive en el PageHero de ChecklistPage.
    <div className="pt-10 sm:pt-14 pb-14">
      <div className="space-y-8">
        <ChecklistProgress
          completedCount={completedCount}
          totalCount={tasks.length}
          progressPercent={progressPercent}
          onReset={resetChecklist}
        />

        {/* Pasos como celdas separadas por líneas de 1px (zona clara, ADR-011) */}
        <div className="grid grid-cols-1 gap-px bg-black/15 border-y border-black/15">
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
