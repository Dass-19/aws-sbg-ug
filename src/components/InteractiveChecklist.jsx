import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, RotateCcw, Lock, Sparkles, Check, Zap, Eye, ExternalLink, X } from 'lucide-react';
import confetti from 'canvas-confetti';

const INITIAL_TASKS = [
  { id: 'sign-in', text: 'Iniciar sesión en Builder Center con mi AWS Builder ID', done: false },
  { id: 'sheer-id', text: 'Verificar estatus estudiantil en SheerID (Nombre, Universidad de Guayaquil y correo)', done: false },
  { id: 'profile-photo-about', text: 'Completar perfil en Builder Center (Subir foto y llenar sección About)', done: false },
  { id: 'unlock-premium', text: 'Activar recompensa de bienvenida: 12 meses de Skill Builder Premium ($449 USD de valor)', done: false },
  { id: 'badges-7', text: 'Alcanzar 7 Badges publicando y comentando (Desbloquea $10 USD en créditos de AWS)', done: false },
  { id: 'badges-14', text: 'Alcanzar 14 Badges de comunidad (Desbloquea otros $20 USD en créditos de AWS)', done: false },
  { id: 'badges-21', text: 'Alcanzar 21 Badges de comunidad (Desbloquea Voucher 100% Certificación Foundational $100 USD)', done: false },
];

export default function InteractiveChecklist() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('aws_ug_verification_checklist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === INITIAL_TASKS.length) {
          return parsed;
        }
      }
      return INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  const [justUnlockedId, setJustUnlockedId] = useState(null);
  const [shakeId, setShakeId] = useState(null);
  const [plusModalOpen, setPlusModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('aws_ug_verification_checklist', JSON.stringify(tasks));
    } catch (e) {
      console.error(e);
    }
  }, [tasks]);

  const toggleTask = (index) => {
    const task = tasks[index];
    const isUnlocked = index === 0 || tasks[index - 1].done;

    // Si está bloqueado, generar efecto de shake y aviso visual
    if (!isUnlocked) {
      setShakeId(task.id);
      setTimeout(() => setShakeId(null), 500);
      return;
    }

    // Si ya estaba completado y el usuario lo desmarca:
    if (task.done) {
      // Desmarcar este y bloquear los siguientes que dependían de él
      const updated = tasks.map((t, i) => {
        if (i >= index) return { ...t, done: false };
        return t;
      });
      setTasks(updated);
      setJustUnlockedId(null);
      return;
    }

    // Si se va a completar:
    const updated = tasks.map((t, i) => {
      if (i === index) return { ...t, done: true };
      return t;
    });

    setTasks(updated);

    // Confeti celebrando el paso marcado
    confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.75 },
      colors: ['#38bdf8', '#0284c7', '#ff9900', '#f59e0b', '#22c55e'],
    });

    // Desbloqueo del siguiente paso con animación
    if (index + 1 < tasks.length) {
      const nextTask = tasks[index + 1];
      setJustUnlockedId(nextTask.id);

      // Segundo confeti suave para el desbloqueo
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

    // Si completó todos los pasos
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
      {/* Subtle ambient station glow */}
      <div className="absolute top-1/2 left-10 -translate-y-1/2 w-[500px] h-[350px] bg-blue-600/[0.05] blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Card wrapper */}
        <div className="bg-gradient-to-b from-slate-900 to-[#0c1220] border border-cyan-500/30 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl relative overflow-hidden">
          {/* Subtle glow */}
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

          {/* Tasks List with Sequential Unlocking */}
          <div className="space-y-2">
            {tasks.map((task, index) => {
              const isUnlocked = index === 0 || tasks[index - 1].done;
              const isJustUnlocked = justUnlockedId === task.id;
              const isShaking = shakeId === task.id;
              const isCurrentActive = !task.done && isUnlocked;

              return (
                <div
                  key={task.id}
                  onClick={() => toggleTask(index)}
                  className={`py-2.5 px-3.5 rounded-xl border transition-all duration-300 select-none flex items-center justify-between gap-3 ${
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
                            setPlusModalOpen(true);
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
                            setShakeId(task.id);
                            setTimeout(() => setShakeId(null), 500);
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
            })}
          </div>

        </div>

      </div>

      {/* Modal Plus Recurso Recomendado */}
      {plusModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300 animate-fadeIn"
          onClick={() => setPlusModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-[#0d1424] border border-amber-500/40 rounded-2xl p-6 shadow-2xl shadow-black/90 text-left space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                    Plus de parte de nosotros
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                    Simulacro de Examen CLF-C02
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPlusModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Para complementar tus <strong className="text-white">12 meses de AWS Skill Builder Premium</strong>, desde el equipo de AWS Student Builder Group UG te compartimos este plus: un simulacro gratuito con preguntas actualizadas para que practiques y asegures con nosotros tu certificación oficial de <strong className="text-cyan-400">AWS Certified Cloud Practitioner</strong>.
            </p>

            {/* Link Preview Card */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[11px] truncate">
                  jemjaf.com/certificaciones/aws/clf-c02/
                </span>
                <span className="text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 shrink-0">
                  100% Gratuito
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Banco de preguntas, temporizador y revisión por dominios clave: Cómputo, Seguridad, Arquitectura Cloud y Facturación.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <a
                href="https://jemjaf.com/certificaciones/aws/clf-c02/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:flex-1 py-2.5 px-4 bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
              >
                <span>Abrir Simulacro en jemjaf.com</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => setPlusModalOpen(false)}
                className="w-full sm:w-auto py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
