import { ShieldCheck, Users, Zap, Clock } from 'lucide-react';

export const HERO_CONTENT = {
  statusBadge: 'Toma en cuenta',
  ctaText: 'Explorar Beneficios',
  ctaHref: '#beneficios',
};

export const HERO_PERKS = [
  {
    id: 'badge-free',
    title: '100% Gratuito',
    desc: 'Sin tarjetas ni cobros. Válido con tu correo @ug.edu.ec.',
    icon: ShieldCheck,
    iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    hoverBorder: 'hover:border-emerald-500/40',
  },
  {
    id: 'badge-community',
    title: 'Comunidad UG',
    desc: 'Talleres, retos y acompañamiento entre compañeros.',
    icon: Users,
    iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    hoverBorder: 'hover:border-cyan-500/40',
  },
  {
    id: 'badge-labs',
    title: 'Consola & Labs',
    desc: 'Práctica real en AWS Cloud Quest y entornos Sandbox.',
    icon: Zap,
    iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    hoverBorder: 'hover:border-amber-500/40',
  },
  {
    id: 'badge-pace',
    title: 'A tu Propio Ritmo',
    desc: 'Avanza en tus tiempos libres sin chocar con tus clases.',
    icon: Clock,
    iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    hoverBorder: 'hover:border-blue-500/40',
  },
];
