import CloudHomeIcon from '@/components/icons/CloudHomeIcon';
import BuildingCommunityIcon from '@/components/icons/BuildingCommunityIcon';
import GraduationCapIcon from '@/components/icons/GraduationCapIcon';
import {
  // Compass,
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
  // ClipboardCheck,
  GraduationCap,
} from 'lucide-react';
import { ROUTES } from '@constants';
// [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
// import {
//   HACKATHON_CHALLENGE_RELEASE_AT,
//   HACKATHON_REGISTRATION_OPENS_AT,
// } from './hackathonData';

export const STANDALONE_NAV_ITEMS = [
  {
    id: 'community-home',
    label: 'Home',
    path: ROUTES.HOME,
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
        path: ROUTES.ABOUT,
        icon: Users,
      },
      {
        id: 'nav-team',
        label: 'SBG Core Team',
        path: ROUTES.TEAM,
        icon: UserCheck,
      },
      {
        id: 'nav-legacy',
        label: 'Legado',
        path: ROUTES.LEGACY,
        icon: Flame,
      },
      {
        id: 'nav-events',
        label: 'Eventos',
        path: ROUTES.EVENTS,
        icon: Calendar,
      },
      {
        id: 'nav-badges',
        label: 'Badges',
        path: ROUTES.BADGES,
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
        path: ROUTES.REWARDS.ROOT,
        icon: Gift,
      },
      {
        id: 'nav-unified-guide',
        label: 'Guía Paso a Paso',
        path: ROUTES.REWARDS.GUIDE,
        icon: ShieldCheck,
      },
      {
        id: 'nav-checklist',
        label: 'Tú avance',
        path: ROUTES.REWARDS.CHECKLIST,
        icon: CheckSquare,
      },
      {
        id: 'nav-courses',
        label: 'Cursos Recomendados',
        path: ROUTES.REWARDS.COURSES,
        icon: BookOpen,
      },
      {
        id: 'nav-microcredentials',
        label: 'Microcredenciales',
        path: ROUTES.REWARDS.MICROCREDENTIALS,
        icon: Award,
      },
      {
        id: 'nav-certifications',
        label: 'Certificaciones',
        path: ROUTES.REWARDS.CERTIFICATIONS,
        icon: GraduationCap,
      },
      {
        id: 'nav-faq',
        label: 'FAQ',
        path: ROUTES.REWARDS.FAQ,
        icon: HelpCircle,
      },
    ],
  },
  /* [DESACTIVADO TEMPORALMENTE — Módulo Hackathon fuera de deploy]
  {
    id: 'modulo-hackathon',
    title: 'Hackathon 2027',
    icon: Flame,
    defaultExpanded: true,
    items: [
      {
        id: 'nav-hackathon-info',
        label: 'Descubre el Hackathon',
        path: ROUTES.HACKATHON.ROOT,
        icon: Compass,
      },
      {
        id: 'nav-hackathon-register',
        label: 'Inscripción',
        path: ROUTES.HACKATHON.REGISTER,
        icon: Users,
        hideForRoles: ['judge'],
        availableFrom: HACKATHON_REGISTRATION_OPENS_AT,
      },
      {
        id: 'nav-hackathon-challenge',
        label: 'Reto',
        path: ROUTES.HACKATHON.CHALLENGE,
        icon: ShieldCheck,
        roleRequired: 'competitor',
      },
      {
        id: 'nav-hackathon-submission',
        label: 'Entrega',
        path: ROUTES.HACKATHON.SUBMISSION,
        icon: CheckSquare,
        roleRequired: 'competitor',
        availableFrom: HACKATHON_CHALLENGE_RELEASE_AT,
      },
      {
        id: 'nav-hackathon-evaluation',
        label: 'Evaluación',
        path: ROUTES.HACKATHON.EVALUATION,
        icon: Award,
        roleRequired: 'judge',
      },
      {
        id: 'nav-hackathon-judges',
        label: 'Estado de Jurados',
        path: ROUTES.HACKATHON.JUDGES,
        icon: ClipboardCheck,
        roleRequired: 'organizer',
      },
      {
        id: 'nav-hackathon-checkin',
        label: 'Check-in QR',
        path: ROUTES.HACKATHON.CHECKIN,
        icon: UserCheck,
        roleRequired: 'organizer',
      },
      {
        id: 'nav-hackathon-stage',
        label: 'Stage Podio',
        path: ROUTES.HACKATHON.STAGE,
        icon: Flame,
        roleRequired: 'organizer',
      },
    ],
  },
  */
];

export const BOTTOM_NAV_ITEMS = [
  {
    id: 'community-contact',
    label: 'Contacto',
    path: ROUTES.CONTACT,
    icon: Mail,
  },
];

export const NAV_LINKS = [
  ...STANDALONE_NAV_ITEMS.map((item) => ({ label: item.label, path: item.path })),
  ...NAV_MODULES.flatMap((mod) => (mod.items || []).map((item) => ({ label: item.label, path: item.path }))),
  ...BOTTOM_NAV_ITEMS.map((item) => ({ label: item.label, path: item.path })),
];
