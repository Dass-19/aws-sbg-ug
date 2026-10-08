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
  UserCheck,
  Mail,
} from 'lucide-react';

export const NAV_LINKS = [
  { label: 'Inicio', path: '/' },
  { label: 'Quiénes Somos', path: '/nosotros' },
  { label: 'Core Team', path: '/equipo' },
  { label: 'Origen Cloud Clubs', path: '/legado' },
  { label: 'Eventos & Workshops', path: '/eventos' },
  { label: 'Galería de Fotos', path: '/galeria' },
  { label: 'Badges & Insignias', path: '/badges' },
  { label: 'Beneficios Estudiantiles', path: '/rewards' },
  { label: 'Verificación SheerID', path: '/rewards/verificacion' },
  { label: 'Guía de Canje', path: '/rewards/canje' },
  { label: 'Checklist de Metas', path: '/rewards/checklist' },
  { label: 'Contacto & Canales', path: '/contacto' },
];

export const STANDALONE_NAV_ITEMS = [
  {
    id: 'community-home',
    label: 'Inicio',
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
        label: 'Nosotros',
        path: '/nosotros',
        icon: Users,
      },
      {
        id: 'nav-team',
        label: 'SBG Core Team',
        path: '/equipo',
        icon: UserCheck,
      },
      {
        id: 'nav-legacy',
        label: 'Legado',
        path: '/legado',
        icon: Flame,
      },
      {
        id: 'nav-events',
        label: 'Eventos',
        path: '/eventos',
        icon: Calendar,
      },
      {
        id: 'nav-badges',
        label: 'Badges',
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
        label: 'Beneficios Estudiantiles',
        path: '/rewards',
        icon: Gift,
      },
      {
        id: 'nav-verify-steps',
        label: 'Verificación SheerID',
        path: '/rewards/verificacion',
        icon: ShieldCheck,
      },
      {
        id: 'nav-redemption-guide',
        label: 'Canje de Beneficios',
        path: '/rewards/canje',
        icon: Compass,
      },
      {
        id: 'nav-checklist',
        label: 'Tú avance',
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
        label: 'FAQ',
        path: '/rewards/faq',
        icon: HelpCircle,
      },
    ],
  },
];

export const BOTTOM_NAV_ITEMS = [
  {
    id: 'community-contact',
    label: 'Contacto',
    path: '/contacto',
    icon: Mail,
  },
];
