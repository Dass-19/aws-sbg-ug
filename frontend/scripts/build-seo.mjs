/**
 * Post-build SEO generator for AWS S3 + CloudFront SPA hosting.
 *
 * Reads dist/index.html produced by Vite and emits:
 * - dist/<route>/index.html for every public canonical route (unique title, description,
 *   canonical, Open Graph, Twitter Cards, and JSON-LD structured data)
 * - dist/private/index.html and dist/404/index.html with `noindex, nofollow`
 * - dist/sitemap.xml (and keeps public/sitemap.xml synchronized)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_WIDTH,
  NOT_FOUND_SEO,
  PUBLIC_SEO_ROUTES,
  SITE_NAME,
  SITE_URL,
} from '../src/data/seoData.js';
// [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
// import { HACKATHON_FAQS } from '../src/data/hackathonData.js';
import { FAQS } from '../src/data/faqData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(FRONTEND_DIR, 'dist');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildFaqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

function replaceTag(html, regex, replacement) {
  if (!regex.test(html)) {
    throw new Error(`SEO build failed: expected pattern not found in dist/index.html: ${regex}`);
  }
  return html.replace(regex, replacement);
}

function renderHtml(template, seo) {
  const title = seo.title;
  const description = seo.description;
  const robots = seo.robots || 'index, follow';
  const canonicalUrl = seo.canonicalUrl;
  const ogType = seo.ogType || 'website';
  const ogImage = seo.ogImage || DEFAULT_OG_IMAGE;
  const ogImageAlt = seo.ogImageAlt || DEFAULT_OG_IMAGE_ALT;

  let html = template;
  html = replaceTag(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeText(title)}</title>`);
  html = replaceTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(description)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${escapeAttr(robots)}" />`
  );
  html = replaceTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );

  // Open Graph
  html = replaceTag(
    html,
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${escapeAttr(ogType)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(title)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(description)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeAttr(ogImage)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:width" content="${seo.ogImageWidth || DEFAULT_OG_IMAGE_WIDTH}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:height" content="${seo.ogImageHeight || DEFAULT_OG_IMAGE_HEIGHT}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:image:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:type" content="${DEFAULT_OG_IMAGE_TYPE}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:alt" content="${escapeAttr(ogImageAlt)}" />`
  );

  // Twitter / X
  html = replaceTag(
    html,
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image:alt" content="${escapeAttr(ogImageAlt)}" />`
  );

  // Strip any previously injected JSON-LD or route-specific preload tags
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  html = html.replace(/\s*<link\s+rel="preload"\s+as="image"[^>]*\/?>/g, '');

  const headInjections = [];
  if (seo.preloadHero) {
    headInjections.push(
      '    <link rel="preload" as="image" type="image/webp" href="/images/community_day_ug-1024.webp" imagesrcset="/images/community_day_ug-640.webp 640w, /images/community_day_ug-768.webp 768w, /images/community_day_ug-1024.webp 1024w, /images/community_day_ug-1400.webp 1400w" imagesizes="(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), 1216px" fetchpriority="high" />'
    );
  }
  if (Array.isArray(seo.jsonLd) && seo.jsonLd.length > 0) {
    for (const schema of seo.jsonLd) {
      const safeJson = JSON.stringify(schema).replace(/</g, '\\u003c');
      headInjections.push(`    <script type="application/ld+json">${safeJson}</script>`);
    }
  }
  if (headInjections.length > 0) {
    html = html.replace('</head>', `${headInjections.join('\n')}\n  </head>`);
  }

  return html;
}

function writeRouteHtml(routePath, html) {
  const outPath =
    routePath === '/'
      ? path.join(DIST_DIR, 'index.html')
      : path.join(DIST_DIR, routePath.replace(/^\/+/, ''), 'index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  return path.relative(DIST_DIR, outPath);
}

function buildSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = Object.entries(PUBLIC_SEO_ROUTES)
    .filter(([, meta]) => !String(meta.robots || '').includes('noindex'))
    .map(([routePath, meta]) => {
      const loc = `${SITE_URL}${routePath === '/' ? '/' : routePath}`;
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${meta.changefreq || 'monthly'}</changefreq>`,
        `    <priority>${meta.priority || '0.7'}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`dist/index.html not found at ${TEMPLATE_PATH}. Run "vite build" first.`);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const generatedFiles = [];

  for (const [routePath, meta] of Object.entries(PUBLIC_SEO_ROUTES)) {
    const extraSchemas = [];
    // [DESACTIVADO TEMPORALMENTE — Hackathon fuera de deploy]
    // if (routePath === '/hackathon') {
    //   extraSchemas.push(buildFaqSchema(HACKATHON_FAQS));
    // } else
    if (routePath === '/rewards/faq') {
      extraSchemas.push(buildFaqSchema(FAQS));
    }

    const html = renderHtml(template, {
      ...meta,
      preloadHero: routePath === '/',
      canonicalUrl: `${SITE_URL}${routePath === '/' ? '/' : routePath}`,
      jsonLd: [...(meta.jsonLd || []), ...extraSchemas],
    });

    generatedFiles.push(writeRouteHtml(routePath, html));
  }

  // Private / auth-gated shell (noindex, nofollow)
  const privateHtml = renderHtml(template, {
    title: 'Portal Privado | AWS SBG UG',
    description: 'Sección privada del portal de AWS Student Builder Group — Universidad de Guayaquil.',
    robots: 'noindex, nofollow',
    canonicalUrl: `${SITE_URL}/`,
    jsonLd: [],
  });
  generatedFiles.push(writeRouteHtml('/private', privateHtml));

  // 404 shell (noindex, nofollow)
  const notFoundHtml = renderHtml(template, {
    ...NOT_FOUND_SEO,
    canonicalUrl: `${SITE_URL}/`,
    jsonLd: [],
  });
  generatedFiles.push(writeRouteHtml('/404', notFoundHtml));

  // Sitemap XML
  const sitemapXml = buildSitemapXml();
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  if (fs.existsSync(PUBLIC_DIR)) {
    fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  }

  console.log(
    `[build-seo] Generated ${generatedFiles.length} HTML route shells + sitemap.xml (${Object.keys(PUBLIC_SEO_ROUTES).length} public URLs)`
  );
}

main();
