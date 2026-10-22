export const REDEMPTION_STEPS = [
  {
    step: '01',
    title: 'Recibe los correos de confirmación',
    bullets: [
      'Correo de SheerID: Confirmación en tu correo personal de que tu condición de estudiante fue aprobada.',
      'Correo de AWS Builder Center: Notificación en tu correo institucional indicando que tu suscripción anual está lista.',
    ],
    images: [
      {
        src: '/images/redemption/step1_email_sheerid.webp',
        alt: 'Correo de SheerID confirmando verificación estudiantil',
      },
      {
        src: '/images/redemption/step1_email_aws.webp',
        alt: 'Correo de AWS Builder Center con suscripción disponible',
      },
    ],
  },
  {
    step: '02',
    title: 'Accede a tu página de Recompensas',
    bullets: [
      'Haz clic en "Continue" o "Ver recompensas" desde los correos recibidos.',
      'En builder.aws.com/profile/rewards verás tu código de suscripción anual ($449 USD de valor).',
      'Haz clic en el botón "Utilizar" para iniciar el canje.',
    ],
    images: [
      {
        src: '/images/redemption/step2_rewards_page.webp',
        alt: 'Página de recompensas en AWS Builder Center mostrando el código',
      },
    ],
  },
  {
    step: '03',
    title: 'Agrega tu suscripción en Skill Builder',
    bullets: [
      'Se abrirá el portal de Administración de suscripciones de AWS Training.',
      'Haz clic en el botón naranja "Agregar una suscripción".',
      'Inicia sesión con tu Builder ID si la plataforma te lo solicita.',
    ],
    images: [
      {
        src: '/images/redemption/step3_add_subscription.webp',
        alt: 'Página de administración de suscripciones con botón Agregar',
      },
    ],
  },
  {
    step: '04',
    title: 'Elige la suscripción anual',
    bullets: [
      'En la lista de modalidades, ubica el plan "Suscripción anual" ($449 USD/año).',
      'Haz clic en el botón "Suscríbase ahora".',
    ],
    images: [
      {
        src: '/images/redemption/step4_annual_plan.webp',
        alt: 'Planes de suscripción de AWS Skill Builder - seleccionar anual',
      },
    ],
  },
  {
    step: '05',
    title: 'Aplica tu código de descuento del 100%',
    bullets: [
      'En la pantalla de Checkout, pega tu código en el campo "Discount code".',
      'Haz clic en "Apply" para aplicar el descuento.',
      'Verifica el mensaje "Discount applied successfully" y que el total baje a $0.00.',
    ],
    images: [
      {
        src: '/images/redemption/step5_discount_code.webp',
        alt: 'Checkout mostrando campo de código de descuento',
      },
      {
        src: '/images/redemption/step5b_discount_applied.webp',
        alt: 'Descuento aplicado exitosamente - pago $0.00',
      },
    ],
  },
  {
    step: '06',
    title: 'Finaliza sin ingresar métodos de pago',
    bullets: [
      'Haz clic en "Continue without an AWS account" (el código cubre el 100%).',
      'No necesitas ingresar tarjeta de crédito ni vincular cuentas de facturación.',
      'Acepta la confirmación de no renovación automática y haz clic en "Finish".',
    ],
    images: [
      {
        src: '/images/redemption/step6_confirm_free.webp',
        alt: 'Modal de confirmación de suscripción gratuita',
      },
    ],
  },
  {
    step: '07',
    title: '¡Suscripción activa y lista para usar!',
    bullets: [
      'Verás la confirmación en pantalla "Thanks for subscribing" con total en $0.',
      'Recibirás el correo de confirmación de AWS Training.',
      'En tu panel de suscripciones figurará el estado "Activa" por 12 meses completos.',
    ],
    images: [
      {
        src: '/images/redemption/step7_thanks_subscribing.webp',
        alt: 'Página de confirmación - Thanks for subscribing',
      },
      {
        src: '/images/redemption/step7b_email_confirmation.webp',
        alt: 'Correo de confirmación de suscripción activa',
      },
      {
        src: '/images/redemption/step7c_subscription_active.webp',
        alt: 'Administración de suscripciones mostrando estado Activa',
      },
    ],
  },
];
