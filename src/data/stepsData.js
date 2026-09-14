import { UserCheck, ShieldCheck, UserCog, Award, Trophy } from 'lucide-react';

export const VERIFICATION_STEPS = [
  {
    step: '01',
    title: 'Inicia sesión con tu Builder ID',
    description: 'Entra a AWS Builder Center e inicia sesión con tu cuenta existente o crea tu AWS Builder ID con tu correo personal o institucional de la UG.',
    icon: UserCheck,
    actionText: 'Ir a Builder Center',
    actionUrl: 'https://builder.aws.com/',
  },
  {
    step: '02',
    title: 'Verifica que eres estudiante en SheerID',
    description: 'Completa la validación estudiantil con SheerID: selecciona "Universidad de Guayaquil" y escribe tus datos tal como figuran en tus registros académicos.',
    icon: ShieldCheck,
    tip: 'Consejo del grupo: casi siempre valida en minutos; si te pide documento, sube tu certificado de matrícula vigente o carnet.',
  },
  {
    step: '03',
    title: 'Completa tu perfil (Foto + About)',
    description: 'Sube tu foto y redacta tu sección "About" compartiendo qué te apasiona del cloud. ¡Al guardar, desbloqueas inmediatamente tu año completo de Skill Builder Premium ($449 USD de valor)!',
    icon: UserCog,
    tip: '¡Te aseguramos que al completar este paso recibes tu regalo de bienvenida!',
  },
  {
    step: '04',
    title: 'Participa y suma badges con nosotros',
    description: 'Publica tus aprendizajes, comenta en posts de otros builders y mantente activo. Como comunidad te apoyaremos interactuando para que sumes badges más rápido.',
    icon: Award,
  },
  {
    step: '05',
    title: 'Recibe tus créditos ($30) y tu Voucher ($100)',
    description: 'A los 7 badges recibes tus primeros $10 USD, a los 14 badges otros $20 USD ($30 USD en total), y a los 21 badges te otorgan tu voucher oficial del 100% para tu examen de certificación Foundational.',
    icon: Trophy,
  },
];
