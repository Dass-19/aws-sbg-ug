import React, { useState } from 'react';
import EventCard from './EventCard';
import { PageHero, LightZone } from '@/components/builder';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import { ORGANIZED_EVENTS, SUPPORTED_EVENTS } from '@/data/eventsData';
import { Terminal, Globe } from 'lucide-react';

// Identidad de la sección (ADR-011): rosa Builder + glifo "half".
const IDENTITY = SECTION_IDENTITY.events;

const EVENT_TABS = [
  {
    id: 'organized',
    label: 'Nuestros Eventos',
    badge: 'Organizados',
    icon: Terminal,
    count: ORGANIZED_EVENTS.length,
    description: 'Sesiones formativas y laboratorios en la Universidad de Guayaquil.',
  },
  {
    id: 'supported',
    label: 'Nuestra Participación',
    badge: 'Apoyo & Alianzas',
    icon: Globe,
    count: SUPPORTED_EVENTS.length,
    description: 'Participación activa, co-organización estudiantil y soporte logístico en diferentes eventos Cloud.',
  },
];

export default function EventsSection() {
  const [activeTab, setActiveTab] = useState('organized');

  const currentEvents = activeTab === 'organized' ? ORGANIZED_EVENTS : SUPPORTED_EVENTS;
  const isSupported = activeTab === 'supported';

  return (
    <section id="eventos">
      {/* Banda negra: encabezado + pestañas (control segmentado con líneas de 1px) */}
      <PageHero
        code={{ lang: 'sql', line: "SELECT * FROM eventos WHERE tipo = '" + activeTab + "' ORDER BY fecha DESC;" }}
        title="Eventos de la Comunidad"
        subtitle="Explora nuestros encuentros virtuales/presenciales y nuestra participación en los eventos más importantes del ecosistema Cloud nacional."
        identity={IDENTITY}
      >
        <div
          role="tablist"
          aria-label="Categorías de eventos"
          className="w-full sm:w-fit grid grid-cols-1 sm:flex items-stretch gap-px bg-white/15 border border-white/15"
        >
          {EVENT_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 font-mono text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer ${
                  isActive ? 'bg-white text-black' : 'bg-black text-white/70 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <TabIcon className="w-4 h-4" style={isActive ? undefined : { color: IDENTITY.color }} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10.5px] px-1.5 ${isActive ? 'bg-black text-white' : 'border border-white/25 text-white/70'}`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </PageHero>

      {/* Zona clara: tarjetas separadas para dejar ver los servicios AWS del fondo */}
      <LightZone className="pt-10 sm:pt-14 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 px-4 sm:px-6">
          {currentEvents.map((event, idx) => (
            <EventCard key={event.id} event={event} isSupported={isSupported} index={idx} />
          ))}
        </div>
      </LightZone>
    </section>
  );
}
