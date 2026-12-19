export const SITE_PROFILE = {
  name: 'Saksham Shrestha',
  brand: 'SAKSHAM®',
  title: 'Saksham Shrestha — Creative Full-Stack Developer | Portfolio',
  ogTitle: 'Saksham Shrestha — Creative Full-Stack Developer',
  description:
    'Portfolio of Saksham Shrestha, an independent creative full-stack developer in Kathmandu, Nepal building React, GSAP, Node.js, and MongoDB web experiences.',
  keywords: [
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
  ],
  email: 'sakshamorig123@gmail.com',
  location: 'Kathmandu, Nepal',
  ogImagePath: '/og-image.png',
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

export function getSiteOrigin() {
  const configured = (import.meta.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return '';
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

function toAbsoluteUrl(raw, origin) {
  if (!raw) return origin ? `${origin}${SITE_PROFILE.ogImagePath}` : SITE_PROFILE.ogImagePath;
  if (/^https?:\/\//i.test(raw)) return raw;
  const cleanPath = raw.startsWith('/') ? raw : `/${raw}`;
  return origin ? `${origin}${cleanPath}` : cleanPath;
}

export function truncateDescription(text, maxLen = 160) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return SITE_PROFILE.description;
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildPersonSchema(origin) {
  const base = origin || '';
  return {
    '@type': 'Person',
    '@id': `${base}/#person`,
    name: SITE_PROFILE.name,
    alternateName: ['Saksham', 'SAKSHAM®', 'Saksham4sure', 'sakshamjsdev', 'aintwiz'],
    url: `${base}/`,
    jobTitle: 'Creative Full-Stack Developer',
    description: SITE_PROFILE.description,
    email: `mailto:${SITE_PROFILE.email}`,
    image: toAbsoluteUrl(SITE_PROFILE.ogImagePath, origin),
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

export function buildHomeSchema(origin, projects = []) {
  const base = origin || '';
  const graph = [
    buildPersonSchema(origin),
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

  if (Array.isArray(projects) && projects.length > 0) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${base}/#projects`,
      name: `Selected Projects by ${SITE_PROFILE.name}`,
      numberOfItems: projects.length,
      itemListElement: projects.map((project, idx) => ({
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

export function buildProjectSchema(origin, project) {
  const base = origin || '';
  const projectUrl = `${base}/projects/${encodeURIComponent(project.slug)}`;
  const images = [project.imageUrl, ...(Array.isArray(project.gallery) ? project.gallery.map((g) => g?.imageUrl) : [])]
    .filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonSchema(origin),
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
            name: 'Projects',
            item: `${base}/#projects`,
          },
          {
            '@type': 'ListItem',
            position: 3,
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
        description: truncateDescription(project.summary || project.description, 320),
        author: { '@id': `${base}/#person` },
        creator: { '@id': `${base}/#person` },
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
  const canonicalUrl = origin ? `${origin}${cleanPath}` : cleanPath;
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
