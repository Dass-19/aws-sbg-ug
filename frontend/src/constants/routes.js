/**
 * Constantes centralizadas de enrutamiento del portal AWS SBG UG.
 */
export const ROUTES = Object.freeze({
  HOME: '/',
  ABOUT: '/about',
  TEAM: '/team',
  LEGACY: '/legacy',
  EVENTS: '/events',
  BADGES: '/badges',
  CONTACT: '/contact',

  REWARDS: Object.freeze({
    ROOT: '/rewards',
    GUIDE: '/rewards/guide',
    CHECKLIST: '/rewards/checklist',
    COURSES: '/rewards/courses',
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
  { from: '/equipo', to: ROUTES.TEAM },
  { from: '/beneficios', to: ROUTES.REWARDS.ROOT },
  { from: '/eventos', to: ROUTES.EVENTS },
  { from: '/contacto', to: ROUTES.CONTACT },
  { from: '/comunidad', to: ROUTES.ABOUT },
  { from: '/hackathon/registro', to: ROUTES.HACKATHON.REGISTER },
  { from: '/hackathon/reto', to: ROUTES.HACKATHON.CHALLENGE },
  { from: '/hackathon/entrega', to: ROUTES.HACKATHON.SUBMISSION },
  { from: '/hackathon/evaluacion', to: ROUTES.HACKATHON.EVALUATION },
  { from: '/hackathon/jurados', to: ROUTES.HACKATHON.JUDGES },
]);
