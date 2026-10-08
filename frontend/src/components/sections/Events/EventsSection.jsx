import React from 'react';
import EventsBlock from './EventsBlock';
import { SectionHeader } from '@components/ui';
import { ORGANIZED_EVENTS, SUPPORTED_EVENTS } from '@data';
import { Terminal, Globe } from 'lucide-react';

export default function EventsSection() {
  return (
    <section id="eventos" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-cyan-500/12 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-indigo-600/12 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute -bottom-10 left-1/3 w-[400px] h-[300px] bg-amber-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Actividades & Talleres"
        title="Eventos de la Comunidad"
        subtitle="Explora nuestras sesiones prácticas presenciales en la FCMF y nuestra participación en los eventos más importantes del ecosistema cloud nacional."
      />

      {/* Bloque 1: Nuestros Talleres & Eventos Propios */}
      <EventsBlock
        badge="Bloque 1 · Eventos Propios"
        badgeVariant="sky"
        icon={Terminal}
        title="Nuestros Talleres & Workshops Organizados"
        subtitle="Sesiones formativas, laboratorios de Serverless, Study Jams y torneos de Cloud Quest en laboratorios de la Universidad de Guayaquil."
        events={ORGANIZED_EVENTS}
        isSupported={false}
      />

      {/* Bloque 2: Apoyo Logístico, Colaboraciones y AWS Community Days */}
      <EventsBlock
        badge="Bloque 2 · Alianzas & Apoyo"
        badgeVariant="indigo"
        icon={Globe}
        title="Colaboraciones, Apoyo Logístico & AWS Community Days"
        subtitle="Participación activa, co-organización estudiantil y soporte logístico en conferencias magnas con AWS User Group Ecuador."
        events={SUPPORTED_EVENTS}
        isSupported={true}
      />
    </section>
  );
}
