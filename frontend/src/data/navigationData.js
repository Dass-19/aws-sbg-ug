import {
  Compass,
  Users,
  Calendar,
  Image,
  Award,
  Flame,
  Gift,
  ShieldCheck,
  CheckSquare,
  BookOpen,
  HelpCircle,
} from 'lucide-react';

export const NAV_LINKS = [
  { label: 'Inicio', path: '/' },
  { label: 'Quiénes Somos', path: '/nosotros' },
  { label: 'Origen Cloud Clubs', path: '/legado' },
  { label: 'Eventos & Workshops', path: '/eventos' },
  { label: 'Galería de Fotos', path: '/galeria' },
  { label: 'Badges & Insignias', path: '/badges' },
  { label: 'Beneficios Estudiantiles', path: '/rewards' },
  { label: 'Verificación SheerID', path: '/rewards/verificacion' },
  { label: 'Guía de Canje', path: '/rewards/canje' },
  { label: 'Checklist de Metas', path: '/rewards/checklist' },
];

export const STANDALONE_NAV_ITEMS = [
  {
    id: 'community-home',
    label: 'Inicio Comunidad',
    path: '/',
    icon: Compass,
  },
];

export const NAV_MODULES = [
  {
    id: 'modulo-comunidad',
    title: 'Comunidad AWS SBG',
    icon: Users,
    defaultExpanded: true,
    items: [
      {
        id: 'nav-about',
        label: 'Sobre Nosotros & Pilares',
        path: '/nosotros',
        icon: Users,
      },
      {
        id: 'nav-legacy',
        label: 'Origen Cloud Clubs & Posta',
        path: '/legado',
        icon: Flame,
      },
      {
        id: 'nav-events',
        label: 'Eventos & Community Days',
        path: '/eventos',
        icon: Calendar,
      },
      {
        id: 'nav-gallery',
        label: 'Galería de Fotos',
        path: '/galeria',
        icon: Image,
      },
      {
        id: 'nav-badges',
        label: 'Badges & Insignias',
        path: '/badges',
        icon: Award,
      },
    ],
  },
  {
    id: 'modulo-rewards',
    title: 'Student Rewards & Canje',
    icon: Gift,
    defaultExpanded: true,
    items: [
      {
        id: 'nav-rewards-overview',
        label: 'Beneficios $30 + 12M',
        path: '/rewards',
        icon: Gift,
      },
      {
        id: 'nav-verify-steps',
        label: 'Pasos de Verificación SheerID',
        path: '/rewards/verificacion',
        icon: ShieldCheck,
      },
      {
        id: 'nav-redemption-guide',
        label: 'Guía de Canje (Capturas)',
        path: '/rewards/canje',
        icon: Compass,
      },
      {
        id: 'nav-checklist',
        label: 'Checklist Interactiva',
        path: '/rewards/checklist',
        icon: CheckSquare,
      },
      {
        id: 'nav-courses',
        label: 'Cursos Recomendados',
        path: '/rewards/cursos',
        icon: BookOpen,
      },
      {
        id: 'nav-faq',
        label: 'Preguntas Frecuentes (FAQ)',
        path: '/rewards/faq',
        icon: HelpCircle,
      },
    ],
  },
];
