import { UserCheck, ShieldCheck, UserCog, Award, Trophy } from 'lucide-react';

export const INITIAL_VERIFICATION_STEPS = [
  {
    step: '01',
    title: 'Inicia sesión con tu Builder ID',
    bullets: [
      'Ingresa a AWS Builder Center (builder.aws.com).',
      'Inicia sesión con tu cuenta existente o crea tu AWS Builder ID.',
      'Puedes usar tu correo personal o el institucional @ug.edu.ec.',
    ],
    icon: UserCheck,
    actionText: 'Ir a Builder Center',
    actionUrl: 'https://builder.aws.com/',
  },
  {
    step: '02',
    title: 'Completa tu perfil en Builder Center',
    bullets: [
      'Sube tu foto de perfil desde los ajustes de tu cuenta.',
      'Redacta una breve descripción en la sección "About" sobre lo que te interesa aprender en la nube.',
      'Guarda los cambios para tener tu perfil listo antes de la validación.',
    ],
    icon: UserCog,
  },
  {
    step: '03',
    title: 'Verifica tu estatus estudiantil con SheerID',
    bullets: [
      'Selecciona "Universidad de Guayaquil" en el formulario de institución académica.',
      'Ingresa tus datos exactamente como aparecen en tu registro universitario.',
      'Adjunta tu certificado de matrícula vigente o captura de horario como comprobante.',
    ],
    icon: ShieldCheck,
    tip: 'La validación de SheerID suele tardar entre 1 y 3 días hábiles. Al aprobarte recibirás el correo para canjear tu suscripción.',
  },
];

export const POST_VERIFICATION_STEPS = [
  {
    step: '04',
    title: 'Participa y suma badges con la comunidad',
    bullets: [
      'Publica tus aprendizajes y resúmenes de estudio en Builder Center.',
      'Comenta e interactúa en publicaciones de otros compañeros builders.',
      'Como comunidad nos apoyamos activamente para sumar badges más rápido.',
    ],
    icon: Award,
  },
  {
    step: '05',
    title: 'Desbloquea tus créditos ($30) y Voucher ($100)',
    bullets: [
      '7 Badges: Acreditan tus primeros $10 USD en créditos para la nube de AWS.',
      '14 Badges: Te otorgan $20 USD adicionales en saldo ($30 USD acumulados).',
      '21 Badges: Recibes tu voucher oficial del 100% de descuento para rendir tu examen de certificación Foundational.',
    ],
    icon: Trophy,
  },
];

// Compatibilidad
export const VERIFICATION_STEPS = [
  ...INITIAL_VERIFICATION_STEPS,
  ...POST_VERIFICATION_STEPS,
];
