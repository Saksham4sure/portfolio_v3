import { useCallback, useEffect, useRef, useState } from 'react';
import arcReactorImg from '../assets/arc-reactor.svg';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import ScrollRevealWords from './ScrollRevealWords.jsx';

const PARAGRAPHS = [
  {
    id: '01',
    text: "I'm Saksham — an independent creative developer fascinated by the intersection of design, technology, and interaction.",
  },
  {
    id: '02',
    text: "I enjoy turning ambitious ideas into digital experiences that don't just look good, but feel intuitive, immersive, and memorable. From crafting expressive interfaces to engineering full-stack applications, I love exploring what's possible when creativity meets code.",
  },
  {
    id: '03',
    text: "I'm constantly experimenting with motion, emerging technologies, and new ways of building for the web. AI is part of my creative workflow, but curiosity, experimentation, and a questionable number of browser tabs do most of the heavy lifting.",
  },
];

export default function AboutSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const proseRef = useRef(null);
  const arcReactorRef = useRef(null);
  const spotlightRef = useRef(null);
  const glyphRefs = useRef([]);
  const wordMetricsRef = useRef([]);
  const pointerRafRef = useRef(0);
  const pointerPosRef = useRef({ x: -9999, y: -9999, inside: false });
  const activeWordsRef = useRef(new Set());

  const { scrollTo } = useLenis();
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
    const prevActive = activeWordsRef.current;
    const nextActive = new Set();

    if (!inside) {
      prevActive.forEach((idx) => {
        const el = glyphRefs.current[idx];
        if (!el) return;
        el.style.transform = '';
        el.style.color = '';
      });
      activeWordsRef.current = nextActive;
      return;
    }

    for (let i = 0; i < glyphRefs.current.length; i += 1) {
      const el = glyphRefs.current[i];
      const m = metrics[i];
      if (!el || !m) continue;

      const dx = m.cx - x;
      const dy = m.cy - y;
      const dist = Math.hypot(dx, dy);

      if (dist >= radius) {
        if (prevActive.has(i)) {
          el.style.transform = '';
          el.style.color = '';
        }
      } else {
        nextActive.add(i);
        const strength = 1 - dist / radius;
        const smooth = strength * strength * (3 - 2 * strength);
        const liftY = (-3.2 * smooth).toFixed(2);
        const pushX = ((dx / Math.max(12, dist)) * 2.2 * smooth).toFixed(2);
        el.style.transform = `translate3d(${pushX}px, ${liftY}px, 0px)`;
        const r = Math.round(242 + (220 - 242) * smooth * 0.85);
        const g = Math.round(239 + (108 - 239) * smooth * 0.85);
        const b = Math.round(233 + (87 - 233) * smooth * 0.85);
        el.style.color = `rgb(${r}, ${g}, ${b})`;
      }
    }
    activeWordsRef.current = nextActive;
  }, []);

  const schedulePointerUpdate = useCallback(() => {
    if (!pointerRafRef.current) {
      pointerRafRef.current = requestAnimationFrame(updateMagneticWords);
    }
  }, [updateMagneticWords]);

  useEffect(() => {
    const onResize = () => {
      wordMetricsRef.current = [];
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  useGSAP(
    () => {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const headerEls = headerRef.current?.querySelectorAll('[data-about-head]');
      const wordEls = proseRef.current?.querySelectorAll('[data-about-word]');
      const ctaEl = sectionRef.current?.querySelector('[data-about-cta]');

      if (prefersReducedMotion) {
        if (headerEls?.length) gsap.set(headerEls, { y: 0, opacity: 1 });
        if (wordEls?.length) gsap.set(wordEls, { opacity: 1 });
        if (ctaEl) gsap.set(ctaEl, { y: 0, opacity: 1 });
        return;
      }

      // Pre-set initial hidden states synchronously before paint so text never blips
      if (headerEls?.length) gsap.set(headerEls, { y: 24, opacity: 0 });
      if (wordEls?.length) gsap.set(wordEls, { opacity: 0.16 });
      if (ctaEl) gsap.set(ctaEl, { y: 18, opacity: 0 });

      // 1. Header editorial entrance (replays every time you scroll in/out)
      if (headerEls?.length) {
        gsap.to(headerEls, {
          y: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.08,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            end: 'bottom 16%',
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });
      }

      // 2. Original ScrollTrigger word-by-word illumination reveal
      if (wordEls?.length && proseRef.current) {
        gsap.to(wordEls, {
          opacity: 1,
          stagger: 0.035,
          ease: 'none',
          scrollTrigger: {
            trigger: proseRef.current,
            start: 'top 84%',
            end: 'bottom 74%',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        });
      }

      // 3. ScrollTrigger-driven rotation of the Arc Reactor
      if (arcReactorRef.current) {
        gsap.fromTo(
          arcReactorRef.current,
          { rotate: 0 },
          {
            rotate: 180,
            ease: 'none',
            transformOrigin: '50% 50%',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 4. CTA button crisp replayable reveal
      if (ctaEl) {
        gsap.to(ctaEl, {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: ctaEl,
            start: 'top 92%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });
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
              className="gsap-pre-hide font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase"
            >
              About Me
            </p>
            <h2
              data-about-head
              className="gsap-pre-hide font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl"
            >
              A LITTLE ABOUT ME
            </h2>
          </div>

          <ScrollRevealWords
            text="Design intuition, motion choreography, and curious engineering."
            className="max-w-lg text-xs leading-relaxed text-[#B8B3AD] sm:text-right sm:text-[13px]"
            start="top 88%"
            end="top 58%"
          />
        </div>

        {/* Content Grid */}
        <div className="mt-12 grid gap-10 border-t border-white/[0.08] pt-10 md:mt-14 md:grid-cols-12 md:gap-12 md:pt-12">
          {/* Left Sticky Backgroundless Iron Man Arc Reactor */}
          <div className="md:col-span-4">
            <div className="flex items-center justify-center md:sticky md:top-28 md:justify-start">
              <div
                ref={arcReactorRef}
                className="inline-block will-change-transform [transform:translateZ(0)]"
              >
                <img
                  src={arcReactorImg}
                  width={256}
                  height={256}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none h-52 w-52 select-none sm:h-60 sm:w-60 md:h-64 md:w-64"
                />
              </div>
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
                      const isSaksham = word === 'Saksham';

                      return (
                        <span key={`${pIdx}-${wIdx}`}>
                          <span
                            data-about-word
                            style={{ opacity: 0.16 }}
                            className="inline-block"
                          >
                            <span
                              ref={(el) => {
                                glyphRefs.current[idx] = el;
                              }}
                              className={`inline-block transition-colors duration-150 ease-out ${
                                isSaksham
                                  ? 'font-serif italic text-[1.08em] text-[#F2EFE9]'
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

            {/* Bottom CTA: SAY HELLO ↗ matching Navbar Get in Touch */}
            <div data-about-cta className="gsap-pre-hide mt-10 sm:mt-12">
              <DirectionalFlipButton
                label="SAY HELLO"
                showArrow
                onClick={() => scrollTo('#contact')}
                ariaLabel="Say Hello — Jump to contact section"
                className="h-[32px] gap-2.5 px-3.5"
                textClassName="text-[11.5px] font-normal"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
