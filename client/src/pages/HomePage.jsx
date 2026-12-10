import ContactSection from '../components/ContactSection.jsx';
import Hero from '../components/Hero.jsx';
import ProjectsSection from '../components/ProjectsSection.jsx';

export default function HomePage() {
  return (
    <main>
      <Hero />

      <section
        id="about"
        className="mx-auto max-w-[1440px] border-t border-[#DCD8D0] px-6 py-20 sm:px-10 md:px-12"
      >
        <div className="grid gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#C47A50] uppercase">
              About
            </p>
          </div>
          <div className="md:col-span-8">
            <p className="max-w-2xl text-xl leading-relaxed font-normal text-[#202326] sm:text-2xl">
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
