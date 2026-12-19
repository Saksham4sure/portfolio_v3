import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Project } from '../models/Project.js';

const SITE_NAME = 'Saksham Shrestha';
const BRAND_NAME = 'SAKSHAM®';
const DEFAULT_ORIGIN = 'https://www.sakshamstha.com.np';
const DEFAULT_TITLE = 'Saksham Shrestha — Creative Full-Stack Developer | Portfolio';
const DEFAULT_OG_TITLE = 'Saksham Shrestha — Creative Full-Stack Developer';
const DEFAULT_DESCRIPTION =
  'Portfolio of Saksham Shrestha, an independent creative full-stack developer in Kathmandu, Nepal building React, GSAP, Node.js, and MongoDB web experiences.';
const DEFAULT_KEYWORDS = [
  'Saksham Shrestha',
  'Creative Developer',
  'Full-Stack Developer',
  'MERN Stack Developer',
  'Web Developer Nepal',
  'Kathmandu Developer',
  'React Developer',
  'GSAP',
  'Node.js',
  'MongoDB',
  'Frontend Engineer',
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
const SLUG_RE = /^[a-z0-9-]+$/;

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

export function getCanonicalOrigin() {
  const raw = env.siteUrl || DEFAULT_ORIGIN;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    // Fallback to default origin
  }
  return DEFAULT_ORIGIN;
}

export function toAbsoluteUrl(raw, origin = getCanonicalOrigin()) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed, `${origin}/`);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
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
    image: `${origin}/og-image.jpg`,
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

  if (meta.schema === null) {
    html = html.replace(/<script\s+id=["']seo-jsonld["'][^>]*>[\s\S]*?<\/script>/i, '');
  } else if (meta.schema) {
    const jsonLdTag = `<script id="seo-jsonld" type="application/ld+json">${safeJsonLd(meta.schema)}</script>`;
    if (/<script\s+id=["']seo-jsonld["'][^>]*>[\s\S]*?<\/script>/i.test(html)) {
      html = html.replace(/<script\s+id=["']seo-jsonld["'][^>]*>[\s\S]*?<\/script>/i, jsonLdTag);
    } else {
      html = html.replace('</head>', `    ${jsonLdTag}\n  </head>`);
    }
  }
  return html;
}

export async function buildRobotsTxt() {
  const origin = getCanonicalOrigin();
  const sitemapUrl = toAbsoluteUrl('/sitemap.xml', origin);
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${sitemapUrl}\n`;
}

export async function buildSitemapXml() {
  const origin = getCanonicalOrigin();
  const today = new Date().toISOString().split('T')[0];

  let projects = [];
  if (mongoose.connection.readyState === 1) {
    try {
      projects = await Project.find(
        { status: { $ne: 'draft' } },
        { slug: 1, title: 1, imageUrl: 1, updatedAt: 1, createdAt: 1 }
      )
        .sort({ featured: -1, order: 1, createdAt: -1 })
        .lean();
    } catch {
      projects = [];
    }
  }

  const seenUrls = new Set();
  const homeUrl = toAbsoluteUrl('/', origin);
  seenUrls.add(homeUrl);

  const urls = [
    `  <url>\n    <loc>${escapeXml(homeUrl)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ];

  for (const project of projects) {
    const slug = String(project?.slug || '').trim().toLowerCase();
    if (!slug || !SLUG_RE.test(slug)) continue;

    const projectUrl = toAbsoluteUrl(`/projects/${encodeURIComponent(slug)}`, origin);
    if (!projectUrl || seenUrls.has(projectUrl)) continue;
    seenUrls.add(projectUrl);

    const lastmodDate = project.updatedAt || project.createdAt;
    const lastmod = lastmodDate ? new Date(lastmodDate).toISOString().split('T')[0] : today;
    const validImageUrl = toAbsoluteUrl(project.imageUrl, origin);
    const imageTag = validImageUrl
      ? `\n    <image:image>\n      <image:loc>${escapeXml(validImageUrl)}</image:loc>\n      <image:title>${escapeXml(`${project.title} — ${SITE_NAME}`)}</image:title>\n    </image:image>`
      : '';
    urls.push(
      `  <url>\n    <loc>${escapeXml(projectUrl)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>${imageTag}\n  </url>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
}

export async function renderSeoHtml(req, baseHtml) {
  const origin = getCanonicalOrigin();
  const pathname = (req.path || '/').replace(/\/+$/, '') || '/';
  const defaultImage = `${origin}/og-image.jpg`;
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
        schema: null,
      }),
    };
  }

  const projectMatch = pathname.match(/^\/projects\/([^/]+)$/i);
  if (projectMatch) {
    const slug = projectMatch[1].toLowerCase();
    let project = null;
    if (SLUG_RE.test(slug) && mongoose.connection.readyState === 1) {
      try {
        project = await Project.findOne({ slug, status: { $ne: 'draft' } }).lean();
      } catch {
        project = null;
      }
    }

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
          schema: null,
        }),
      };
    }

    const projectUrl = `${origin}/projects/${encodeURIComponent(project.slug)}`;
    const validCover = toAbsoluteUrl(project.imageUrl, origin);
    const validGallery = Array.isArray(project.gallery)
      ? project.gallery.map((g) => toAbsoluteUrl(g?.imageUrl, origin)).filter(Boolean)
      : [];
    const images = [validCover, ...validGallery].filter(Boolean);
    const metaTitle = project.seoTitle
      ? `${project.seoTitle} — ${SITE_NAME}`
      : `${project.title} — ${SITE_NAME} | Project`;
    const metaDescription = truncateText(
      project.seoDescription || project.summary || project.description
    );
    const externalRefs = [toAbsoluteUrl(project.liveUrl, origin), toAbsoluteUrl(project.repoUrl, origin)].filter(Boolean);

    return {
      status: 200,
      html: injectHeadMetadata(baseHtml, {
        title: metaTitle,
        ogTitle: `${project.title} — ${SITE_NAME}`,
        ogType: 'article',
        description: metaDescription,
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
        image: validCover || defaultImage,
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
                { '@type': 'ListItem', position: 2, name: project.title, item: projectUrl },
              ],
            },
            {
              '@type': 'CreativeWork',
              '@id': `${projectUrl}#project`,
              name: project.title,
              headline: project.title,
              url: projectUrl,
              mainEntityOfPage: { '@type': 'WebPage', '@id': projectUrl },
              description: truncateText(project.seoDescription || project.summary || project.description, 320),
              author: { '@id': `${origin}/#person` },
              creator: { '@id': `${origin}/#person` },
              ...(project.category ? { genre: project.category } : {}),
              ...(project.createdAt ? { datePublished: project.createdAt } : {}),
              ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
              ...(images.length > 0 ? { image: images } : {}),
              ...(Array.isArray(project.techStack) && project.techStack.length > 0
                ? { keywords: project.techStack.join(', ') }
                : {}),
              ...(externalRefs.length > 0 ? { sameAs: externalRefs } : {}),
            },
          ],
        },
      }),
    };
  }

  if (pathname !== '/') {
    return {
      status: 404,
      xRobotsTag: 'noindex, nofollow',
      html: injectHeadMetadata(baseHtml, {
        title: `Page Not Found — ${SITE_NAME}`,
        ogTitle: `Page Not Found — ${SITE_NAME}`,
        description: `The requested page could not be found on ${SITE_NAME}'s portfolio.`,
        canonicalUrl: `${origin}${pathname}`,
        robots: 'noindex, nofollow',
        image: defaultImage,
        imageAlt: `${SITE_NAME} — Portfolio`,
        schema: null,
      }),
    };
  }

  let projects = [];
  if (mongoose.connection.readyState === 1) {
    try {
      projects = await Project.find(
        { status: { $ne: 'draft' } },
        { slug: 1, title: 1 }
      )
        .sort({ featured: -1, order: 1, createdAt: -1 })
        .lean();
    } catch {
      projects = [];
    }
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
      itemListElement: projects
        .filter((p) => p?.slug && SLUG_RE.test(String(p.slug).toLowerCase()))
        .map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/projects/${encodeURIComponent(String(p.slug).toLowerCase())}`,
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
