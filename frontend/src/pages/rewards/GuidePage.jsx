import React, { useState } from 'react';
import { SectionHeader } from '@/components/ui';
import { INITIAL_VERIFICATION_STEPS, POST_VERIFICATION_STEPS } from '@data/stepsData';
import { REDEMPTION_STEPS } from '@data/redemptionData';
import { StepTimeline, RedemptionHelpCard } from '@/components/sections/RedemptionGuide';
import { ShieldCheck, Gift, Trophy, ArrowDown } from 'lucide-react';
import { DarkPage, PageHero, LightZone } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';

// Una fase = un color Builder (mismo color que su StepTimeline). Clases completas para que Tailwind las conserve.
const PHASES = [
  {
    id: 'fase-1',
    number: '01',
    label: 'Fase 1: Verificación SheerID',
    shortLabel: 'Verificación',
    desc: '3 pasos · Validación institucional',
    icon: ShieldCheck,
    fill: 'bg-builder-blue',
  },
  {
    id: 'fase-2',
    number: '02',
    label: 'Fase 2: Canje en Skill Builder',
    shortLabel: 'Canje',
    desc: '7 pasos · Cupón del 100% ($449 USD)',
    icon: Gift,
    fill: 'bg-builder-purple',
  },
  {
    id: 'fase-3',
    number: '03',
    label: 'Fase 3: Créditos & Badges',
    shortLabel: 'Recompensas',
    desc: 'Acumula $30 créditos + Voucher',
    icon: Trophy,
    fill: 'bg-builder-orange',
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
    <DarkPage className="animate-in fade-in duration-200">
      <PageHero
        code={{ lang: 'bash', line: "$ ./activar-beneficios.sh --fases 1,2,3" }}
        title="Guía Paso a Paso de Verificación y Canje"
        subtitle="Te guiamos desde la validación de tu estatus estudiantil con SheerID en AWS Builder Center hasta la activación de tu suscripción anual gratuita y el canje de tus primeros créditos de nube."
        identity={SECTION_IDENTITY.guide}
      />

      <LightZone className="pb-14">
        {/* Selector de fases: celdas separadas por líneas de 1px; la activa va en negro */}
        <div className="pt-10 sm:pt-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black/15 border-y border-black/15">
            {PHASES.map((p) => {
              const Icon = p.icon;
              const isSelected = activePhase === p.id;

              return (
                <button
                  key={p.id}
                  onClick={() => scrollToPhase(p.id)}
                  className={`px-6 py-4 text-left transition-colors duration-200 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-builder-blue ${
                    isSelected ? 'bg-black text-white' : 'bg-white text-black hover:bg-builder-paper'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <span className={`w-8 h-8 grid place-items-center font-mono text-xs border ${isSelected ? 'border-white/40' : 'border-black'}`}>
                        <span className="sr-only">Fase </span>{p.number}
                      </span>
                      <span className={`w-8 h-8 grid place-items-center text-black ${p.fill}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>
                    <ArrowDown className={`w-3.5 h-3.5 ${isSelected ? 'text-white/70' : 'text-black/50'} group-hover:translate-y-0.5 transition-transform motion-reduce:transition-none`} />
                  </div>
                  <h3 className="font-mono font-normal text-sm mb-1">
                    {p.shortLabel}
                  </h3>
                  <p className={`text-[12px] ${isSelected ? 'text-white/65' : 'text-black/55'}`}>
                    {p.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fase 1: Verificación de Estudiante */}
        <section id="fase-1" className="scroll-mt-20 pt-14">
          <PhaseHeader
            code={{ lang: 'yaml', line: "fase: 1  # verificación" }}
            title="Paso a paso: Valida tu condición de estudiante"
            subtitle="Es un proceso 100% gratuito. Sigue estos 3 pasos para validar tu condición académica en AWS Builder Center y habilitar tu suscripción anual."
          />
          <StepTimeline steps={INITIAL_VERIFICATION_STEPS} accent="blue" />
        </section>

        {/* Fase 2: Canje de Código en Skill Builder */}
        <section id="fase-2" className="scroll-mt-20 pt-14">
          <PhaseHeader
            code={{ lang: 'yaml', line: "fase: 2  # canje" }}
            title="Aplica tu suscripción anual de $449 USD a $0"
            subtitle="Una vez aprobada tu verificación, copia el código que recibes en Builder Center y canjéalo en Skill Builder siguiendo estos 7 pasos."
          />
          <StepTimeline steps={REDEMPTION_STEPS} accent="purple" />
        </section>

        {/* Fase 3: Comunidad, Badges y Premios */}
        <section id="fase-3" className="scroll-mt-20 pt-14">
          <PhaseHeader
            code={{ lang: 'yaml', line: "fase: 3  # badges" }}
            title="Continúa tu ruta: Suma Badges y Reclama Premios"
            subtitle="Con tu suscripción activa, sigue acumulando logros en AWS Builder Center junto a la comunidad UG para ganar hasta $30 USD en créditos y tu voucher de certificación."
          />
          <StepTimeline steps={POST_VERIFICATION_STEPS} accent="orange" />

          {/* Ayuda y soporte directo */}
          <RedemptionHelpCard />
        </section>
      </LightZone>
    </DarkPage>
  );
}

/** Encabezado secundario (claro) de cada fase, alineado con el texto del PageHero. */
function PhaseHeader(props) {
  return (
    <div className="px-6 sm:px-10">
      <SectionHeader {...props} align="left" />
    </div>
  );
}
