import { Fingerprint, Flame, Calendar, UserCheck, Award } from 'lucide-react';
import { GraduationCapIcon } from '@/components/icons';
import { ROUTES, BUILDER } from '@constants';

// Identidad fija por sección (ADR-011): color Builder + glifo. La usan el Home y el sidebar.
// About y Badges comparten azul (5 colores para 6 secciones); el glifo las distingue.
export const SECTION_IDENTITY = Object.freeze({
  about: { color: BUILDER.BLUE, shape: 'ring' },
  legacy: { color: BUILDER.ORANGE, shape: 'bone' },
  events: { color: BUILDER.PINK, shape: 'half' },
  team: { color: BUILDER.PURPLE, shape: 'trio' },
  badges: { color: BUILDER.BLUE, shape: 'star' },
  rewards: { color: BUILDER.GREEN, shape: 'arc' },
  // Páginas de Student Rewards: cada una con su color en el sidebar y en su franja.
  guide: { color: BUILDER.BLUE, shape: 'dot' },
  checklist: { color: BUILDER.ORANGE, shape: 'twin' },
  courses: { color: BUILDER.PURPLE, shape: 'ring' },
  microcredentials: { color: BUILDER.PINK, shape: 'star' },
  certifications: { color: BUILDER.BLUE, shape: 'half' },
  faq: { color: BUILDER.ORANGE, shape: 'bone' },
});

export const ECOSYSTEM_MODULES = [
  {
    id: 'about',
    to: ROUTES.ABOUT,
    title: 'Nuestra Identidad',
    description: 'Conoce la misión, visión institucional y los 4 pilares estratégicos que impulsan nuestro crecimiento en la UG.',
    actionText: 'Conocer más',
    icon: Fingerprint,
    variant: 'blue',
  },
  {
    id: 'legacy',
    to: ROUTES.LEGACY,
    title: 'AWS Legado',
    description: 'La historia de cómo nació AWS Cloud Club UG bajo el liderazgo del Ingeniero Paul Rizo y la transición a SBG.',
    actionText: 'Ver timeline',
    icon: Flame,
    variant: 'purple',
  },
  {
    id: 'events',
    to: ROUTES.EVENTS,
    title: 'Eventos',
    description: 'Conferencias técnicas, workshops y mentorías organizadas por la comunidad y nuestro apoyo en eventos nacionales.',
    actionText: 'Explorar eventos',
    icon: Calendar,
    variant: 'blue',
  },
  {
    id: 'team',
    to: ROUTES.TEAM,
    title: 'AWS SBG Team',
    description: 'Conoce a las personas que hacen posible la existencia de la comunidad y su impacto en la Universidad de Guayaquil.',
    actionText: 'Ver integrantes',
    icon: UserCheck,
    variant: 'blue',
  },
  {
    id: 'badges',
    to: ROUTES.BADGES,
    title: 'Badges',
    description: 'Demuestra tus habilidades completando retos y certificaciones. Nosotros lo hacemos público en la página de Badges de la comunidad.',
    actionText: 'Ver catálogo',
    icon: Award,
    variant: 'blue',
  },
  {
    id: 'rewards',
    to: ROUTES.REWARDS.ROOT,
    title: 'Beneficios Estudiantiles',
    description: 'Aprende paso a paso cómo verificar tu condición de estudiante vía SheerID para canjear tus créditos y Vouchers en AWS.',
    actionText: 'Acceder a la guía',
    icon: GraduationCapIcon,
    variant: 'purple',
  },
];
