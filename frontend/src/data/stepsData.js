import { UserCheck, ShieldCheck, UserCog, Award, Trophy } from 'lucide-react';

export const SBG_LEADER_INVITE_URL =
  'https://builder.aws.com?inviteId=fe0f1d1a-0f66-4fc4-905f-8c1749bfdcf1';

export const INITIAL_VERIFICATION_STEPS = [
  {
    step: '01',
    title: 'Inicia sesión con tu Builder ID',
    bullets: [
      'Escanea el código QR oficial de invitación del SBG Leader o entra mediante el enlace directo para registrarte en AWS Builder Center.',
      'Inicia sesión con tu cuenta existente o crea tu AWS Builder ID.',
      'Te recomendamos usar tu correo personal: así no pierdes el acceso ni tus recompensas cuando te gradúes.',
    ],
    icon: UserCheck,
    inviteQr: {
      src: '/images/verification/sbg_leader_invite_qr.webp',
      alt: 'Código QR oficial de invitación del SBG Leader para registrarse en AWS Builder Center',
      label: 'QR oficial · Invitación SBG Leader',
      hint: 'Escanéalo con tu celular al momento de registrarte en AWS Builder Center. Si el QR no funciona, usa el enlace directo.',
      url: SBG_LEADER_INVITE_URL,
      ctaLabel: 'Ir con enlace de invitación',
    },
  },
  {
    step: '02',
    title: 'Completa tu perfil en Builder Center',
    bullets: [
      'Abre el menú con tu nombre (arriba a la derecha) y entra a "Administrar perfil".',
      'Sube tu foto de perfil desde los ajustes de tu cuenta.',
      'Redacta una breve descripción en la sección "About" sobre lo que te interesa aprender en la nube.',
      'Guarda los cambios para tener tu perfil listo antes de la validación.',
    ],
    icon: UserCog,
    images: [
      {
        src: '/images/verification/step2_profile_menu.webp',
        alt: 'Menú de usuario en Builder Center con la opción Administrar perfil',
      },
    ],
  },
  {
    step: '03',
    title: 'Verifica tu estatus estudiantil con SheerID',
    bullets: [
      'Ve a Aprender → Estudiantes y haz clic en "Verificar ahora".',
      'Selecciona "Universidad de Guayaquil" en el formulario de institución académica.',
      'Ingresa tus datos exactamente como aparecen en tu registro universitario.',
      'Adjunta tu certificado de matrícula vigente o captura de horario como comprobante.',
    ],
    icon: ShieldCheck,
    images: [
      {
        src: '/images/verification/step3_students_verify.webp',
        alt: 'Página de Estudiantes en Builder Center con el botón Verificar ahora',
      },
    ],
    tip: 'Normalmente la verificación se aprueba en minutos. Si SheerID te pide documentos adicionales, tarda de 24 a 48 horas. Al aprobarte recibirás el correo para canjear tu suscripción.',
  },
];

export const POST_VERIFICATION_STEPS = [
  {
    step: '01',
    title: 'Participa y suma badges con la comunidad',
    bullets: [
      'Publica tus aprendizajes y resúmenes de estudio en Builder Center.',
      'Comenta e interactúa en publicaciones de otros compañeros builders.',
      'Como comunidad nos apoyamos activamente para sumar badges más rápido.',
    ],
    icon: Award,
    images: [
      {
        src: '/images/community/step1_share_learning.webp',
        alt: 'Sección Comparte lo que has aprendido en Builder Center: spaces, artículos y Community Groups',
      },
    ],
  },
  {
    step: '02',
    title: 'Desbloquea tus créditos ($30) y Voucher ($100)',
    bullets: [
      '7 Badges: Acreditan tus primeros $10 USD en créditos para la nube de AWS.',
      '14 Badges: Te otorgan $20 USD adicionales en saldo ($30 USD acumulados).',
      '21 Badges: Recibes tu voucher oficial del 100% de descuento para rendir tu examen de certificación Foundational.',
    ],
    icon: Trophy,
    images: [
      {
        src: '/images/community/step2_student_rewards.webp',
        alt: 'Recompensas para estudiantes en Builder Center: 7, 14 y 21 insignias',
      },
      {
        src: '/images/community/step2_certifications.webp',
        alt: 'Certificaciones Foundational: AWS Certified Cloud Practitioner y AWS Certified AI Practitioner',
      },
    ],
  },
];

// Compatibilidad
export const VERIFICATION_STEPS = [
  ...INITIAL_VERIFICATION_STEPS,
  ...POST_VERIFICATION_STEPS,
];
