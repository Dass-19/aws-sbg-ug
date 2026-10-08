import React, { useState } from 'react';
import { SectionHeader } from '@/components/ui';
import { INITIAL_VERIFICATION_STEPS, POST_VERIFICATION_STEPS } from '@/data/stepsData';
import { REDEMPTION_STEPS } from '@/data/redemptionData';
import { StepTimeline, RedemptionHelpCard } from '@/components/sections/RedemptionGuide';
import { ShieldCheck, Gift, Trophy, ArrowDown } from 'lucide-react';

const PHASES = [
  {
    id: 'fase-1',
    number: '01',
    label: 'Fase 1: Verificación SheerID',
    shortLabel: 'Verificación',
    desc: '3 pasos · Validación institucional',
    icon: ShieldCheck,
    border: 'border-[#42b4ff]/40',
    bg: 'bg-[#42b4ff]/10',
    text: 'text-[#42b4ff]',
  },
  {
    id: 'fase-2',
    number: '02',
    label: 'Fase 2: Canje en Skill Builder',
    shortLabel: 'Canje',
    desc: '7 pasos · Cupón del 100% ($449 USD)',
    icon: Gift,
    border: 'border-sbg-purple/40',
    bg: 'bg-sbg-purple/10',
    text: 'text-sbg-purple',
  },
  {
    id: 'fase-3',
    number: '03',
    label: 'Fase 3: Créditos & Badges',
    shortLabel: 'Recompensas',
    desc: 'Acumula $30 créditos + Voucher',
    icon: Trophy,
    border: 'border-sbg-orange/40',
    bg: 'bg-sbg-orange/10',
    text: 'text-sbg-orange',
  },
];

export default function GuidePage() {
  const [activePhase, setActivePhase] = useState('fase-1');

  const scrollToPhase = (id) => {
    setActivePhase(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="animate-in fade-in duration-200 py-6 sm:py-10 space-y-12">
      {/* Master Overview Header */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="mb-3 font-mono text-xs sm:text-sm tracking-tight">
            <span className="text-slate-500 mr-2">bash</span>
            <span className="text-[#94a3b8]">$ ./activar-beneficios.sh --fases 1,2,3</span>
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Guía Paso a Paso de Verificación y Canje
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Te guiamos desde la validación de tu estatus estudiantil con SheerID en AWS Builder Center hasta la activación de tu suscripción anual gratuita y el canje de tus primeros créditos de nube.
          </p>
        </div>

        {/* Phase Quick Selector Stepper */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {PHASES.map((p) => {
            const Icon = p.icon;
            const isSelected = activePhase === p.id;

            return (
              <button
                key={p.id}
                onClick={() => scrollToPhase(p.id)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? `${p.border} ${p.bg} shadow-lg shadow-black/40 scale-[1.02]`
                    : 'bg-[#141b24] border-[#253241] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 grid place-items-center bg-sbg-blue text-sbg-onAccent font-mono text-xs">
                      <span className="sr-only">Fase </span>{p.number}
                    </span>
                    <div className={`w-8 h-8 rounded-xl ${p.bg} border ${p.border} flex items-center justify-center`}>
                      <Icon className={`w-4 h-4 ${p.text}`} />
                    </div>
                  </div>
                  <ArrowDown className={`w-3.5 h-3.5 ${p.text} opacity-60 group-hover:translate-y-0.5 transition-transform`} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">
                  {p.shortLabel}
                </h3>
                <p className="text-[12px] text-slate-400">
                  {p.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Fase 1: Verificación de Estudiante */}
      <section id="fase-1" className="scroll-mt-20 py-8 bg-gradient-to-b from-[#101520]/70 via-[#111722]/70 to-[#0d1219]/70 relative overflow-hidden border-y border-[#253241]/50">
        <div className="absolute top-1/3 -right-20 w-[500px] h-[350px] bg-sbg-blue/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <SectionHeader
            badge="Fase 1: Verificación SheerID"
            code={{ lang: 'yaml', line: "fase: 1  # verificación" }}
            title="Paso a paso: Valida tu condición de estudiante"
            subtitle="Es un proceso 100% gratuito. Sigue estos 3 pasos para validar tu condición académica en AWS Builder Center y habilitar tu suscripción anual."
          />
          <StepTimeline steps={INITIAL_VERIFICATION_STEPS} accent="blue" />
        </div>
      </section>

      {/* Fase 2: Canje de Código en Skill Builder */}
      <section id="fase-2" className="scroll-mt-20 py-8 bg-gradient-to-b from-[#0d1219]/70 via-[#101620]/70 to-[#0d1219]/70 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
        <div className="absolute -top-12 -right-20 w-[550px] h-[400px] bg-sbg-purple/10 blur-[140px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <SectionHeader
            badge="Fase 2: Canje del Código"
            code={{ lang: 'yaml', line: "fase: 2  # canje" }}
            title="Aplica tu suscripción anual de $449 USD a $0"
            subtitle="Una vez aprobada tu verificación, copia el código que recibes en Builder Center y canjéalo en Skill Builder siguiendo estos 7 pasos."
          />
          <StepTimeline steps={REDEMPTION_STEPS} accent="purple" />
        </div>
      </section>

      {/* Fase 3: Comunidad, Badges y Premios */}
      <section id="fase-3" className="scroll-mt-20 py-8 bg-gradient-to-b from-[#0d1219]/70 via-[#16202e]/70 to-[#0b1018]/70 relative overflow-hidden border-t border-[#253241]/50">
        <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-sbg-orange/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <SectionHeader
            badge="Fase 3: Comunidad, Badges y Premios"
            code={{ lang: 'yaml', line: "fase: 3  # badges" }}
            title="Continúa tu ruta: Suma Badges y Reclama Premios"
            subtitle="Con tu suscripción activa, sigue acumulando logros en AWS Builder Center junto a la comunidad UG para ganar hasta $30 USD en créditos y tu voucher de certificación."
          />
          <StepTimeline steps={POST_VERIFICATION_STEPS} accent="orange" />

          {/* Quick Info & Direct Support Card */}
          <div className="mt-14 max-w-4xl mx-auto">
            <RedemptionHelpCard />
          </div>
        </div>
      </section>
    </div>
  );
}
