import React from 'react';
import { SectionHeader } from '@/components/ui';

export default function RedemptionHeader() {
  return (
    <SectionHeader
      badge="Fase 2: Canje de tu Código"
      code={{ lang: 'yaml', line: "fase: 2  # canje" }}
      title="¿Qué pasa después de verificarte?"
      subtitle="Una guía visual paso a paso para canjear tu código de suscripción de AWS Skill Builder y activar tus beneficios."
    />
  );
}

