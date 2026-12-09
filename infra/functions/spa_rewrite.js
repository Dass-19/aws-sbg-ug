// CloudFront Function (viewer-request) del comportamiento por defecto (SPA + SEO en S3).
// 1) Assets con extension (.js, .css, .webp, .xml, .txt, .json...) pasan directo a S3.
// 2) Trailing slashes (/hackathon/) y alias en espanol (/eventos, /beneficios...) responden 301.
// 3) Rutas publicas canonicas sirven su HTML pre-generado (<ruta>/index.html) con meta OG y JSON-LD.
// 4) Rutas privadas sirven /private/index.html (noindex) y desconocidas /404/index.html (noindex).
// No se asocia a /api/* ni /health, asi los 404 de la API se conservan intactos.

const PUBLIC_ROUTES = {
  '/aws/about': true,
  '/aws/team': true,
  '/aws/legacy': true,
  '/aws/events': true,
  '/aws/new': true, // oculta (noindex), solo por enlace directo
  '/aws/badges': true,
  '/contact': true,
  '/rewards': true,
  '/rewards/guide': true,
  '/rewards/checklist': true,
  '/rewards/courses': true,
  '/rewards/microcredentials': true,
  '/rewards/certifications': true,
  '/rewards/faq': true,
  // [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
  // '/hackathon': true,
  // '/hackathon/register': true,
};

const PRIVATE_ROUTES = {
  // [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
  // '/hackathon/challenge': true,
  // '/hackathon/submission': true,
  // '/hackathon/evaluation': true,
  // '/hackathon/judges': true,
  // '/hackathon/checkin': true,
  // '/hackathon/stage': true,
};

const REDIRECTS = {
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

function buildQueryString(qs) {
  if (!qs) return '';
  const parts = [];
  for (const key in qs) {
    const entry = qs[key];
    if (entry.multiValue && entry.multiValue.length > 0) {
      for (let i = 0; i < entry.multiValue.length; i++) {
        const val = entry.multiValue[i].value;
        parts.push(val ? `${key}=${val}` : key);
      }
    } else if (entry.value) {
      parts.push(`${key}=${entry.value}`);
    } else {
      parts.push(key);
    }
  }
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

function redirect301(location) {
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: {
      location: { value: location },
      'cache-control': { value: 'public, max-age=86400' },
    },
  };
}

function handler(event) {
  const request = event.request;
  const uri = request.uri || '/';
  const lastSlash = uri.lastIndexOf('/');
  const lastDot = uri.lastIndexOf('.');

  // Archivos estaticos con extension pasan directo a S3
  if (lastDot !== -1 && lastDot > lastSlash) {
    return request;
  }

  // Normalizar trailing slash (/hackathon/ -> 301 /hackathon)
  if (uri.length > 1 && uri.endsWith('/')) {
    const trimmed = uri.replace(/\/+$/, '') || '/';
    const target = REDIRECTS[trimmed] || trimmed;
    return redirect301(target + buildQueryString(request.querystring));
  }

  // Alias en espanol y rutas legacy -> 301 permanente a ruta canonica
  if (REDIRECTS[uri]) {
    return redirect301(REDIRECTS[uri] + buildQueryString(request.querystring));
  }

  if (uri === '/') {
    request.uri = '/index.html';
    return request;
  }

  if (PUBLIC_ROUTES[uri]) {
    request.uri = `${uri}/index.html`;
    return request;
  }

  if (PRIVATE_ROUTES[uri]) {
    request.uri = '/private/index.html';
    return request;
  }

  // /404 o cualquier ruta desconocida sin extension
  request.uri = '/404/index.html';
  return request;
}
