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

      <section
        id="about"
        className="mx-auto max-w-[1440px] border-t border-[#3E3A38] px-6 py-20 sm:px-10 md:px-12"
      >
        <div className="grid gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase">
              About
            </p>
          </div>
          <div className="md:col-span-8">
            <p className="max-w-2xl text-xl leading-relaxed font-normal text-[#F2EFE9] sm:text-2xl">
              Independent full-stack developer blending thoughtful visual architecture, smooth
              motion choreography, and reliable backend systems into lasting web experiences.
            </p>
          </div>
        </div>
      </section>

      <ProjectsSection />
      <ContactSection />
    </main>
  );
}
