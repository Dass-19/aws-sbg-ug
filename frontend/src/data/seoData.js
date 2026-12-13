/**
 * Catálogo centralizado de SEO (fuente única de verdad).
 * Consumido tanto por el hook cliente (usePageSeo.js) como por el generador
 * estático post-build (frontend/scripts/build-seo.mjs) para S3 + CloudFront.
 *
 * IMPORTANTE: Mantener sin imports con alias de Vite para compatibilidad directa con Node ESM.
 */

const rawSiteUrl =
  (typeof process !== 'undefined' && process.env?.VITE_SITE_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) ||
  'https://aws-sbg-ug.tech';
export const SITE_URL = rawSiteUrl.replace(/\/+$/, '');
export const SITE_NAME = 'AWS SBG UG';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og/og-emblem.webp?v=2`;
export const DEFAULT_OG_IMAGE_ALT = 'AWS Student Builder Group at Universidad de Guayaquil';
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;
export const DEFAULT_OG_IMAGE_TYPE = 'image/webp';

const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'AWS Student Builder Group — Universidad de Guayaquil',
  alternateName: 'AWS SBG UG',
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.png`,
  image: DEFAULT_OG_IMAGE,
  description:
    'Comunidad estudiantil oficial de Amazon Web Services en la Universidad de Guayaquil dedicada a formación cloud, eventos técnicos, Student Rewards y certificaciones AWS.',
    // 'Comunidad estudiantil oficial de Amazon Web Services en la Universidad de Guayaquil dedicada a formación cloud, eventos técnicos, Student Rewards y hackathons.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Guayaquil',
    addressCountry: 'EC',
  },
  sameAs: [
    'https://www.meetup.com/aws-cloud-club-at-universidad-de-guayaquil/',
    'https://www.linkedin.com/company/aws-cloud-club-ug/',
    'https://www.instagram.com/awscloudclubug/',
  ],
};

const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'AWS Student Builder Group | Universidad de Guayaquil',
  alternateName: SITE_NAME,
  url: SITE_URL,
  inLanguage: 'es-EC',
};

/* [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
const HACKATHON_EVENT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Hackathon de Data Science & IA en AWS 2027 — AWS SBG UG',
  description:
    'Hackathon universitario de Data Science e Inteligencia Artificial desplegado exclusivamente en AWS: 3 días de desarrollo virtual y jornada presencial de charlas, pitches y premiación en la FCMF · Universidad de Guayaquil.',
  startDate: '2027-01-19T08:00:00-05:00',
  endDate: '2027-01-23T16:30:00-05:00',
  eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
  eventStatus: 'https://schema.org/EventScheduled',
  image: [DEFAULT_OG_IMAGE],
  url: `${SITE_URL}/hackathon`,
  location: [
    {
      '@type': 'VirtualLocation',
      url: `${SITE_URL}/hackathon`,
    },
    {
      '@type': 'Place',
      name: 'Facultad de Ciencias Matemáticas y Físicas · Universidad de Guayaquil',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Guayaquil',
        addressCountry: 'EC',
      },
    },
  ],
  organizer: {
    '@type': 'Organization',
    name: 'AWS Student Builder Group — Universidad de Guayaquil',
    url: SITE_URL,
  },
  isAccessibleForFree: true,
};
*/

function buildBreadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/**
 * Rutas públicas indexables (se pre-generan en dist/<ruta>/index.html y van al sitemap.xml).
 */
export const PUBLIC_SEO_ROUTES = {
  '/': {
    title: 'AWS Student Builder Group | Universidad de Guayaquil',
    description:
      'Comunidad oficial AWS Student Builder Group en la Universidad de Guayaquil: eventos cloud, Student Rewards, cursos, microcredenciales y certificaciones AWS.',
      // 'Comunidad oficial AWS Student Builder Group en la Universidad de Guayaquil: eventos cloud, Hackathon de Data Science & IA en AWS, Student Rewards, cursos y certificaciones.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'weekly',
    priority: '1.0',
    jsonLd: [ORGANIZATION_SCHEMA, WEBSITE_SCHEMA],
  },
  '/aws/about': {
    title: 'Sobre la Comunidad | AWS SBG UG',
    description:
      'Conoce la misión, visión y pilares del AWS Student Builder Group en la Universidad de Guayaquil: formación práctica en la nube, liderazgo estudiantil y comunidad técnica.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.8',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Sobre la Comunidad', path: '/aws/about' },
      ]),
    ],
  },
  '/aws/team': {
    title: 'Core Team y Organizadores | AWS SBG UG',
    description:
      'Conoce al mentor académico y a los estudiantes líderes del Core Team que impulsan las iniciativas de AWS y Cloud Computing en la Universidad de Guayaquil.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.7',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Core Team', path: '/aws/team' },
      ]),
    ],
  },
  '/aws/legacy': {
    title: 'Legado AWS Cloud Club UG | AWS SBG UG',
    description:
      'Historia y trayectoria de nuestra comunidad desde AWS Cloud Club en la Universidad de Guayaquil hasta AWS Student Builder Group: hitos, impacto estudiantil y evolución.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.7',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Legado', path: '/aws/legacy' },
      ]),
    ],
  },
  '/aws/events': {
    title: 'Eventos y Workshops Cloud | AWS SBG UG',
    description:
      'Explora los próximos talleres, charlas técnicas, Community Days y workshops prácticos de AWS organizados por AWS Student Builder Group en la Universidad de Guayaquil.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'weekly',
    priority: '0.9',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Eventos', path: '/aws/events' },
      ]),
    ],
  },
  // Ruta oculta (solo por enlace): noindex y fuera del sitemap, pero con OG para compartir.
  '/aws/new': {
    title: 'Document Modeling con DocumentDB · 17 dic | AWS SBG UG',
    description:
      'Parte 2 del workshop NoSQL con Ian López: Amazon DocumentDB en la Facultad de Ciencias Matemáticas y Físicas, 17 de diciembre, 10:00.',
    ogType: 'website',
    ogImage: `${SITE_URL}/images/events/document_modeling_documentdb.webp`,
    ogImageAlt: 'Afiche oficial · Document Modeling con DocumentDB',
    ogImageWidth: 1200,
    ogImageHeight: 675,
    robots: 'noindex, follow',
    jsonLd: [],
  },
  '/aws/badges': {
    title: 'Badges e Insignias AWS | AWS SBG UG',
    description:
      'Insignias digitales oficiales de Credly y reconocimientos de AWS otorgados a líderes, capitanes y estudiantes builders de la Universidad de Guayaquil.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.6',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Badges', path: '/aws/badges' },
      ]),
    ],
  },
  '/contact': {
    title: 'Contacto y Redes Oficiales | AWS SBG UG',
    description:
      'Conéctate con AWS Student Builder Group UG: enlaces oficiales de Meetup, WhatsApp, LinkedIn, Instagram y canales de soporte comunitario en Guayaquil.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.6',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Contacto', path: '/contact' },
      ]),
    ],
  },
  '/rewards': {
    title: 'Student Rewards y Beneficios AWS | AWS SBG UG',
    description:
      'Desbloquea 12 meses de AWS Skill Builder Premium ($449 USD a $0), hasta $30 en créditos AWS y vouchers de certificación como estudiante de la Universidad de Guayaquil.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.9',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Student Rewards', path: '/rewards' },
      ]),
    ],
  },
  '/rewards/guide': {
    title: 'Guía de Verificación y Canje AWS | AWS SBG UG',
    description:
      'Guía paso a paso para estudiantes de la UG: valida tu estatus con SheerID en AWS Builder Center, canjea tu suscripción anual de Skill Builder y reclama premios.',
    ogType: 'article',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.8',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Student Rewards', path: '/rewards' },
        { name: 'Guía Paso a Paso', path: '/rewards/guide' },
      ]),
    ],
  },
  '/rewards/checklist': {
    title: 'Checklist de Verificación AWS | AWS SBG UG',
    description:
      'Lista interactiva para dar seguimiento a tu verificación estudiantil en AWS Builder Center, canje de Skill Builder Premium y activación de beneficios.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.7',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Student Rewards', path: '/rewards' },
        { name: 'Checklist', path: '/rewards/checklist' },
      ]),
    ],
  },
  '/rewards/courses': {
    title: 'Cursos Recomendados de AWS | AWS SBG UG',
    description:
      'Ruta curada de cursos gratuitos y preparación para certificaciones AWS (Cloud Practitioner, Solutions Architect, AI Practitioner) en AWS Skill Builder.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.8',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Student Rewards', path: '/rewards' },
        { name: 'Cursos', path: '/rewards/courses' },
      ]),
    ],
  },
  '/rewards/microcredentials': {
    title: 'Guía y Ranking de AWS Microcredentials | AWS SBG UG',
    description:
      'Ranking de las 10 AWS Microcredentials gratuitas en Skill Builder (de más fácil a más difícil), servicios AWS obligatorios, reglas del cooldown de 25 días y consejos tácticos para aprobar.',
    ogType: 'article',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.85',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Student Rewards', path: '/rewards' },
        { name: 'Microcredenciales', path: '/rewards/microcredentials' },
      ]),
    ],
  },
  '/rewards/certifications': {
    title: 'Certificaciones AWS: Rutas, Guías y Pósters | AWS SBG UG',
    description:
      'Rutas oficiales de AWS Certification por rol, pósters descargables de Cloud Practitioner (CLF-C02), AI Practitioner (AIF-C01) y ML Engineer Associate (MLA-C01), más recursos gratuitos.',
    ogType: 'article',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.9',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Student Rewards', path: '/rewards' },
        { name: 'Certificaciones', path: '/rewards/certifications' },
      ]),
    ],
  },
  '/rewards/faq': {
    title: 'Preguntas Frecuentes — Student Rewards | AWS SBG UG',
    description:
      'Respuestas a las dudas más comunes sobre verificación estudiantil con SheerID, códigos de AWS Skill Builder, créditos AWS y elegibilidad en la UG.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'monthly',
    priority: '0.7',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Student Rewards', path: '/rewards' },
        { name: 'FAQ', path: '/rewards/faq' },
      ]),
    ],
  },
  /* [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
  '/hackathon': {
    title: 'Hackathon de Data Science & IA en AWS 2027 | AWS SBG UG',
    description:
      'Participa en el Hackathon de Data Science & IA en AWS en la Universidad de Guayaquil (FCMF): 3 días de desarrollo virtual en la nube, charlas, pitch presencial y premios AWS.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'weekly',
    priority: '0.95',
    jsonLd: [
      HACKATHON_EVENT_SCHEMA,
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Hackathon 2027', path: '/hackathon' },
      ]),
    ],
  },
  '/hackathon/register': {
    title: 'Inscripción y Equipos — Hackathon AWS 2027 | AWS SBG UG',
    description:
      'Registra tu equipo de 1 a 5 integrantes para el Hackathon de Data Science & IA en AWS de la Universidad de Guayaquil y genera tu pase QR oficial.',
    ogType: 'website',
    robots: 'index, follow',
    changefreq: 'weekly',
    priority: '0.85',
    jsonLd: [
      buildBreadcrumb([
        { name: 'Inicio', path: '/' },
        { name: 'Hackathon 2027', path: '/hackathon' },
        { name: 'Inscripción', path: '/hackathon/register' },
      ]),
    ],
  },
  */
};

/**
 * Rutas privadas / autenticadas: no se indexan ni van al sitemap.
 */
export const PRIVATE_SEO_ROUTES = {
  /* [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
  '/hackathon/challenge': {
    title: 'Reto Oficial — Hackathon AWS 2027 | AWS SBG UG',
    description: 'Acceso restringido a competidores acreditados del Hackathon de Data Science & IA en AWS.',
    robots: 'noindex, nofollow',
  },
  '/hackathon/submission': {
    title: 'Entrega de Proyecto — Hackathon AWS 2027 | AWS SBG UG',
    description: 'Portal de entrega oficial de repositorio, demo y arquitectura AWS para equipos del Hackathon.',
    robots: 'noindex, nofollow',
  },
  '/hackathon/evaluation': {
    title: 'Evaluación de Jurados — Hackathon AWS 2027 | AWS SBG UG',
    description: 'Panel privado de calificación por rúbrica ponderada para jurados acreditados.',
    robots: 'noindex, nofollow',
  },
  '/hackathon/judges': {
    title: 'Estado de Jurados — Hackathon AWS 2027 | AWS SBG UG',
    description: 'Monitoreo interno de avance de calificaciones para organizadores del Hackathon.',
    robots: 'noindex, nofollow',
  },
  '/hackathon/checkin': {
    title: 'Control de Acceso QR — Hackathon AWS 2027 | AWS SBG UG',
    description: 'Herramienta operativa de acreditación y check-in QR para staff en FCMF · UG.',
    robots: 'noindex, nofollow',
  },
  '/hackathon/stage': {
    title: 'Stage Podio — Hackathon AWS 2027 | AWS SBG UG',
    description: 'Modo proyección de resultados y podio oficial del Hackathon de Data Science & IA en AWS.',
    robots: 'noindex, nofollow',
  },
  */
};

export const NOT_FOUND_SEO = {
  title: '404 - Página no encontrada | AWS SBG UG',
  description: 'La ruta solicitada no existe en el portal de AWS Student Builder Group — Universidad de Guayaquil.',
  robots: 'noindex, nofollow',
};

/**
 * Alias de redirección permanente (301 en CloudFront Edge + Navigate en React Router).
 */
export const SEO_REDIRECTS = {
  '/about': '/aws/about',
  '/team': '/aws/team',
  '/legacy': '/aws/legacy',
  '/events': '/aws/events',
  '/badges': '/aws/badges',
  '/equipo': '/aws/team',
  '/beneficios': '/rewards',
  '/cursos': '/rewards/courses',
  '/microcredenciales': '/rewards/microcredentials',
  '/certificaciones': '/rewards/certifications',
  '/eventos': '/aws/events',
  '/contacto': '/contact',
  '/comunidad': '/aws/about',
  // [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
  // '/hackathon/dashboard': '/hackathon',
  // '/hackathon/registro': '/hackathon/register',
  // '/hackathon/reto': '/hackathon/challenge',
  // '/hackathon/entrega': '/hackathon/submission',
  // '/hackathon/evaluacion': '/hackathon/evaluation',
  // '/hackathon/jurados': '/hackathon/judges',
};

export function normalizePathname(pathname = '/') {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function getSeoForPath(pathname) {
  const clean = normalizePathname(pathname);
  const canonicalPath = SEO_REDIRECTS[clean] || clean;

  const entry =
    PUBLIC_SEO_ROUTES[canonicalPath] ||
    PRIVATE_SEO_ROUTES[canonicalPath] ||
    (canonicalPath === '/404' ? NOT_FOUND_SEO : NOT_FOUND_SEO);

  const isIndexable = Boolean(PUBLIC_SEO_ROUTES[canonicalPath]);
  const canonicalUrl = isIndexable
    ? `${SITE_URL}${canonicalPath === '/' ? '/' : canonicalPath}`
    : `${SITE_URL}/`;

  return {
    title: entry.title,
    description: entry.description,
    robots: entry.robots || 'index, follow',
    ogType: entry.ogType || 'website',
    ogImage: entry.ogImage || DEFAULT_OG_IMAGE,
    ogImageAlt: entry.ogImageAlt || DEFAULT_OG_IMAGE_ALT,
    canonicalUrl,
    isIndexable,
    jsonLd: entry.jsonLd || [],
  };
}
