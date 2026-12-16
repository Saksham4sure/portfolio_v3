import AboutSection from '../components/AboutSection.jsx';
import ContactSection from '../components/ContactSection.jsx';
import Hero from '../components/Hero.jsx';
import MarqueeSection from '../components/MarqueeSection.jsx';
import ProjectsSection from '../components/ProjectsSection.jsx';
import SkillsSection from '../components/SkillsSection.jsx';

export default function HomePage({ ready = true, bgReady = true }) {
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
