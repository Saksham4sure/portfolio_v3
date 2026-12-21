import { useRef } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import MarqueeSection from './MarqueeSection.jsx';

/**
 * Full-bleed Burnt-Orange Color-Field Manifesto Slab followed directly by
 * the velocity-distorted marquee leading straight into Selected Projects.
 */
export default function ManifestoSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const trackRefs = useRef([]);

  const rawStatement =
    site.manifesto?.statement ||
    'The web is not a brochure. It is a living canvas where engineering precision meets visual tension, kinetic rhythm, and unapologetic curiosity.';

  const posterRows = [
    { text: 'THE WEB IS NOT', style: 'display-black', align: 'left', drift: -8 },
    { text: 'a brochure.', style: 'serif-chalk', align: 'right', drift: 10 },
    { text: 'IT IS A LIVING', style: 'display-outline', align: 'center', drift: -10 },
    { text: 'canvas of motion.', style: 'serif-black', align: 'left', drift: 8 },
  ];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      trackRefs.current.forEach((el, idx) => {
        if (!el) return;
        const drift = posterRows[idx]?.drift || 0;
        gsap.fromTo(
          el,
          { xPercent: -drift * 0.5 },
          {
            xPercent: drift,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.35,
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#090909] text-[#E9E5DD]"
    >
      {/* Full-bleed flat Burnt-Orange Poster Slab */}
      <div className="relative overflow-hidden bg-[#C46B42] px-4 py-20 text-[#090909] sm:px-8 sm:py-28 lg:py-36">
        <div className="mb-10 flex items-center justify-between font-mono text-[10.5px] font-semibold tracking-[0.2em] uppercase">
          <span>{site.manifesto?.eyebrow || '02 / MANIFESTO'}</span>
          <span>NOT A TEMPLATE.</span>
        </div>

        <h2 className="sr-only">{rawStatement}</h2>

        <div aria-hidden="true" className="select-none space-y-1 sm:space-y-2">
          {posterRows.map((row, idx) => {
            const alignClass =
              row.align === 'right'
                ? 'text-right'
                : row.align === 'center'
                  ? 'text-center'
                  : 'text-left';

            const styleClass =
              row.style === 'display-black'
                ? 'font-display text-[clamp(3.1rem,11.6vw,10.5rem)] leading-[0.88] tracking-[-0.015em] text-[#090909] uppercase'
                : row.style === 'serif-chalk'
                  ? 'font-serif text-[clamp(3.4rem,12.2vw,11rem)] leading-[0.88] italic tracking-[-0.025em] text-[#E9E5DD]'
                  : row.style === 'display-outline'
                    ? 'marquee-outline-dark font-display text-[clamp(3rem,11vw,9.8rem)] leading-[0.88] tracking-[-0.01em] uppercase'
                    : 'font-serif text-[clamp(3.2rem,11.2vw,10.2rem)] leading-[0.9] italic tracking-[-0.02em] text-[#090909]';

            return (
              <div
                key={row.text}
                ref={(el) => {
                  trackRefs.current[idx] = el;
                }}
                className={`whitespace-nowrap will-change-transform ${alignClass} ${styleClass}`}
              >
                {row.text}
              </div>
            );
          })}
        </div>

        <p className="ml-auto mt-14 max-w-md border-l-2 border-[#090909] pl-5 font-sans text-sm leading-[1.6] font-medium text-[#090909] sm:text-[15px]">
          {rawStatement}
        </p>
      </div>

      {/* Velocity-distorted marquee leading directly into Selected Projects */}
      <MarqueeSection text={site.manifesto?.marqueeText || "IF IT WORKS, IT'S ARCHITECTURE"} />
    </section>
  );
}
