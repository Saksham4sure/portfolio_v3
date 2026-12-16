import { useCallback, useEffect, useRef, useState } from 'react';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';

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

// Mark I Arc Reactor geometry constants
const REACTOR_COILS = Array.from({ length: 10 }, (_, i) => i * 36);
const REACTOR_VENTS = Array.from({ length: 30 }, (_, i) => i * 12);
const REACTOR_SPOKES = [60, 180, 300];
const COIL_WINDINGS = [-7.5, -5, -2.5, 0, 2.5, 5, 7.5];

function ArcReactor() {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
      className="h-52 w-52 select-none drop-shadow-[0_14px_38px_rgba(14,165,233,0.18)] sm:h-60 sm:w-60 md:h-64 md:w-64"
    >
      <defs>
        {/* Brushed steel bezel */}
        <linearGradient id="arc-steel" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#D4D8DF" />
          <stop offset="28%" stopColor="#8E949E" />
          <stop offset="52%" stopColor="#E3E7ED" />
          <stop offset="78%" stopColor="#7A808A" />
          <stop offset="100%" stopColor="#B8BEC7" />
        </linearGradient>

        {/* Copper coil metallic sheen */}
        <linearGradient id="arc-copper" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E39B6D" />
          <stop offset="50%" stopColor="#B86438" />
          <stop offset="100%" stopColor="#7C3B1C" />
        </linearGradient>

        {/* Electric cyan-blue plasma glow */}
        <radialGradient id="arc-plasma-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="28%" stopColor="#E0F2FE" stopOpacity="0.95" />
          <stop offset="58%" stopColor="#38BDF8" stopOpacity="0.6" />
          <stop offset="82%" stopColor="#0284C7" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* Bright inner ring cyan */}
        <radialGradient id="arc-core-disc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#ECFEFF" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </radialGradient>

        {/* Fine center mesh pattern */}
        <pattern id="arc-mesh" width="3.2" height="3.2" patternUnits="userSpaceOnUse">
          <path
            d="M 3.2 0 L 0 0 0 3.2"
            fill="none"
            stroke="#94A3B8"
            strokeOpacity="0.32"
            strokeWidth="0.45"
          />
        </pattern>

        {/* Circular text paths for outer steel bezel */}
        <path id="arc-text-top" d="M 22,120 A 98,98 0 1,1 218,120" />
        <path id="arc-text-bottom" d="M 20,124 A 100,100 0 0,0 220,124" />
      </defs>

      {/* Ambient plasma aura (strictly transparent beyond circle) */}
      <circle cx="120" cy="120" r="88" fill="url(#arc-plasma-glow)" />

      {/* Outer brushed metallic housing ring */}
      <circle
        cx="120"
        cy="120"
        r="100"
        stroke="url(#arc-steel)"
        strokeWidth="22"
      />
      <circle
        cx="120"
        cy="120"
        r="111"
        stroke="#E2E8F0"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      <circle
        cx="120"
        cy="120"
        r="89"
        stroke="#0F172A"
        strokeOpacity="0.7"
        strokeWidth="1.4"
      />

      {/* Engraved Mark I bezel inscription */}
      <text
        fill="#1E232A"
        fillOpacity="0.88"
        fontSize="8.6"
        fontWeight="600"
        letterSpacing="0.14em"
        className="font-sans"
      >
        <textPath href="#arc-text-top" startOffset="50%" textAnchor="middle">
          PROOF THAT TONY STARK
        </textPath>
      </text>
      <text
        fill="#1E232A"
        fillOpacity="0.88"
        fontSize="8.6"
        fontWeight="600"
        letterSpacing="0.18em"
        className="font-sans"
      >
        <textPath href="#arc-text-bottom" startOffset="50%" textAnchor="middle">
          HAS A HEART
        </textPath>
      </text>

      {/* Glowing blue plasma torus beneath the coils & perforated ring */}
      <circle
        cx="120"
        cy="120"
        r="77"
        stroke="#0EA5E9"
        strokeOpacity="0.85"
        strokeWidth="16"
      />
      <circle
        cx="120"
        cy="120"
        r="77"
        stroke="#7DD3FC"
        strokeOpacity="0.65"
        strokeWidth="7"
      />

      {/* Outer assembly: 10 copper coils, gunmetal brackets & 30-slot cooling ring */}
      <g>
        {/* Perforated dark gunmetal cooling ring with 30 glowing vents */}
        <circle
          cx="120"
          cy="120"
          r="57"
          stroke="#22262E"
          strokeWidth="13"
        />
        <circle
          cx="120"
          cy="120"
          r="63.5"
          stroke="#475569"
          strokeOpacity="0.5"
          strokeWidth="0.8"
        />
        {REACTOR_VENTS.map((deg) => (
          <rect
            key={deg}
            x="118.2"
            y="59.5"
            width="3.6"
            height="7.5"
            rx="1.8"
            fill="#BAE6FD"
            stroke="#0284C7"
            strokeWidth="0.7"
            transform={`rotate(${deg} 120 120)`}
          />
        ))}

        {/* 10 copper wire-wound coil blocks + gunmetal retaining clips */}
        {REACTOR_COILS.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            {/* Copper coil core */}
            <rect
              x="111.5"
              y="33"
              width="17"
              height="18"
              rx="1.6"
              fill="url(#arc-copper)"
              stroke="#4A2210"
              strokeWidth="0.9"
            />
            {/* Individual copper wire windings */}
            {COIL_WINDINGS.map((offset) => (
              <line
                key={offset}
                x1={120 + offset}
                y1="33.8"
                x2={120 + offset}
                y2="50.2"
                stroke="#F5C19B"
                strokeOpacity="0.6"
                strokeWidth="0.85"
              />
            ))}
            {/* Top/bottom coil steel clamps */}
            <rect x="110.5" y="31.5" width="19" height="2.4" rx="0.8" fill="#2A2F38" />
            <rect x="110.5" y="49.8" width="19" height="2.4" rx="0.8" fill="#2A2F38" />

            {/* Inter-coil dark steel divider & bolts at +18deg */}
            <g transform="rotate(18 120 120)">
              <rect
                x="117.5"
                y="32"
                width="5"
                height="21"
                rx="1.2"
                fill="#20242B"
                stroke="#475569"
                strokeOpacity="0.55"
                strokeWidth="0.7"
              />
              <circle cx="120" cy="34.5" r="1.4" fill="#64748B" />
              <circle cx="120" cy="50.5" r="1.4" fill="#64748B" />
            </g>
          </g>
        ))}
      </g>

      {/* Inner concentric bright cyan-white plasma rings */}
      <circle
        cx="120"
        cy="120"
        r="44.5"
        stroke="#E0F2FE"
        strokeOpacity="0.95"
        strokeWidth="3.2"
      />
      <circle
        cx="120"
        cy="120"
        r="38"
        stroke="#7DD3FC"
        strokeOpacity="0.95"
        strokeWidth="3.4"
      />
      <circle
        cx="120"
        cy="120"
        r="31.5"
        stroke="#E0F2FE"
        strokeOpacity="0.95"
        strokeWidth="3"
      />

      {/* Inner 3-pronged Mark I Y-frame */}
      <g>
        <circle
          cx="120"
          cy="120"
          r="25"
          stroke="#262B34"
          strokeWidth="4"
        />
        {REACTOR_SPOKES.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            {/* Spoke arm bridging center hub to slotted cooling ring */}
            <rect
              x="115"
              y="62"
              width="10"
              height="34"
              rx="1.5"
              fill="#232730"
              stroke="#64748B"
              strokeOpacity="0.55"
              strokeWidth="0.8"
            />
            <rect x="116.5" y="65" width="7" height="12" rx="1" fill="#181B22" />
            {/* Micro hex rivets */}
            <circle cx="117.5" cy="68" r="1.1" fill="#94A3B8" />
            <circle cx="122.5" cy="68" r="1.1" fill="#94A3B8" />
            <circle cx="117.5" cy="73.5" r="1.1" fill="#94A3B8" />
            <circle cx="122.5" cy="73.5" r="1.1" fill="#94A3B8" />
            <circle cx="120" cy="90" r="1.6" fill="#64748B" />
          </g>
        ))}
      </g>

      {/* Central white-hot honeycomb mesh core */}
      <circle
        cx="120"
        cy="120"
        r="22"
        fill="url(#arc-core-disc)"
        stroke="#334155"
        strokeWidth="2.4"
      />
      <circle cx="120" cy="120" r="20.5" fill="url(#arc-mesh)" />
      <circle
        cx="120"
        cy="120"
        r="20.5"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="1.2"
      />
    </svg>
  );
}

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

      if (prefersReducedMotion) return;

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
              start: 'top 82%',
              end: 'bottom 78%',
              scrub: 0.55,
              onUpdate: () => {
                wordMetricsRef.current = [];
              },
            },
          }
        );
      }

      // 3. ScrollTrigger-driven rotation of the whole Arc Reactor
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
              scrub: 0.55,
            },
          }
        );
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
          {/* Left Sticky Backgroundless Iron Man Arc Reactor */}
          <div className="md:col-span-4">
            <div className="flex items-center justify-center md:sticky md:top-28 md:justify-start">
              <div ref={arcReactorRef} className="inline-block will-change-transform">
                <ArcReactor />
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
                            className="inline-block will-change-[opacity,transform,filter]"
                          >
                            <span
                              ref={(el) => {
                                glyphRefs.current[idx] = el;
                              }}
                              className={`inline-block transition-[transform,color] duration-200 ease-out will-change-transform ${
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
            <div data-about-cta className="mt-10 sm:mt-12">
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
