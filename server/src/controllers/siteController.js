import { AppError } from '../middleware/errorHandler.js';
import { sanitizeUrlField } from '../middleware/sanitize.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { deleteCloudinaryAsset, isOwnedCloudinaryId } from '../utils/cloudinary.js';

export const DEFAULT_SITE_SETTINGS = {
  brandName: 'SAKSHAM®',
  fullName: 'Saksham Shrestha',
  role: 'Creative Full-Stack Developer',
  location: 'Kathmandu, Nepal',
  timezone: 'Asia/Kathmandu',
  coordinates: '27.7172° N / 85.3240° E',
  availability: {
    isAvailable: true,
    label: 'Available for Select Work',
    note: 'Open for websites, web apps, e-commerce stores & full-stack builds.',
  },
  hero: {
    eyebrow: 'Digital Archive // Independent Practice',
    headlineLines: ['I BUILD', 'THINGS', 'THAT MOVE.'],
    intro:
      'Independent creative full-stack developer crafting expressive motion-led interfaces and resilient MERN systems from Kathmandu, Nepal.',
    archiveTag: 'EXHIBITION VOL. 02 — 2026',
    portraitUrl: '',
    portraitPublicId: '',
    portraitAlt: 'Portrait of Saksham Shrestha, creative full-stack developer in Kathmandu, Nepal',
  },
  manifesto: {
    eyebrow: '02 / Manifesto',
    statement:
      'The web is not a brochure. It is a living canvas where engineering precision meets visual tension, kinetic rhythm, and unapologetic curiosity.',
    paragraphs: [
      'I build interfaces that carry weight and intent — every scroll curve, typographic break, and state transition exists to guide attention rather than decorate empty space.',
      'Behind every tactile front-end frame runs disciplined architecture: clean REST APIs, hardened authentication, structured data models, and fast asset pipelines.',
      'Experimentation keeps the craft honest. Motion studies, custom shaders, AI-assisted workflows, and a questionable number of open browser tabs turn raw concepts into lasting work.',
    ],
    marqueeText: "IF IT WORKS, IT'S ARCHITECTURE",
  },
  skills: {
    eyebrow: '04 / Capability Archive',
    title: 'TOOLS OF THE ARCHIVE',
    subtitle: 'Curated index of engineering foundations, motion systems, and workflows used in production.',
    categories: [
      {
        id: 'frontend',
        index: '01',
        title: 'FRONTEND',
        description:
          'Responsive component architectures built for clarity, visual precision, and effortless frame rates across every screen.',
        items: ['React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS'],
      },
      {
        id: 'backend',
        index: '02',
        title: 'BACKEND',
        description:
          'Predictable server-side systems engineered around clean data modeling, secure endpoints, and resilient REST APIs.',
        items: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'REST APIs'],
      },
      {
        id: 'creative',
        index: '03',
        title: 'CREATIVE DEVELOPMENT',
        description:
          'Editorial art direction translated into scroll-driven choreography, smooth scrolling, and real-time 3D web graphics.',
        items: ['GSAP', 'ScrollTrigger', 'Lenis', 'Three.js', 'React Three Fiber'],
      },
      {
        id: 'design',
        index: '04',
        title: 'DESIGN & INTERACTION',
        description:
          'Expressive digital interfaces shaped by typographic hierarchy, tactile feedback, and intentional visual pacing.',
        items: ['Interactive interfaces', 'Motion design', 'Responsive design', 'Visual storytelling'],
      },
      {
        id: 'workflow',
        index: '05',
        title: 'TOOLS & WORKFLOW',
        description:
          'Disciplined tooling for version control, interface prototyping, asset optimization, and dependable shipping.',
        items: ['Git', 'GitHub', 'Figma', 'Cloudinary', 'Development workflows'],
      },
    ],
  },
  about: {
    eyebrow: '05 / The Human Behind The Code',
    title: 'SAKSHAM SHRESTHA',
    headline: 'Curiosity, rhythm, and full-stack discipline.',
    bioParagraphs: [
      "I'm Saksham — an independent creative developer based in Kathmandu, Nepal, drawn to the fragile overlap between editorial design, motion systems, and full-stack software engineering.",
      'I enjoy taking ambitious ideas and pushing them past sterile templates — building sites and applications that feel tactile, memorable, and grounded in solid engineering beneath the surface.',
      'AI is part of my everyday creative workflow, alongside relentless iteration, reading documentation past midnight, and constantly testing how the browser can behave less like a document and more like an exhibition space.',
    ],
    philosophy: 'Good engineering makes an experience reliable. Good art direction makes it unforgettable.',
    technicalInterests: [
      'Creative Frontend & Motion',
      'WebGL & Procedural Shaders',
      'Design Systems & Typography',
      'Full-Stack Architecture',
      'API Security & Media Pipelines',
      'AI-Assisted Workflows',
    ],
    personalInterests: [
      'Experimental Graphic Design',
      'Interactive Digital Exhibitions',
      'Spider-Man & Pop Culture',
      'Late-Night Prototyping',
      'Typography Specimens',
      'Independent Web Studios',
    ],
    journey: [
      {
        year: 'FOUNDATIONS',
        title: 'Core Web & Programming',
        detail: 'Built fundamentals across HTML, CSS, JavaScript, Python, and Java while exploring how layouts respond to code.',
      },
      {
        year: 'FULL-STACK',
        title: 'MERN Systems & Databases',
        detail: 'Moved into end-to-end product architecture with React, Node.js, Express, MongoDB, PostgreSQL, Redis, and Cloudinary.',
      },
      {
        year: 'MOTION',
        title: 'Creative Development & Choreography',
        detail: 'Focused deeply on GSAP ScrollTrigger, Lenis smooth scrolling, editorial composition, and custom interactive graphics.',
      },
      {
        year: 'NOW',
        title: 'Independent Digital Practice',
        detail: 'Designing and shipping expressive websites, digital exhibitions, and full-stack platforms from Kathmandu for clients anywhere.',
      },
    ],
  },
  experiments: {
    eyebrow: '06 / Creative Laboratory',
    title: 'LIVE EXPERIMENTS',
    description:
      'Interactive sandboxes exploring particle typography, real-time shaders, fluid displacement, and kinetic font axes.',
    promptPhrase: 'PROMPT ENGINEERING IS ENGINEERING.',
  },
  contact: {
    eyebrow: '07 / The Exit',
    headlineLines: ["LET'S MAKE", 'SOMETHING', 'MATTER.'],
    intro:
      'Have a bold website, interactive product, or full-stack system worth building properly? Send a note directly to the archive.',
    email: 'sakshamorig123@gmail.com',
    topics: ['Website', 'Web Application', 'E-commerce Store', 'Creative Frontend', 'Full-Stack Product'],
    responseNote: 'Kathmandu, Nepal (GMT +5:45) · Say hello anytime.',
  },
  socials: [
    { name: 'GitHub', url: 'https://github.com/Saksham4sure', handle: '@Saksham4sure' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/sakshamjsdev/', handle: '/in/sakshamjsdev' },
    { name: 'Instagram', url: 'https://www.instagram.com/aintwiz/', handle: '@aintwiz' },
    { name: 'Facebook', url: 'https://www.facebook.com/sakshamizhero', handle: '/sakshamizhero' },
  ],
  seo: {
    title: 'Saksham Shrestha — Creative Full-Stack Developer | Portfolio',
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
    ogImageUrl: '',
  },
};

function cleanStr(val, maxLen, fallback = '') {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function cleanStrArray(val, maxItems, maxLen) {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function mergeSiteSettings(doc) {
  if (!doc) return DEFAULT_SITE_SETTINGS;
  const raw = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const d = DEFAULT_SITE_SETTINGS;
  return {
    brandName: raw.brandName || d.brandName,
    fullName: raw.fullName || d.fullName,
    role: raw.role || d.role,
    location: raw.location || d.location,
    timezone: raw.timezone || d.timezone,
    coordinates: raw.coordinates || d.coordinates,
    availability: {
      isAvailable: typeof raw.availability?.isAvailable === 'boolean' ? raw.availability.isAvailable : d.availability.isAvailable,
      label: raw.availability?.label || d.availability.label,
      note: raw.availability?.note ?? d.availability.note,
    },
    hero: {
      eyebrow: raw.hero?.eyebrow || d.hero.eyebrow,
      headlineLines: raw.hero?.headlineLines?.length ? raw.hero.headlineLines : d.hero.headlineLines,
      intro: raw.hero?.intro || d.hero.intro,
      archiveTag: raw.hero?.archiveTag || d.hero.archiveTag,
      portraitUrl: raw.hero?.portraitUrl || '',
      portraitPublicId: raw.hero?.portraitPublicId || '',
      portraitAlt: raw.hero?.portraitAlt || d.hero.portraitAlt,
    },
    manifesto: {
      eyebrow: raw.manifesto?.eyebrow || d.manifesto.eyebrow,
      statement: raw.manifesto?.statement || d.manifesto.statement,
      paragraphs: raw.manifesto?.paragraphs?.length ? raw.manifesto.paragraphs : d.manifesto.paragraphs,
      marqueeText: raw.manifesto?.marqueeText || d.manifesto.marqueeText,
    },
    skills: {
      eyebrow: raw.skills?.eyebrow || d.skills.eyebrow,
      title: raw.skills?.title || d.skills.title,
      subtitle: raw.skills?.subtitle || d.skills.subtitle,
      categories: raw.skills?.categories?.length ? raw.skills.categories : d.skills.categories,
    },
    about: {
      eyebrow: raw.about?.eyebrow || d.about.eyebrow,
      title: raw.about?.title || d.about.title,
      headline: raw.about?.headline || d.about.headline,
      bioParagraphs: raw.about?.bioParagraphs?.length ? raw.about.bioParagraphs : d.about.bioParagraphs,
      philosophy: raw.about?.philosophy || d.about.philosophy,
      technicalInterests: raw.about?.technicalInterests?.length
        ? raw.about.technicalInterests
        : d.about.technicalInterests,
      personalInterests: raw.about?.personalInterests?.length
        ? raw.about.personalInterests
        : d.about.personalInterests,
      journey: raw.about?.journey?.length ? raw.about.journey : d.about.journey,
    },
    experiments: {
      eyebrow: raw.experiments?.eyebrow || d.experiments.eyebrow,
      title: raw.experiments?.title || d.experiments.title,
      description: raw.experiments?.description || d.experiments.description,
      promptPhrase: raw.experiments?.promptPhrase || d.experiments.promptPhrase,
    },
    contact: {
      eyebrow: raw.contact?.eyebrow || d.contact.eyebrow,
      headlineLines: raw.contact?.headlineLines?.length ? raw.contact.headlineLines : d.contact.headlineLines,
      intro: raw.contact?.intro || d.contact.intro,
      email: raw.contact?.email || d.contact.email,
      topics: raw.contact?.topics?.length ? raw.contact.topics : d.contact.topics,
      responseNote: raw.contact?.responseNote || d.contact.responseNote,
    },
    socials: raw.socials?.length ? raw.socials : d.socials,
    seo: {
      title: raw.seo?.title || d.seo.title,
      description: raw.seo?.description || d.seo.description,
      keywords: raw.seo?.keywords?.length ? raw.seo.keywords : d.seo.keywords,
      ogImageUrl: raw.seo?.ogImageUrl || '',
    },
    updatedAt: raw.updatedAt || null,
  };
}

function normalizeSiteUpdate(body = {}) {
  const update = {};

  if (body.brandName !== undefined) update.brandName = cleanStr(body.brandName, 40, DEFAULT_SITE_SETTINGS.brandName);
  if (body.fullName !== undefined) update.fullName = cleanStr(body.fullName, 80, DEFAULT_SITE_SETTINGS.fullName);
  if (body.role !== undefined) update.role = cleanStr(body.role, 120);
  if (body.location !== undefined) update.location = cleanStr(body.location, 80);
  if (body.timezone !== undefined) update.timezone = cleanStr(body.timezone, 60, 'Asia/Kathmandu');
  if (body.coordinates !== undefined) update.coordinates = cleanStr(body.coordinates, 60);

  if (body.availability && typeof body.availability === 'object') {
    update.availability = {
      isAvailable: Boolean(body.availability.isAvailable),
      label: cleanStr(body.availability.label, 60),
      note: cleanStr(body.availability.note, 160),
    };
  }

  if (body.hero && typeof body.hero === 'object') {
    const portraitUrl = sanitizeUrlField(body.hero.portraitUrl ?? '', 'Portrait URL');
    let portraitPublicId = '';
    if (typeof body.hero.portraitPublicId === 'string' && body.hero.portraitPublicId.trim()) {
      const id = body.hero.portraitPublicId.trim();
      if (!isOwnedCloudinaryId(id)) {
        throw new AppError('Portrait asset ID must belong to the configured Cloudinary folder', 400);
      }
      portraitPublicId = id;
    }
    update.hero = {
      eyebrow: cleanStr(body.hero.eyebrow, 100),
      headlineLines: cleanStrArray(body.hero.headlineLines, 5, 48),
      intro: cleanStr(body.hero.intro, 420),
      archiveTag: cleanStr(body.hero.archiveTag, 80),
      portraitUrl: portraitUrl || '',
      portraitPublicId: portraitUrl ? portraitPublicId : '',
      portraitAlt: cleanStr(body.hero.portraitAlt, 200),
    };
  }

  if (body.manifesto && typeof body.manifesto === 'object') {
    update.manifesto = {
      eyebrow: cleanStr(body.manifesto.eyebrow, 80),
      statement: cleanStr(body.manifesto.statement, 600),
      paragraphs: cleanStrArray(body.manifesto.paragraphs, 6, 600),
      marqueeText: cleanStr(body.manifesto.marqueeText, 160),
    };
  }

  if (body.skills && typeof body.skills === 'object') {
    const categories = Array.isArray(body.skills.categories)
      ? body.skills.categories
          .filter((c) => c && typeof c === 'object' && typeof c.title === 'string' && c.title.trim())
          .slice(0, 8)
          .map((c, idx) => ({
            id: cleanStr(c.id, 40) || `cat-${idx + 1}`,
            index: cleanStr(c.index, 10) || String(idx + 1).padStart(2, '0'),
            title: cleanStr(c.title, 80),
            description: cleanStr(c.description, 260),
            items: cleanStrArray(c.items, 16, 48),
          }))
      : [];
    update.skills = {
      eyebrow: cleanStr(body.skills.eyebrow, 80),
      title: cleanStr(body.skills.title, 120),
      subtitle: cleanStr(body.skills.subtitle, 320),
      categories,
    };
  }

  if (body.about && typeof body.about === 'object') {
    const journey = Array.isArray(body.about.journey)
      ? body.about.journey
          .filter((j) => j && typeof j === 'object' && (j.title || j.detail))
          .slice(0, 8)
          .map((j) => ({
            year: cleanStr(j.year, 30),
            title: cleanStr(j.title, 120),
            detail: cleanStr(j.detail, 400),
          }))
      : [];
    update.about = {
      eyebrow: cleanStr(body.about.eyebrow, 80),
      title: cleanStr(body.about.title, 120),
      headline: cleanStr(body.about.headline, 240),
      bioParagraphs: cleanStrArray(body.about.bioParagraphs, 8, 800),
      philosophy: cleanStr(body.about.philosophy, 400),
      technicalInterests: cleanStrArray(body.about.technicalInterests, 12, 80),
      personalInterests: cleanStrArray(body.about.personalInterests, 12, 80),
      journey,
    };
  }

  if (body.experiments && typeof body.experiments === 'object') {
    update.experiments = {
      eyebrow: cleanStr(body.experiments.eyebrow, 80),
      title: cleanStr(body.experiments.title, 120),
      description: cleanStr(body.experiments.description, 360),
      promptPhrase: cleanStr(body.experiments.promptPhrase, 120),
    };
  }

  if (body.contact && typeof body.contact === 'object') {
    const rawEmail = cleanStr(body.contact.email, 120);
    if (rawEmail && !/^\S+@\S+\.\S+$/.test(rawEmail)) {
      throw new AppError('Please provide a valid contact email address', 400);
    }
    update.contact = {
      eyebrow: cleanStr(body.contact.eyebrow, 80),
      headlineLines: cleanStrArray(body.contact.headlineLines, 5, 48),
      intro: cleanStr(body.contact.intro, 400),
      email: rawEmail,
      topics: cleanStrArray(body.contact.topics, 8, 60),
      responseNote: cleanStr(body.contact.responseNote, 160),
    };
  }

  if (Array.isArray(body.socials)) {
    update.socials = body.socials
      .filter((s) => s && typeof s === 'object' && typeof s.name === 'string' && typeof s.url === 'string')
      .slice(0, 8)
      .map((s) => {
        const cleanUrl = sanitizeUrlField(s.url, `${s.name} URL`);
        if (!cleanUrl) return null;
        return {
          name: cleanStr(s.name, 40),
          url: cleanUrl,
          handle: cleanStr(s.handle, 80),
        };
      })
      .filter(Boolean);
  }

  if (body.seo && typeof body.seo === 'object') {
    const ogImageUrl = sanitizeUrlField(body.seo.ogImageUrl ?? '', 'SEO OG Image URL');
    update.seo = {
      title: cleanStr(body.seo.title, 140),
      description: cleanStr(body.seo.description, 320),
      keywords: cleanStrArray(body.seo.keywords, 24, 60),
      ogImageUrl: ogImageUrl || '',
    };
  }

  return update;
}

export async function getSiteSettings(_req, res) {
  const doc = await SiteSettings.findOne({ key: 'default' }).lean();
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({
    success: true,
    settings: mergeSiteSettings(doc),
  });
}

export async function updateSiteSettings(req, res) {
  const existing = await SiteSettings.findOne({ key: 'default' }).lean();
  const payload = normalizeSiteUpdate(req.body || {});
  const oldPortraitId = existing?.hero?.portraitPublicId || '';

  const updated = await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: { key: 'default', ...payload } },
    { upsert: true, returnDocument: 'after', runValidators: true }
  ).lean();

  const newPortraitId = updated?.hero?.portraitPublicId || '';
  if (oldPortraitId && oldPortraitId !== newPortraitId) {
    await deleteCloudinaryAsset(oldPortraitId);
  }

  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.json({
    success: true,
    settings: mergeSiteSettings(updated),
  });
}
