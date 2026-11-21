import React, { useState } from 'react';
import EventCard from './EventCard';
import { SectionHeader } from '@components/ui';
import { ORGANIZED_EVENTS, SUPPORTED_EVENTS } from '@/data/eventsData';
import { Terminal, Globe } from 'lucide-react';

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
    <section id="eventos" className="relative pt-6 sm:pt-8 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Single soft ambient glow */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-[#42b4ff]/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      {/* Header + Tabs Navigation in 2 columns (same layout pattern as Core Team) */}
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 lg:gap-12 mb-8">
        <SectionHeader
          as="h1"
          code={{ lang: 'sql', line: "SELECT * FROM eventos WHERE tipo = '" + activeTab + "' ORDER BY fecha DESC;" }}
          title="Eventos de la Comunidad"
          subtitle="Explora nuestros encuentros virtuales/presenciales y nuestra participación en los eventos más importantes del ecosistema Cloud nacional."
          align="text-center md:text-left"
          maxWidth="max-w-xl"
          className="mb-0"
        />

        {/* Tabs Navigation on the right */}
        <div
          role="tablist"
          aria-label="Categorías de eventos"
          className="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5"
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
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-sbg-blue text-white shadow-md shadow-sbg-blue/20'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-sbg-blue/40 shadow-2xs'
                }`}
              >
                <TabIcon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-sbg-blue'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10.5px] font-mono px-1.5 py-0.2 rounded-md ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Events */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {currentEvents.map((event, idx) => (
          <EventCard key={event.id} event={event} isSupported={isSupported} index={idx} />
        ))}
      </div>
    </section>
  );
}
