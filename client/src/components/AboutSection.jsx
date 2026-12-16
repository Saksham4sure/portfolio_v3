import { useCallback, useEffect, useRef, useState } from 'react';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';

const PARAGRAPHS = [
  {
    id: '01',
    tag: 'INTERSECTION',
    text: "I'm Saksham — an independent creative developer fascinated by the intersection of design, technology, and interaction.",
    accents: new Set(['Saksham', 'design,', 'technology,', 'interaction.']),
  },
  {
    id: '02',
    tag: 'CRAFT & CODE',
    text: "I enjoy turning ambitious ideas into digital experiences that don't just look good, but feel intuitive, immersive, and memorable. From crafting expressive interfaces to engineering full-stack applications, I love exploring what's possible when creativity meets code.",
    accents: new Set(['intuitive,', 'immersive,', 'memorable.', 'creativity', 'code.']),
  },
  {
    id: '03',
    tag: 'PLAYGROUND',
    text: "I'm constantly experimenting with motion, emerging technologies, and new ways of building for the web. AI is part of my creative workflow, but curiosity, experimentation, and a questionable number of browser tabs do most of the heavy lifting.",
    accents: new Set(['motion,', 'curiosity,', 'experimentation,', 'browser', 'tabs']),
  },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function AboutSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const proseRef = useRef(null);
  const progressBarRef = useRef(null);
  const progressTextRef = useRef(null);
  const spotlightRef = useRef(null);
  const glyphRefs = useRef([]);
  const wordMetricsRef = useRef([]);
  const pointerRafRef = useRef(0);
  const pointerPosRef = useRef({ x: -9999, y: -9999, inside: false });

  const { scrollTo } = useLenis();
  const [activeStanza, setActiveStanza] = useState(0);
  const [hoveredPara, setHoveredPara] = useState(null);

  const measureWordMetrics = useCallback(() => {
    const prose = proseRef.current;
    if (!prose) return;
    const proseRect = prose.getBoundingClientRect();
    wordMetricsRef.current = glyphRefs.current.map((el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        cx: r.left - proseRect.left + r.width / 2,
        cy: r.top - proseRect.top + r.height / 2,
      };
    });
  }, []);

  const updateMagneticWords = useCallback(() => {
    pointerRafRef.current = 0;
    const { x, y, inside } = pointerPosRef.current;
    const radius = 125;

    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = inside ? '1' : '0';
      if (inside) {
        spotlightRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
    }

    const metrics = wordMetricsRef.current;
    for (let i = 0; i < glyphRefs.current.length; i += 1) {
      const el = glyphRefs.current[i];
      const m = metrics[i];
      if (!el) continue;

      if (!inside || !m) {
        el.style.transform = 'translate3d(0px, 0px, 0px)';
        el.style.color = '';
        continue;
      }

      const dx = m.cx - x;
      const dy = m.cy - y;
      const dist = Math.hypot(dx, dy);

      if (dist >= radius) {
        el.style.transform = 'translate3d(0px, 0px, 0px)';
        el.style.color = '';
      } else {
        const strength = 1 - dist / radius;
        const smooth = strength * strength * (3 - 2 * strength);
        const liftY = (-3.2 * smooth).toFixed(2);
        const pushX = ((dx / Math.max(12, dist)) * 2.2 * smooth).toFixed(2);
        el.style.transform = `translate3d(${pushX}px, ${liftY}px, 0px)`;
        // Warm ink shift toward terracotta on close proximity
        const r = Math.round(242 + (220 - 242) * smooth * 0.85);
        const g = Math.round(239 + (108 - 239) * smooth * 0.85);
        const b = Math.round(233 + (87 - 233) * smooth * 0.85);
        el.style.color = `rgb(${r}, ${g}, ${b})`;
      }
    }
  }, []);

  const schedulePointerUpdate = useCallback(() => {
    if (!pointerRafRef.current) {
      pointerRafRef.current = requestAnimationFrame(updateMagneticWords);
    }
  }, [updateMagneticWords]);

  useEffect(() => {
    const onResize = () => measureWordMetrics();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, [measureWordMetrics]);

  useGSAP(
    () => {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const headerEls = headerRef.current?.querySelectorAll('[data-about-head]');
      const wordEls = proseRef.current?.querySelectorAll('[data-about-word]');
      const ctaEl = sectionRef.current?.querySelector('[data-about-cta]');
      const paraEls = proseRef.current?.querySelectorAll('[data-about-para]');

      if (prefersReducedMotion) {
        if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 1 });
        if (progressTextRef.current) progressTextRef.current.textContent = '100%';
        return;
      }

      // 1. Header editorial entrance
      if (headerEls?.length) {
        gsap.fromTo(
          headerEls,
          { y: 24, opacity: 0, filter: 'blur(6px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      // 2. ScrollTrigger-driven word-by-word Awwwards scrub illumination
      if (wordEls?.length && proseRef.current) {
        gsap.fromTo(
          wordEls,
          {
            opacity: 0.16,
            y: 6,
            filter: 'blur(1.6px)',
          },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            stagger: 0.035,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: proseRef.current,
              start: 'top 80%',
              end: 'bottom 60%',
              scrub: 0.65,
              onUpdate: (self) => {
                const pct = clamp(Math.round(self.progress * 100), 0, 100);
                if (progressTextRef.current) {
                  progressTextRef.current.textContent = `${String(pct).padStart(3, '0')}%`;
                }
                if (progressBarRef.current) {
                  gsap.set(progressBarRef.current, { scaleX: self.progress });
                }
                wordMetricsRef.current = [];
              },
            },
          }
        );
      }

      // 3. Track active stanza index on scroll when not hovering a specific paragraph
      if (paraEls?.length) {
        paraEls.forEach((pEl, idx) => {
          ScrollTrigger.create({
            trigger: pEl,
            start: 'top 62%',
            end: 'bottom 42%',
            onEnter: () => setActiveStanza(idx),
            onEnterBack: () => setActiveStanza(idx),
          });
        });
      }

      // 4. CTA button crisp reveal
      if (ctaEl) {
        gsap.fromTo(
          ctaEl,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: ctaEl,
              start: 'top 90%',
              once: true,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  const handleProseEnter = () => {
    measureWordMetrics();
  };

  const handleProseMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const prose = proseRef.current;
    if (!prose) return;
    if (!wordMetricsRef.current.length) measureWordMetrics();
    const rect = prose.getBoundingClientRect();
    pointerPosRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      inside: true,
    };
    schedulePointerUpdate();
  };

  const handleProseLeave = () => {
    pointerPosRef.current = { x: -9999, y: -9999, inside: false };
    setHoveredPara(null);
    schedulePointerUpdate();
  };

  const displayStanzaIdx = hoveredPara !== null ? hoveredPara : activeStanza;
  const activeMeta = PARAGRAPHS[displayStanzaIdx] || PARAGRAPHS[0];

  let wordCursor = 0;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-x-clip border-t border-[#3E3A38] bg-[#141517] px-6 py-24 sm:px-10 md:px-12 md:py-28"
    >
      {/* Subtle atmospheric gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_18%_28%,rgba(220,108,87,0.08),transparent_46%),radial-gradient(circle_at_82%_76%,rgba(242,239,233,0.035),transparent_50%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Header Row matching Skills section */}
        <div
          ref={headerRef}
          className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-end"
        >
          <div>
            <p
              data-about-head
              className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase"
            >
              About Me
            </p>
            <h2
              data-about-head
              className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl"
            >
              A LITTLE ABOUT ME
            </h2>
          </div>

          <p
            data-about-head
            className="max-w-lg text-xs leading-relaxed text-[#B8B3AD] sm:text-right sm:text-[13px]"
          >
            Design intuition, motion choreography, and curious engineering.
          </p>
        </div>

        {/* Content Grid */}
        <div className="mt-12 grid gap-10 border-t border-white/[0.08] pt-10 md:mt-14 md:grid-cols-12 md:gap-12 md:pt-12">
          {/* Left Sticky Editorial Telemetry Column */}
          <div className="md:col-span-4">
            <div className="md:sticky md:top-28">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] tracking-[0.16em] text-[#A6A19B] uppercase">
                <span className="flex items-center gap-2 text-[#F2EFE9]">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#DC6C57]" />
                  {activeMeta.id} / 03
                </span>
                <span>{activeMeta.tag}</span>
              </div>

              {/* Scroll-driven horizontal read meter */}
              <div className="mt-4">
                <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.14em] text-[#8E8983] uppercase">
                  <span>NARRATIVE SYNC</span>
                  <span ref={progressTextRef} className="tabular-nums text-[#F2EFE9]">
                    000%
                  </span>
                </div>
                <div className="mt-2 h-px w-full overflow-hidden bg-white/[0.10]">
                  <div
                    ref={progressBarRef}
                    style={{ transform: 'scaleX(0)' }}
                    className="h-full w-full origin-left bg-[#DC6C57] will-change-transform"
                  />
                </div>
              </div>

              <p className="mt-5 hidden max-w-[240px] font-mono text-[9.5px] leading-relaxed tracking-[0.1em] text-[#8E8983] uppercase md:block">
                Move across lines to interact &middot; Scroll to illuminate
              </p>
            </div>
          </div>

          {/* Right Interactive Narrative Column */}
          <div className="md:col-span-8">
            <div
              ref={proseRef}
              onPointerEnter={handleProseEnter}
              onPointerMove={handleProseMove}
              onPointerLeave={handleProseLeave}
              className="relative max-w-3xl space-y-7 sm:space-y-8"
            >
              {/* Soft pointer-tracking spotlight behind text */}
              <div
                ref={spotlightRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute left-0 top-0 z-0 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(220,108,87,0.12)_0%,rgba(242,239,233,0.035)_42%,transparent_72%)] transition-opacity duration-300 will-change-transform"
              />

              {PARAGRAPHS.map((para, pIdx) => {
                const words = para.text.split(' ');
                const isDimmed = hoveredPara !== null && hoveredPara !== pIdx;

                return (
                  <p
                    key={para.id}
                    data-about-para
                    onPointerEnter={() => setHoveredPara(pIdx)}
                    className={`relative z-10 text-xl leading-[1.55] font-normal tracking-[-0.01em] text-[#F2EFE9] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-2xl sm:leading-[1.5] ${
                      isDimmed ? 'opacity-40' : 'opacity-100'
                    }`}
                  >
                    {words.map((word, wIdx) => {
                      const idx = wordCursor;
                      wordCursor += 1;
                      const isAccent = para.accents.has(word);

                      return (
                        <span key={`${pIdx}-${wIdx}`}>
                          <span
                            data-about-word
                            className="inline-block will-change-[opacity,transform,filter]"
                          >
                            <span
                              ref={(el) => {
                                glyphRefs.current[idx] = el;
                              }}
                              className={`inline-block transition-[transform,color] duration-200 ease-out will-change-transform ${
                                isAccent
                                  ? 'font-serif italic text-[1.08em] text-[#F2EFE9] decoration-[#DC6C57]/45 underline decoration-1 underline-offset-[5px]'
                                  : ''
                              }`}
                            >
                              {word}
                            </span>
                          </span>
                          {wIdx < words.length - 1 ? ' ' : ''}
                        </span>
                      );
                    })}
                  </p>
                );
              })}
            </div>

            {/* Bottom CTA: SAY HELLO ↗ */}
            <div data-about-cta className="mt-10 sm:mt-12">
              <DirectionalFlipButton
                label="SAY HELLO"
                showArrow
                onClick={() => scrollTo('#contact')}
                ariaLabel="Say Hello — Jump to contact section"
                className="h-[40px] px-5"
                textClassName="font-mono text-[11px] font-normal tracking-[0.14em] uppercase"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
