/**
 * Constantes centralizadas de enrutamiento del portal AWS SBG UG.
 */
export const ROUTES = Object.freeze({
  HOME: '/',
  ABOUT: '/aws/about',
  TEAM: '/aws/team',
  LEGACY: '/aws/legacy',
  EVENTS: '/aws/events',
  NEXT_EVENT: '/aws/new', // oculta: no aparece en el sidebar, solo por enlace directo
  BADGES: '/aws/badges',
  CONTACT: '/contact',

  REWARDS: Object.freeze({
    ROOT: '/rewards',
    GUIDE: '/rewards/guide',
    CHECKLIST: '/rewards/checklist',
    COURSES: '/rewards/courses',
    MICROCREDENTIALS: '/rewards/microcredentials',
    CERTIFICATIONS: '/rewards/certifications',
    FAQ: '/rewards/faq',
  }),

  HACKATHON: Object.freeze({
    ROOT: '/hackathon',
    REGISTER: '/hackathon/register',
    CHALLENGE: '/hackathon/challenge',
    SUBMISSION: '/hackathon/submission',
    EVALUATION: '/hackathon/evaluation',
    JUDGES: '/hackathon/judges',
    CHECKIN: '/hackathon/checkin',
    STAGE: '/hackathon/stage',
  }),

  NOT_FOUND: '/404',
});

/**
 * Redirecciones a rutas canónicas.
 */
export const SPANISH_REDIRECTS = Object.freeze([
  { from: '/about', to: ROUTES.ABOUT },
  { from: '/team', to: ROUTES.TEAM },
  { from: '/legacy', to: ROUTES.LEGACY },
  { from: '/events', to: ROUTES.EVENTS },
  { from: '/badges', to: ROUTES.BADGES },
  { from: '/equipo', to: ROUTES.TEAM },
  { from: '/beneficios', to: ROUTES.REWARDS.ROOT },
  { from: '/cursos', to: ROUTES.REWARDS.COURSES },
  { from: '/microcredenciales', to: ROUTES.REWARDS.MICROCREDENTIALS },
  { from: '/certificaciones', to: ROUTES.REWARDS.CERTIFICATIONS },
  { from: '/eventos', to: ROUTES.EVENTS },
  { from: '/contacto', to: ROUTES.CONTACT },
  { from: '/comunidad', to: ROUTES.ABOUT },
  // [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
  // { from: '/hackathon/registro', to: ROUTES.HACKATHON.REGISTER },
  // { from: '/hackathon/reto', to: ROUTES.HACKATHON.CHALLENGE },
  // { from: '/hackathon/entrega', to: ROUTES.HACKATHON.SUBMISSION },
  // { from: '/hackathon/evaluacion', to: ROUTES.HACKATHON.EVALUATION },
  // { from: '/hackathon/jurados', to: ROUTES.HACKATHON.JUDGES },
]);
