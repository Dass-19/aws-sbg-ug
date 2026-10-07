import React from 'react';
import EventsBlock from './EventsBlock';
import { SectionHeader } from '@components/ui';
import { ORGANIZED_EVENTS, SUPPORTED_EVENTS } from '@data';
import { Calendar, Users, Terminal, Globe } from 'lucide-react';

export default function EventsSection() {
  return (
    <section id="eventos" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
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
