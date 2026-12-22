import { useRef, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import TypeReveal from './TypeReveal.jsx';

/**
 * Full-Width Expanding Typographic Capability Wall.
 * Zero split-column tabs, zero percentage bars, zero cards:
 * monumental horizontal bands span 100vw and expand in-place when selected,
 * inverting into flat #C46B42 burnt orange with oversized flowing technology names.
 */
export default function SkillsSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const categories = site.skills?.categories || [];
  const [openIdx, setOpenIdx] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion()) return;
      const rows = section.querySelectorAll('[data-wall-row]');
      const numerals = section.querySelectorAll('[data-wall-ghost-num]');
      const isMobile = window.innerWidth < 768;

      rows.forEach((row, idx) => {
        const dir = idx % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          row,
          { x: dir * (isMobile ? 12 : 20), opacity: 0.45 },
          {
            x: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: row,
              start: 'top 96%',
              end: 'top 68%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      numerals.forEach((numEl) => {
        gsap.fromTo(
          numEl,
          { yPercent: -10 },
          {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: numEl.closest('[data-wall-row]') || section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    },
    { scope: sectionRef, dependencies: [categories.length] }
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || openIdx < 0 || prefersReducedMotion()) return;
      const openBand = section.querySelector(`[data-wall-index="${openIdx}"]`);
      const chips = openBand?.querySelectorAll('[data-tech-chip]');
      if (!chips?.length) return;
      gsap.fromTo(
        chips,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: { each: 0.022, amount: 0.2 },
          ease: 'power3.out',
          overwrite: 'auto',
          onComplete: () => gsap.set(chips, { clearProps: 'transform,opacity,willChange' }),
        }
      );
    },
    { scope: sectionRef, dependencies: [openIdx] }
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#171715] text-[#E9E5DD]"
    >
      {/* Edge-hugged minimal header */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-10 pt-24 sm:px-8 md:px-10 lg:pt-32">
        <TypeReveal
          as="p"
          variant="settle"
          contentKey={site.skills?.eyebrow || '04 / CAPABILITY INDEX'}
          options={{ mode: 'toggle', y: 8, start: 'top 92%' }}
          className="font-mono text-[10.5px] tracking-[0.22em] text-[#C46B42] uppercase"
        >
          {`${site.skills?.eyebrow || '04 / CAPABILITY INDEX'} — CLICK OR TAP TO EXPAND`}
        </TypeReveal>
        <TypeReveal
          as="p"
          variant="line"
          contentKey={site.skills?.subtitle || 'skills-subtitle'}
          options={{ mode: 'toggle', start: 'top 92%', duration: 0.62, yPercent: 90, fromOpacity: 0.15 }}
          className="max-w-sm font-sans text-xs leading-relaxed text-[#AAA69E] sm:text-right"
        >
          {site.skills?.subtitle}
        </TypeReveal>
      </div>

      {/* Stacked 100vw Expanding Bands */}
      <div className="border-t border-[rgba(233,229,221,0.16)]">
        {categories.map((cat, idx) => {
          const isOpen = openIdx === idx;
          const num = cat.index || String(idx + 1).padStart(2, '0');
          const items = cat.items || [];

          return (
            <div
              key={cat.id || cat.title}
              data-wall-row
              data-wall-index={idx}
              className={`relative border-b border-[rgba(233,229,221,0.16)] transition-colors duration-500 ${
                isOpen ? 'bg-[#C46B42] text-[#090909]' : 'bg-[#171715] text-[#E9E5DD] hover:bg-[#1E1E1B]'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                data-cursor-label={isOpen ? 'COLLAPSE' : 'EXPAND'}
                className="group relative flex w-full cursor-pointer items-baseline justify-between gap-4 px-5 py-7 text-left sm:px-8 sm:py-9 md:px-10"
              >
                <div className="flex min-w-0 items-baseline gap-4 sm:gap-8">
                  <span
                    className={`shrink-0 font-mono text-xs tracking-[0.18em] ${
                      isOpen ? 'text-[#090909]/70' : 'text-[#C46B42]'
                    }`}
                  >
                    /{num}
                  </span>
                  <h2
                    className={`font-display truncate text-[clamp(2.2rem,7.2vw,6.8rem)] leading-[0.9] tracking-[-0.015em] uppercase transition-transform duration-300 ${
                      isOpen ? 'translate-x-2' : 'group-hover:translate-x-3'
                    }`}
                  >
                    {cat.title}
                  </h2>
                </div>

                <span
                  className={`shrink-0 font-serif text-3xl italic transition-transform duration-300 sm:text-4xl ${
                    isOpen ? 'rotate-45 text-[#090909]' : 'text-[#AAA69E]'
                  }`}
                >
                  +
                </span>
              </button>

              {/* Expandable Technology Wall inside band */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="relative px-5 pb-10 pt-2 sm:px-8 sm:pb-12 md:px-10">
                    {/* Giant ghost numeral behind technologies */}
                    <span
                      data-wall-ghost-num
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-10 right-4 select-none font-display text-[32vw] leading-none text-[#090909]/[0.08] sm:text-[22vw]"
                    >
                      {num}
                    </span>

                    {cat.description && (
                      <p className="relative z-10 mb-7 max-w-2xl font-sans text-sm leading-[1.6] font-medium text-[#090909]/85 sm:text-[15.5px]">
                        {cat.description}
                      </p>
                    )}

                    {/* Oversized flowing typographic specimen wall */}
                    <div className="relative z-10 flex flex-wrap items-baseline gap-x-5 gap-y-2 sm:gap-x-8 sm:gap-y-3">
                      {items.map((tech, tIdx) => (
                        <span
                          key={tech}
                          data-tech-chip
                          className="group/tech inline-flex items-baseline gap-2 font-condensed text-[clamp(1.65rem,4vw,3.4rem)] leading-[0.98] font-bold tracking-[0.005em] uppercase transition-transform duration-200 hover:-translate-y-1"
                        >
                          <span className={tIdx % 3 === 1 ? 'font-serif font-normal italic text-[#E9E5DD]' : 'text-[#090909]'}>
                            {tech}
                          </span>
                          {tIdx < items.length - 1 && (
                            <span aria-hidden="true" className="text-[#090909]/35">
                              —
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
