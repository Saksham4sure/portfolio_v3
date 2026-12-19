import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AboutSection from '../components/AboutSection.jsx';
import ContactSection from '../components/ContactSection.jsx';
import Hero from '../components/Hero.jsx';
import MarqueeSection from '../components/MarqueeSection.jsx';
import ProjectsSection from '../components/ProjectsSection.jsx';
import SkillsSection from '../components/SkillsSection.jsx';
import { useLenis } from '../context/LenisContext.jsx';

export default function HomePage({ ready = true, bgReady = true }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollTo } = useLenis();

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
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}
