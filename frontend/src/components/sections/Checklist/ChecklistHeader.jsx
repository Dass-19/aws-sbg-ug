import React from 'react';
import { SectionHeader } from '@/components/ui';

export default function ChecklistHeader() {
  return (
    <div className="mb-6">
      <SectionHeader
        as="h1"
        code={{ lang: 'bash', line: "$ ./verificar-progreso.sh --estudiante-ug" }}
        title="Tu Checklist de Verificación"
        subtitle="Te preparamos esta lista para que marques tu avance en orden y desbloquees cada beneficio con nosotros."
        className="mb-0"
      />
    </div>
  );
}
