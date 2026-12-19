import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Project } from '../models/Project.js';

const SITE_NAME = 'Saksham Shrestha';
const BRAND_NAME = 'SAKSHAM®';
const DEFAULT_TITLE = 'Saksham Shrestha — Creative Full-Stack Developer | Portfolio';
const DEFAULT_OG_TITLE = 'Saksham Shrestha — Creative Full-Stack Developer';
const DEFAULT_DESCRIPTION =
  'Portfolio of Saksham Shrestha, an independent creative full-stack developer in Kathmandu, Nepal building React, GSAP, Node.js, and MongoDB web experiences.';
const DEFAULT_KEYWORDS = [
  'Saksham Shrestha',
  'Saksham',
  'SAKSHAM',
  'Creative Developer',
  'Full-Stack Developer',
  'Web Developer Nepal',
  'Kathmandu Developer',
  'React Developer',
  'GSAP',
  'Lenis',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'MongoDB',
  'Frontend Engineer',
  'Portfolio',
];
const SOCIAL_URLS = [
  'https://github.com/Saksham4sure',
  'https://www.linkedin.com/in/sakshamjsdev/',
  'https://www.instagram.com/aintwiz/',
  'https://www.facebook.com/sakshamizhero',
];
const SKILLS = [
  'React',
  'JavaScript',
  'TypeScript',
  'GSAP',
  'Lenis',
  'Tailwind CSS',
  'Node.js',
  'Express.js',
  'MongoDB',
  'Full-Stack Web Development',
  'Creative Frontend Engineering',
  'Motion Choreography',
  'UI/UX Engineering',
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function truncateText(text, maxLen = 160) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return DEFAULT_DESCRIPTION;
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function resolveRequestOrigin(req) {
  const host = req.get('host');
  if (host) {
    const proto = req.protocol || 'https';
    return `${proto}://${host}`.replace(/\/+$/, '');
  }
  return (env.clientUrl || '').replace(/\/+$/, '');
}

function buildPersonNode(origin) {
  return {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: SITE_NAME,
    alternateName: ['Saksham', BRAND_NAME, 'Saksham4sure', 'sakshamjsdev', 'aintwiz'],
    url: `${origin}/`,
    jobTitle: 'Creative Full-Stack Developer',
    description: DEFAULT_DESCRIPTION,
    email: 'mailto:sakshamorig123@gmail.com',
    image: `${origin}/og-image.png`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Kathmandu',
      addressCountry: 'NP',
    },
    homeLocation: {
      '@type': 'Place',
      name: 'Kathmandu, Nepal',
    },
    knowsAbout: SKILLS,
    sameAs: SOCIAL_URLS,
  };
}

function replaceOrInsertMeta(html, attrName, attrValue, content) {
  const escaped = escapeHtml(content);
  const pattern = new RegExp(`<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*>`, 'i');
  const tag = `<meta ${attrName}="${attrValue}" content="${escaped}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function replaceOrInsertCanonical(html, canonicalUrl) {
  const escaped = escapeHtml(canonicalUrl);
  const pattern = /<link\s+[^>]*rel=["']canonical["'][^>]*>/i;
  const tag = `<link rel="canonical" href="${escaped}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function injectHeadMetadata(baseHtml, meta) {
  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  html = replaceOrInsertCanonical(html, meta.canonicalUrl);
  html = replaceOrInsertMeta(html, 'name', 'description', meta.description);
  if (meta.keywords) {
    html = replaceOrInsertMeta(html, 'name', 'keywords', meta.keywords);
  }
  html = replaceOrInsertMeta(html, 'name', 'robots', meta.robots);
  html = replaceOrInsertMeta(html, 'name', 'googlebot', meta.robots);
  html = replaceOrInsertMeta(html, 'property', 'og:type', meta.ogType || 'website');
  html = replaceOrInsertMeta(html, 'property', 'og:url', meta.canonicalUrl);
  html = replaceOrInsertMeta(html, 'property', 'og:title', meta.ogTitle || meta.title);
  html = replaceOrInsertMeta(html, 'property', 'og:description', meta.description);
  html = replaceOrInsertMeta(html, 'property', 'og:image', meta.image);
  html = replaceOrInsertMeta(html, 'property', 'og:image:alt', meta.imageAlt);
  html = replaceOrInsertMeta(html, 'name', 'twitter:title', meta.ogTitle || meta.title);
  html = replaceOrInsertMeta(html, 'name', 'twitter:description', meta.description);
  html = replaceOrInsertMeta(html, 'name', 'twitter:image', meta.image);
  html = replaceOrInsertMeta(html, 'name', 'twitter:image:alt', meta.imageAlt);

  if (meta.schema) {
    const jsonLdTag = `<script id="seo-jsonld" type="application/ld+json">${safeJsonLd(meta.schema)}</script>`;
    if (/<script\s+id=["']seo-jsonld["'][^>]*>[\s\S]*?<\/script>/i.test(html)) {
      html = html.replace(/<script\s+id=["']seo-jsonld["'][^>]*>[\s\S]*?<\/script>/i, jsonLdTag);
    } else {
      html = html.replace('</head>', `    ${jsonLdTag}\n  </head>`);
    }
  }
  return html;
}

export async function buildRobotsTxt(req) {
  const origin = resolveRequestOrigin(req);
  const sitemapLine = origin ? `Sitemap: ${origin}/sitemap.xml` : 'Sitemap: /sitemap.xml';
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\n${sitemapLine}\n`;
}

export async function buildSitemapXml(req) {
  const origin = resolveRequestOrigin(req);
  const today = new Date().toISOString().split('T')[0];

  let projects = [];
  if (mongoose.connection.readyState === 1) {
    projects = await Project.find({}, { slug: 1, title: 1, imageUrl: 1, updatedAt: 1, createdAt: 1 })
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .lean();
  }

  const urls = [
    `  <url>\n    <loc>${escapeXml(`${origin}/`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ];

  for (const project of projects) {
    if (!project?.slug) continue;
    const loc = escapeXml(`${origin}/projects/${encodeURIComponent(project.slug)}`);
    const lastmodDate = project.updatedAt || project.createdAt;
    const lastmod = lastmodDate ? new Date(lastmodDate).toISOString().split('T')[0] : today;
    const imageTag = project.imageUrl
      ? `\n    <image:image>\n      <image:loc>${escapeXml(project.imageUrl)}</image:loc>\n      <image:title>${escapeXml(`${project.title} — ${SITE_NAME}`)}</image:title>\n    </image:image>`
      : '';
    urls.push(
      `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>${imageTag}\n  </url>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
}

export async function renderSeoHtml(req, baseHtml) {
  const origin = resolveRequestOrigin(req);
  const pathname = (req.path || '/').replace(/\/+$/, '') || '/';
  const defaultImage = `${origin}/og-image.png`;
  const robotsIndex = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  if (pathname === '/admin') {
    return {
      status: 200,
      xRobotsTag: 'noindex, nofollow, noarchive',
      html: injectHeadMetadata(baseHtml, {
        title: `Admin Workspace — ${SITE_NAME}`,
        ogTitle: `Admin Workspace — ${SITE_NAME}`,
        description: `Private admin workspace for ${SITE_NAME}.`,
        canonicalUrl: `${origin}/admin`,
        robots: 'noindex, nofollow, noarchive',
        image: defaultImage,
        imageAlt: `${SITE_NAME} — Portfolio`,
      }),
    };
  }

  const projectMatch = pathname.match(/^\/projects\/([a-z0-9-]+)$/i);
  if (projectMatch && mongoose.connection.readyState === 1) {
    const slug = projectMatch[1].toLowerCase();
    const project = await Project.findOne({ slug }).lean();

    if (!project) {
      return {
        status: 404,
        xRobotsTag: 'noindex, nofollow',
        html: injectHeadMetadata(baseHtml, {
          title: `Project Not Found — ${SITE_NAME}`,
          ogTitle: `Project Not Found — ${SITE_NAME}`,
          description: `The requested project could not be found in ${SITE_NAME}'s portfolio.`,
          canonicalUrl: `${origin}/projects/${encodeURIComponent(slug)}`,
          robots: 'noindex, nofollow',
          image: defaultImage,
          imageAlt: `${SITE_NAME} — Portfolio`,
        }),
      };
    }

    const projectUrl = `${origin}/projects/${encodeURIComponent(project.slug)}`;
    const images = [project.imageUrl, ...(Array.isArray(project.gallery) ? project.gallery.map((g) => g?.imageUrl) : [])]
      .filter(Boolean);

    return {
      status: 200,
      html: injectHeadMetadata(baseHtml, {
        title: `${project.title} — ${SITE_NAME} | Project`,
        ogTitle: `${project.title} — ${SITE_NAME}`,
        ogType: 'article',
        description: truncateText(project.summary || project.description),
        keywords: [
          project.title,
          project.category,
          ...(Array.isArray(project.techStack) ? project.techStack : []),
          SITE_NAME,
          'Full-Stack Developer',
          'Portfolio',
        ]
          .filter(Boolean)
          .join(', '),
        canonicalUrl: projectUrl,
        robots: robotsIndex,
        image: project.imageUrl || defaultImage,
        imageAlt: `${project.title} — Project showcase by ${SITE_NAME}`,
        schema: {
          '@context': 'https://schema.org',
          '@graph': [
            buildPersonNode(origin),
            {
              '@type': 'BreadcrumbList',
              '@id': `${projectUrl}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Projects', item: `${origin}/#projects` },
                { '@type': 'ListItem', position: 3, name: project.title, item: projectUrl },
              ],
            },
            {
              '@type': 'CreativeWork',
              '@id': `${projectUrl}#project`,
              name: project.title,
              headline: project.title,
              url: projectUrl,
              description: truncateText(project.summary || project.description, 320),
              author: { '@id': `${origin}/#person` },
              creator: { '@id': `${origin}/#person` },
              ...(project.category ? { genre: project.category } : {}),
              ...(project.createdAt ? { datePublished: project.createdAt } : {}),
              ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
              ...(images.length > 0 ? { image: images } : {}),
              ...(Array.isArray(project.techStack) && project.techStack.length > 0
                ? { keywords: project.techStack.join(', ') }
                : {}),
              ...(project.liveUrl ? { mainEntityOfPage: project.liveUrl } : {}),
            },
          ],
        },
      }),
    };
  }

  let projects = [];
  if (mongoose.connection.readyState === 1) {
    projects = await Project.find({}, { slug: 1, title: 1 })
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .lean();
  }

  const homeGraph = [
    buildPersonNode(origin),
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: `${origin}/`,
      name: `${SITE_NAME} — Portfolio`,
      alternateName: BRAND_NAME,
      inLanguage: 'en',
      publisher: { '@id': `${origin}/#person` },
      author: { '@id': `${origin}/#person` },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${origin}/#profilepage`,
      url: `${origin}/`,
      name: DEFAULT_OG_TITLE,
      mainEntity: { '@id': `${origin}/#person` },
      isPartOf: { '@id': `${origin}/#website` },
    },
  ];

  if (projects.length > 0) {
    homeGraph.push({
      '@type': 'ItemList',
      '@id': `${origin}/#projects`,
      name: `Selected Projects by ${SITE_NAME}`,
      numberOfItems: projects.length,
      itemListElement: projects.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${origin}/projects/${encodeURIComponent(p.slug)}`,
        name: p.title,
      })),
    });
  }

  return {
    status: 200,
    html: injectHeadMetadata(baseHtml, {
      title: DEFAULT_TITLE,
      ogTitle: DEFAULT_OG_TITLE,
      description: DEFAULT_DESCRIPTION,
      keywords: DEFAULT_KEYWORDS.join(', '),
      canonicalUrl: `${origin}/`,
      robots: robotsIndex,
      image: defaultImage,
      imageAlt: `${SITE_NAME} — Creative Full-Stack Developer Portfolio`,
      schema: {
        '@context': 'https://schema.org',
        '@graph': homeGraph,
      },
    }),
  };
}
