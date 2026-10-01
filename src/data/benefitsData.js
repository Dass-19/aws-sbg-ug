import { GraduationCap, CreditCard, Award } from 'lucide-react';

export const BENEFITS_DATA = [
  {
    id: 'skillbuilder',
    title: '12 Meses de AWS Skill Builder Premium',
    badge: 'Recompensa de Bienvenida · Verificación + Perfil',
    icon: GraduationCap,
    accent: '#22d3ee',
    description: 'Te explicamos cómo: valida tu condición de estudiante con SheerID, sube tu foto y completa el "About" de tu perfil para recibir acceso inmediato por todo un año sin pagar nada.',
    features: [
      'Accedes a +900 cursos digitales actualizados bajo demanda.',
      'Practicas en Builder Labs con consola real de AWS (sandbox).',
      'Aprendes arquitectura jugando en AWS Cloud Quest (RPG 3D).',
      'Te preparas con el material oficial para exámenes de certificación.',
      'Participas en desafíos prácticos y gamificados de cloud.',
    ],
    tag: 'Valor oficial: $449 USD / año',
  },
  {
    id: 'credits',
    title: 'Hasta $30 USD en Créditos de AWS',
    badge: 'Metas de 7 y 14 Badges de Comunidad',
    icon: CreditCard,
    accent: '#fbbf24',
    description: 'Queremos que experimentes en la nube real: gana badges publicando artículos, comentando y aportando en Builder Center para recibir saldo directo:',
    features: [
      'A los 7 Badges: Te acreditan tus primeros $10 USD en créditos.',
      'A los 14 Badges: Te suman $20 USD adicionales en saldo AWS.',
      'Acumulas $30 USD directos en tu cuenta para tus proyectos.',
      'Levantas tus servidores EC2, bases RDS, modelos en Bedrock y SageMaker.',
    ],
    tag: '$10 (7 badges) + $20 (14 badges)',
  },
  {
    id: 'voucher',
    title: 'Voucher Certificación AWS Foundational',
    badge: 'Meta de 21 Badges · Master Builder',
    icon: Award,
    accent: '#fb923c',
    description: 'Nuestra meta es que te certifiques: alcanza los 21 badges en la comunidad y AWS te otorga un cupón con 100% de descuento para rendir tu examen oficial sin costo.',
    features: [
      'Lo reclamas al llegar a 21 badges y tienes 6 meses para usarlo.',
      'Te sirve para AWS Certified Cloud Practitioner o AI Practitioner.',
      'Rindes tu examen oficial con validez internacional en Pearson VUE.',
      'Te ahorras los $100 USD completos que cuesta el examen.',
      'Sumas a tu CV tu insignia digital verificable en LinkedIn y Credly.',
    ],
    tag: 'Valor oficial: $100 USD (100% Gratis)',
  },
];
