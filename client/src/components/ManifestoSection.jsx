import { useRef } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { useGSAP } from '../lib/gsap.js';
import { animateClipReveal, animateContinuous } from '../lib/textMotion.js';
import MarqueeSection from './MarqueeSection.jsx';
import TypeReveal from './TypeReveal.jsx';

/**
 * Full-bleed Burnt-Orange Color-Field Manifesto Slab followed directly by
 * the velocity-distorted marquee leading into Selected Projects.
 * Compositor-only continuous opposing horizontal glide locked 1:1 to Lenis scroll.
 */
export default function ManifestoSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const trackRefs = useRef([]);

  const rawStatement =
    site.manifesto?.statement ||
    'The web is not a brochure. It is a living canvas where engineering precision meets visual tension, kinetic rhythm, and unapologetic curiosity.';

  const posterRows = [
    {
      text: 'THE WEB IS NOT',
      style: 'display-black',
      align: 'left',
      xFrom: -4.5,
      xTo: 4.5,
      scaleXFrom: 0.975,
      scaleXTo: 1.015,
      origin: '0% 50%',
    },
    {
      text: 'a brochure.',
      style: 'serif-chalk',
      align: 'right',
      xFrom: 5.5,
      xTo: -5.5,
      revealClip: true,
      origin: '100% 50%',
    },
    {
      text: 'IT IS A LIVING',
      style: 'display-outline',
      align: 'center',
      xFrom: -6,
      xTo: 6,
      scaleXFrom: 0.97,
      scaleXTo: 1.02,
      origin: '50% 50%',
    },
    {
      text: 'canvas of motion.',
      style: 'serif-black',
      align: 'left',
      xFrom: 4.5,
      xTo: -4.5,
      origin: '0% 50%',
    },
  ];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return undefined;

      const cleanups = [];
      trackRefs.current.forEach((el, idx) => {
        if (!el) return;
        const row = posterRows[idx];
        const from = { xPercent: row.xFrom, transformOrigin: row.origin };
        const to = { xPercent: row.xTo };
        if (row.scaleXFrom) {
          from.scaleX = row.scaleXFrom;
          to.scaleX = row.scaleXTo;
        }
        cleanups.push(
          animateContinuous(el, {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            from,
            to,
          })
        );
        if (row.revealClip) {
          cleanups.push(
            animateClipReveal(el, {
              trigger: el,
              start: 'top 95%',
              end: 'top 52%',
              scrub: true,
              direction: 'right',
              fromOpacity: 1,
            })
          );
        }
      });

      return () => cleanups.forEach((fn) => fn());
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
          <TypeReveal
            as="span"
            variant="clip"
            contentKey={site.manifesto?.eyebrow || '02 / MANIFESTO'}
            options={{ mode: 'toggle', direction: 'left', start: 'top 90%', end: 'bottom 4%', duration: 0.72 }}
          >
            {site.manifesto?.eyebrow || '02 / MANIFESTO'}
          </TypeReveal>
          <TypeReveal
            as="span"
            variant="clip"
            options={{ mode: 'toggle', direction: 'right', start: 'top 90%', end: 'bottom 4%', duration: 0.72 }}
          >
            NOT A TEMPLATE.
          </TypeReveal>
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
                className={`whitespace-nowrap ${alignClass} ${styleClass}`}
              >
                {row.text}
              </div>
            );
          })}
        </div>

        <TypeReveal
          as="p"
          variant="line"
          contentKey={rawStatement}
          options={{
            mode: 'scrub',
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.35,
            yPercent: 105,
            fromOpacity: 0.08,
          }}
          className="ml-auto mt-14 max-w-md border-l-2 border-[#090909] pl-5 font-sans text-sm leading-[1.6] font-medium text-[#090909] sm:text-[15px]"
        >
          {rawStatement}
        </TypeReveal>
      </div>

      {/* Velocity-distorted marquee leading directly into Selected Projects */}
      <MarqueeSection text={site.manifesto?.marqueeText || "IF IT WORKS, IT'S ARCHITECTURE"} />
    </section>
  );
}
