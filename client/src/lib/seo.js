export const PRODUCTION_ORIGIN = 'https://www.sakshamstha.com.np';

export const SITE_PROFILE = {
  name: 'Saksham Shrestha',
  brand: 'SAKSHAM®',
  title: 'Saksham Shrestha — Creative Full-Stack Developer | Portfolio',
  ogTitle: 'Saksham Shrestha — Creative Full-Stack Developer',
  description:
    'Portfolio of Saksham Shrestha, an independent creative full-stack developer in Kathmandu, Nepal building React, GSAP, Node.js, and MongoDB web experiences.',
  keywords: [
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
  ],
  email: 'sakshamorig123@gmail.com',
  location: 'Kathmandu, Nepal',
  ogImagePath: '/og-image.jpg',
  socials: [
    'https://github.com/Saksham4sure',
    'https://www.linkedin.com/in/sakshamjsdev/',
    'https://www.instagram.com/aintwiz/',
    'https://www.facebook.com/sakshamizhero',
  ],
  skills: [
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
  ],
};

function normalizeOrigin(raw) {
  if (!raw || typeof raw !== 'string') return '';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    return '';
  }
  return '';
}

export function getSiteOrigin() {
  const configured = normalizeOrigin(import.meta.env.VITE_SITE_URL);
  if (configured) return configured;
  if (typeof window !== 'undefined' && window.location?.hostname) {
    const host = window.location.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') {
      return window.location.origin;
    }
  }
  return PRODUCTION_ORIGIN;
}

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (typeof document === 'undefined' || !href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(schema) {
  if (typeof document === 'undefined' || !schema) return;
  let script = document.getElementById('seo-jsonld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'seo-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema);
}

export function toAbsoluteUrl(raw, origin = getSiteOrigin()) {
  const base = normalizeOrigin(origin) || PRODUCTION_ORIGIN;
  if (!raw || typeof raw !== 'string') {
    return `${base}${SITE_PROFILE.ogImagePath}`;
  }
  const trimmed = raw.trim();
  if (!trimmed) return `${base}${SITE_PROFILE.ogImagePath}`;
  try {
    const parsed = new URL(trimmed, `${base}/`);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // Fallback below
  }
  return `${base}${SITE_PROFILE.ogImagePath}`;
}

export function truncateDescription(text, maxLen = 160) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return SITE_PROFILE.description;
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildPersonSchema(origin = getSiteOrigin()) {
  const base = normalizeOrigin(origin) || PRODUCTION_ORIGIN;
  return {
    '@type': 'Person',
    '@id': `${base}/#person`,
    name: SITE_PROFILE.name,
    alternateName: ['Saksham', 'SAKSHAM®', 'Saksham4sure', 'sakshamjsdev', 'aintwiz'],
    url: `${base}/`,
    jobTitle: 'Creative Full-Stack Developer',
    description: SITE_PROFILE.description,
    email: `mailto:${SITE_PROFILE.email}`,
    image: toAbsoluteUrl(SITE_PROFILE.ogImagePath, base),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Kathmandu',
      addressCountry: 'NP',
    },
    homeLocation: {
      '@type': 'Place',
      name: SITE_PROFILE.location,
    },
    knowsAbout: SITE_PROFILE.skills,
    sameAs: SITE_PROFILE.socials,
  };
}

export function buildHomeSchema(origin = getSiteOrigin(), projects = []) {
  const base = normalizeOrigin(origin) || PRODUCTION_ORIGIN;
  const graph = [
    buildPersonSchema(base),
    {
      '@type': 'WebSite',
      '@id': `${base}/#website`,
      url: `${base}/`,
      name: `${SITE_PROFILE.name} — Portfolio`,
      alternateName: SITE_PROFILE.brand,
      inLanguage: 'en',
      publisher: { '@id': `${base}/#person` },
      author: { '@id': `${base}/#person` },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${base}/#profilepage`,
      url: `${base}/`,
      name: SITE_PROFILE.ogTitle,
      mainEntity: { '@id': `${base}/#person` },
      isPartOf: { '@id': `${base}/#website` },
    },
  ];

  const publishedProjects = Array.isArray(projects)
    ? projects.filter((p) => p?.slug && p.status !== 'draft')
    : [];

  if (publishedProjects.length > 0) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${base}/#projects`,
      name: `Selected Projects by ${SITE_PROFILE.name}`,
      numberOfItems: publishedProjects.length,
      itemListElement: publishedProjects.map((project, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${base}/projects/${encodeURIComponent(project.slug)}`,
        name: project.title,
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildProjectSchema(origin = getSiteOrigin(), project) {
  const base = normalizeOrigin(origin) || PRODUCTION_ORIGIN;
  const projectUrl = `${base}/projects/${encodeURIComponent(project.slug)}`;
  const validCover = project.imageUrl ? toAbsoluteUrl(project.imageUrl, base) : null;
  const validGallery = Array.isArray(project.gallery)
    ? project.gallery
        .map((g) => (g?.imageUrl ? toAbsoluteUrl(g.imageUrl, base) : null))
        .filter(Boolean)
    : [];
  const images = [validCover, ...validGallery].filter(Boolean);
  const externalRefs = [project.liveUrl, project.repoUrl]
    .filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u.trim()))
    .map((u) => u.trim());

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonSchema(base),
      {
        '@type': 'BreadcrumbList',
        '@id': `${projectUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${base}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: project.title,
            item: projectUrl,
          },
        ],
      },
      {
        '@type': 'CreativeWork',
        '@id': `${projectUrl}#project`,
        name: project.title,
        headline: project.title,
        url: projectUrl,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': projectUrl,
        },
        description: truncateDescription(
          project.seoDescription || project.summary || project.description,
          320
        ),
        author: { '@id': `${base}/#person` },
        creator: { '@id': `${base}/#person` },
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
  };
}

export function applyPageSeo({
  title = SITE_PROFILE.title,
  ogTitle = title,
  description = SITE_PROFILE.description,
  keywords = SITE_PROFILE.keywords,
  path = '/',
  type = 'website',
  image = SITE_PROFILE.ogImagePath,
  imageAlt = `${SITE_PROFILE.name} — Creative Full-Stack Developer Portfolio`,
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  schema,
}) {
  if (typeof document === 'undefined') return;
  const origin = getSiteOrigin();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${origin}${cleanPath}`;
  const absImage = toAbsoluteUrl(image, origin);
  const keywordString = Array.isArray(keywords) ? keywords.filter(Boolean).join(', ') : keywords;

  document.title = title;
  upsertCanonical(canonicalUrl);

  upsertMeta('name', 'description', description);
  if (keywordString) upsertMeta('name', 'keywords', keywordString);
  upsertMeta('name', 'robots', robots);
  upsertMeta('name', 'googlebot', robots);

  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:title', ogTitle);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', absImage);
  upsertMeta('property', 'og:image:alt', imageAlt);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', ogTitle);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', absImage);
  upsertMeta('name', 'twitter:image:alt', imageAlt);

  if (schema === null) {
    document.getElementById('seo-jsonld')?.remove();
  } else if (schema) {
    upsertJsonLd(schema);
  }
}
