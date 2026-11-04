import CloudHomeIcon from '@/components/icons/CloudHomeIcon';
import BuildingCommunityIcon from '@/components/icons/BuildingCommunityIcon';
import GraduationCapIcon from '@/components/icons/GraduationCapIcon';
import {
  Compass,
  Users,
  Calendar,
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
  { label: 'Home', path: '/' },
  { label: 'Nosotros', path: '/about' },
  { label: 'SBG Core Team', path: '/team' },
  { label: 'Legado', path: '/legacy' },
  { label: 'Eventos', path: '/events' },
  { label: 'Badges', path: '/badges' },
  { label: 'Beneficios', path: '/rewards' },
  { label: 'Guía Paso a Paso', path: '/rewards/guide' },
  { label: 'Tú avance', path: '/rewards/checklist' },
  { label: 'Cursos Recomendados', path: '/rewards/courses' },
  { label: 'FAQ', path: '/rewards/faq' },
  { label: 'Contacto', path: '/contact' },
];

export const STANDALONE_NAV_ITEMS = [
  {
    id: 'community-home',
    label: 'Home',
    path: '/',
    icon: CloudHomeIcon,
  },
];

export const NAV_MODULES = [
  {
    id: 'modulo-comunidad',
    title: 'Comunidad AWS SBG',
    icon: BuildingCommunityIcon,
    defaultExpanded: true,
    items: [
      {
        id: 'nav-about',
        label: 'Nosotros',
        path: '/about',
        icon: Users,
      },
      {
        id: 'nav-team',
        label: 'SBG Core Team',
        path: '/team',
        icon: UserCheck,
      },
      {
        id: 'nav-legacy',
        label: 'Legado',
        path: '/legacy',
        icon: Flame,
      },
      {
        id: 'nav-events',
        label: 'Eventos',
        path: '/events',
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
    title: 'Student Rewards',
    icon: GraduationCapIcon,
    defaultExpanded: true,
    items: [
      {
        id: 'nav-rewards-overview',
        label: 'Beneficios',
        path: '/rewards',
        icon: Gift,
      },
      {
        id: 'nav-unified-guide',
        label: 'Guía Paso a Paso',
        path: '/rewards/guide',
        icon: ShieldCheck,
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
        path: '/rewards/courses',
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
  {
    id: 'modulo-hackathon',
    title: 'Hackathon 2027',
    icon: Flame,
    defaultExpanded: true,
    items: [
      {
        id: 'nav-hackathon-info',
        label: 'Descubre el Hackathon',
        path: '/hackathon',
        icon: Compass,
      },
      {
        id: 'nav-hackathon-register',
        label: 'Inscripción',
        path: '/hackathon/registro',
        icon: Users,
      },
      {
        id: 'nav-hackathon-challenge',
        label: 'Reto',
        path: '/hackathon/reto',
        icon: ShieldCheck,
      },
      {
        id: 'nav-hackathon-submission',
        label: 'Entrega',
        path: '/hackathon/entrega',
        icon: CheckSquare,
      },
      {
        id: 'nav-hackathon-evaluation',
        label: 'Evaluación',
        path: '/hackathon/evaluacion',
        icon: Award,
        roleRequired: 'judge',
      },
      {
        id: 'nav-hackathon-checkin',
        label: 'Check-in QR',
        path: '/hackathon/checkin',
        icon: UserCheck,
        roleRequired: 'organizer',
      },
      {
        id: 'nav-hackathon-stage',
        label: 'Stage Podio',
        path: '/hackathon/stage',
        icon: Flame,
        roleRequired: 'organizer',
      },
    ],
  },
];

export const BOTTOM_NAV_ITEMS = [
  {
    id: 'community-contact',
    label: 'Contacto',
    path: '/contact',
    icon: Mail,
  },
];
