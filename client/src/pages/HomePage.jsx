import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AboutSection from '../components/AboutSection.jsx';
import ContactSection from '../components/ContactSection.jsx';
import Hero from '../components/Hero.jsx';
import MarqueeSection from '../components/MarqueeSection.jsx';
import ProjectsSection from '../components/ProjectsSection.jsx';
import SkillsSection from '../components/SkillsSection.jsx';
import { useLenis } from '../context/LenisContext.jsx';
import { SITE_PROFILE, applyPageSeo, buildHomeSchema, getSiteOrigin } from '../lib/seo.js';

export default function HomePage({ ready = true, bgReady = true }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollTo } = useLenis();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const origin = getSiteOrigin();
    applyPageSeo({
      title: SITE_PROFILE.title,
      ogTitle: SITE_PROFILE.ogTitle,
      description: SITE_PROFILE.description,
      keywords: SITE_PROFILE.keywords,
      path: '/',
      type: 'website',
      image: SITE_PROFILE.ogImagePath,
      schema: buildHomeSchema(origin, projects),
    });
  }, [projects]);

  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) return undefined;
    const timer = setTimeout(() => {
      scrollTo(target, { offset: 0 });
      navigate(location.pathname, { replace: true, state: null });
    }, 120);
    return () => clearTimeout(timer);
  }, [location.state, location.pathname, navigate, scrollTo]);

  return (
    <main>
      <Hero ready={ready} bgReady={bgReady} />
      <MarqueeSection />
      <SkillsSection />
      <AboutSection />
      <ProjectsSection onProjectsLoaded={setProjects} />
      <ContactSection />
    </main>
  );
}
