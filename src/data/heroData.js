import { GraduationCap, CreditCard, Award, Zap } from 'lucide-react';

export const HERO_CONTENT = {
  statusBadge: 'Student Rewards en AWS Builder Center',
  ctaText: 'Explorar Beneficios',
  ctaHref: '#beneficios',
};

export const HERO_PERKS = [
  {
    id: 'perk-premium',
    title: '12 Meses Premium',
    desc: 'Te da acceso a Skill Builder completo ($449 USD).',
    icon: GraduationCap,
    iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    hoverBorder: 'hover:border-cyan-500/40',
  },
  {
    id: 'perk-credits',
    title: 'Hasta $30 USD',
    desc: 'Te premia con créditos al alcanzar 7 y 14 badges.',
    icon: CreditCard,
    iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    hoverBorder: 'hover:border-amber-500/40',
  },
  {
    id: 'perk-voucher',
    title: 'Voucher Oficial',
    desc: 'Te regala el examen Foundational ($100) a 21 badges.',
    icon: Award,
    iconBg: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    hoverBorder: 'hover:border-orange-500/40',
  },
  {
    id: 'perk-courses',
    title: '+900 Cursos & Labs',
    desc: 'Te permite practicar en consola real y Cloud Quest.',
    icon: Zap,
    iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    hoverBorder: 'hover:border-blue-500/40',
  },
];
