import { useRef, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';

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
      if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        section.querySelectorAll('[data-wall-row]'),
        { x: -30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [categories.length] }
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#171715] text-[#E9E5DD]"
    >
      {/* Edge-hugged minimal header */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-10 pt-24 sm:px-8 md:px-10 lg:pt-32">
        <p className="font-mono text-[10.5px] tracking-[0.22em] text-[#C46B42] uppercase">
          {site.skills?.eyebrow || '04 / CAPABILITY INDEX'} — CLICK OR TAP TO EXPAND
        </p>
        <p className="max-w-sm font-sans text-xs leading-relaxed text-[#AAA69E] sm:text-right">
          {site.skills?.subtitle}
        </p>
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
