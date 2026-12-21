import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSite.js';
import { api } from '../lib/api.js';

const SiteContext = createContext({
  site: DEFAULT_SITE_SETTINGS,
  loading: false,
  refreshSite: async () => {},
  setSiteSettings: () => {},
});

function mergeSettings(incoming) {
  if (!incoming || typeof incoming !== 'object') return DEFAULT_SITE_SETTINGS;
  const d = DEFAULT_SITE_SETTINGS;
  return {
    ...d,
    ...incoming,
    availability: { ...d.availability, ...(incoming.availability || {}) },
    hero: {
      ...d.hero,
      ...(incoming.hero || {}),
      headlineLines:
        Array.isArray(incoming.hero?.headlineLines) && incoming.hero.headlineLines.length
          ? incoming.hero.headlineLines
          : d.hero.headlineLines,
    },
    manifesto: {
      ...d.manifesto,
      ...(incoming.manifesto || {}),
      paragraphs:
        Array.isArray(incoming.manifesto?.paragraphs) && incoming.manifesto.paragraphs.length
          ? incoming.manifesto.paragraphs
          : d.manifesto.paragraphs,
    },
    skills: {
      ...d.skills,
      ...(incoming.skills || {}),
      categories:
        Array.isArray(incoming.skills?.categories) && incoming.skills.categories.length
          ? incoming.skills.categories
          : d.skills.categories,
    },
    about: {
      ...d.about,
      ...(incoming.about || {}),
      bioParagraphs:
        Array.isArray(incoming.about?.bioParagraphs) && incoming.about.bioParagraphs.length
          ? incoming.about.bioParagraphs
          : d.about.bioParagraphs,
      technicalInterests:
        Array.isArray(incoming.about?.technicalInterests) && incoming.about.technicalInterests.length
          ? incoming.about.technicalInterests
          : d.about.technicalInterests,
      personalInterests:
        Array.isArray(incoming.about?.personalInterests) && incoming.about.personalInterests.length
          ? incoming.about.personalInterests
          : d.about.personalInterests,
      journey:
        Array.isArray(incoming.about?.journey) && incoming.about.journey.length
          ? incoming.about.journey
          : d.about.journey,
    },
    experiments: { ...d.experiments, ...(incoming.experiments || {}) },
    contact: {
      ...d.contact,
      ...(incoming.contact || {}),
      headlineLines:
        Array.isArray(incoming.contact?.headlineLines) && incoming.contact.headlineLines.length
          ? incoming.contact.headlineLines
          : d.contact.headlineLines,
      topics:
        Array.isArray(incoming.contact?.topics) && incoming.contact.topics.length
          ? incoming.contact.topics
          : d.contact.topics,
    },
    socials: Array.isArray(incoming.socials) && incoming.socials.length ? incoming.socials : d.socials,
    seo: {
      ...d.seo,
      ...(incoming.seo || {}),
      keywords:
        Array.isArray(incoming.seo?.keywords) && incoming.seo.keywords.length
          ? incoming.seo.keywords
          : d.seo.keywords,
    },
  };
}

export function SiteProvider({ children }) {
  const [site, setSite] = useState(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const res = await api.site.get();
      if (res?.settings) {
        setSite(mergeSettings(res.settings));
      }
    } catch {
      // Gracefully keep defaults when offline or backend unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  const setSiteSettings = useCallback((next) => {
    setSite(mergeSettings(next));
  }, []);

  return (
    <SiteContext.Provider value={{ site, loading, refreshSite, setSiteSettings }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
