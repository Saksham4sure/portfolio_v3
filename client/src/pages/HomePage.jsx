import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AboutSection from '../components/AboutSection.jsx';
import ContactSection from '../components/ContactSection.jsx';
import ExperimentsSection from '../components/ExperimentsSection.jsx';
import Hero from '../components/Hero.jsx';
import ManifestoSection from '../components/ManifestoSection.jsx';
import ProjectsSection from '../components/ProjectsSection.jsx';
import SkillsSection from '../components/SkillsSection.jsx';
import { useLenis } from '../context/LenisContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { SITE_PROFILE, applyPageSeo, buildHomeSchema, getSiteOrigin } from '../lib/seo.js';

export default function HomePage({ ready = true }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollTo } = useLenis();
  const { site } = useSite();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const origin = getSiteOrigin();
    applyPageSeo({
      title: site.seo?.title || SITE_PROFILE.title,
      ogTitle: site.seo?.title || SITE_PROFILE.ogTitle,
      description: site.seo?.description || SITE_PROFILE.description,
      keywords: site.seo?.keywords?.length ? site.seo.keywords : SITE_PROFILE.keywords,
      path: '/',
      type: 'website',
      image: site.seo?.ogImageUrl || SITE_PROFILE.ogImagePath,
      schema: buildHomeSchema(origin, projects),
    });
  }, [projects, site.seo]);

  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) return undefined;
    const timer = setTimeout(() => {
      scrollTo(target === '#hero' ? 0 : target, { offset: target === '#hero' ? 0 : -64 });
      navigate(location.pathname, { replace: true, state: null });
    }, 120);
    return () => clearTimeout(timer);
  }, [location.state, location.pathname, navigate, scrollTo]);

  return (
    <main>
      <Hero ready={ready} />
      <ManifestoSection />
      <ProjectsSection onProjectsLoaded={setProjects} />
      <SkillsSection />
      <AboutSection />
      <ExperimentsSection />
      <ContactSection />
    </main>
  );
}
