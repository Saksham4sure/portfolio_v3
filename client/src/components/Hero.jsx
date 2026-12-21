import { useCallback, useEffect, useRef } from 'react';
import sakshamPortrait from '../assets/saksham.webp';
import { useLenis } from '../context/LenisContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import HalftonePortrait from './HalftonePortrait.jsx';
import Magnetic from './Magnetic.jsx';

/**
 * Interactive variable-font kinetic poster line.
 * Each letter stretches and shifts weight smoothly in response to cursor proximity.
 */
function KineticPosterWord({ text, className = '', accentIndex = -1, pointerRef }) {
  const lettersRef = useRef([]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    if (reduced || coarse) return undefined;

    let rafId = 0;
    const nodes = lettersRef.current;
    const currentW = nodes.map(() => 76);
    const currentWt = nodes.map(() => 880);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const active = pointerRef.current.active;

      for (let i = 0; i < nodes.length; i += 1) {
        const el = nodes[i];
        if (!el) continue;
        let tW = 76;
        let tWt = 880;
        let shiftY = 0;

        if (active) {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dist = Math.hypot(px - cx, py - cy);
          const influence = Math.exp(-(dist * dist) / 56000);
          tW = 68 + influence * 82;
          tWt = 520 + influence * 480;
          shiftY = -influence * 14;
        }

        currentW[i] += (tW - currentW[i]) * 0.14;
        currentWt[i] += (tWt - currentWt[i]) * 0.14;
        el.style.fontVariationSettings = `'wght' ${currentWt[i].toFixed(0)}, 'wdth' ${currentW[i].toFixed(1)}, 'opsz' 144`;
        if (active || Math.abs(shiftY) > 0.1) {
          el.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pointerRef, text]);

  return (
    <span className={`font-poster inline-flex whitespace-nowrap uppercase ${className}`}>
      {Array.from(text).map((ch, idx) =>
        ch === ' ' ? (
          <span key={idx} className="inline-block w-[0.18em]">
            {'\u00A0'}
          </span>
        ) : (
          <span
            key={idx}
            ref={(el) => {
              lettersRef.current[idx] = el;
            }}
            style={{
              fontVariationSettings: `'wght' 880, 'wdth' 76, 'opsz' 144`,
            }}
            className={`inline-block will-change-[transform,font-variation-settings] ${
              idx === accentIndex ? 'text-[#C46B42]' : ''
            }`}
          >
            {ch}
          </span>
        )
      )}
    </span>
  );
}

/**
 * Unconventional Full-Viewport Experimental Poster Hero.
 * Zero split-column layout: edge-to-edge oversized typography bleeds across the viewport
 * while Saksham's halftone monochrome portrait punctures directly THROUGH the center
 * between background and mix-blend-difference foreground letterforms.
 */
export default function Hero({ ready = true }) {
  const { site } = useSite();
  const { scrollTo } = useLenis();
  const sectionRef = useRef(null);
  const portraitRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const line3Ref = useRef(null);
  const ghostRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  const lines =
    site.hero?.headlineLines?.length >= 3
      ? site.hero.headlineLines
      : ['I BUILD', 'THINGS', 'THAT MOVE.'];

  const portraitSrc = site.hero?.portraitUrl || sakshamPortrait;
  const line3Raw = lines[2] || 'THAT MOVE.';
  const line3DotIdx = line3Raw.endsWith('.') ? line3Raw.length - 1 : -1;

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    pointerRef.current = { x: e.clientX, y: e.clientY, active: true };

    const pEl = portraitRef.current;
    if (!pEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
    const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
    gsap.to(pEl, {
      x: nx * -26,
      y: ny * -18,
      rotate: nx * -2.2,
      duration: 0.7,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    if (portraitRef.current) {
      gsap.to(portraitRef.current, { x: 0, y: 0, rotate: 0, duration: 0.85, ease: 'expo.out', overwrite: 'auto' });
    }
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const layers = section.querySelectorAll('[data-poster-layer]');
      const meta = section.querySelectorAll('[data-poster-meta]');
      const portraitWrap = section.querySelector('[data-poster-portrait]');

      if (reduced) {
        gsap.set([...layers, ...meta, portraitWrap].filter(Boolean), {
          opacity: 1,
          yPercent: 0,
          y: 0,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
        });
        return;
      }

      if (!ready) {
        gsap.set(layers, { yPercent: 110, opacity: 1 });
        gsap.set(meta, { opacity: 0, y: 14 });
        if (portraitWrap) gsap.set(portraitWrap, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 });
        return;
      }

      const tl = gsap.timeline({ defaults: { force3D: true, overwrite: 'auto' } });
      tl.to(layers, { yPercent: 0, duration: 1.0, stagger: 0.1, ease: 'expo.out' }, 0.04)
        .to(
          portraitWrap,
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.05, ease: 'expo.inOut' },
          0.18
        )
        .to(meta, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: 'power3.out' }, 0.42);

      // Scroll-driven opposing horizontal drift transforms the entire poster composition
      if (line1Ref.current) {
        gsap.to(line1Ref.current, {
          xPercent: -16,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.25 },
        });
      }
      if (line2Ref.current) {
        gsap.to(line2Ref.current, {
          xPercent: 18,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.25 },
        });
      }
      if (line3Ref.current) {
        gsap.to(line3Ref.current, {
          xPercent: -11,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.25 },
        });
      }
      if (ghostRef.current) {
        gsap.to(ghostRef.current, {
          scale: 1.18,
          yPercent: 22,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.3 },
        });
      }
    },
    { scope: sectionRef, dependencies: [ready] }
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#090909] text-[#E9E5DD]"
    >
      {/* Monumental ultra-subtle background index numeral */}
      <span
        ref={ghostRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-[0.06em] -top-[0.12em] select-none font-display text-[56vw] leading-none text-[#171715]/85 will-change-transform"
      >
        01
      </span>

      {/* Left vertical rotated archive spine (desktop) */}
      <div
        data-poster-meta
        aria-hidden="true"
        className="writing-vertical pointer-events-none absolute left-4 top-1/2 z-30 hidden -translate-y-1/2 rotate-180 items-center gap-6 font-mono text-[9.5px] tracking-[0.26em] text-[#77736D] uppercase md:flex"
      >
        <span className="text-[#C46B42]">{site.brandName || 'SAKSHAM®'}</span>
        <span>{site.coordinates || '27.7172° N / 85.3240° E'}</span>
      </div>

      {/* Right vertical rotated availability marker (desktop) */}
      <button
        type="button"
        data-poster-meta
        onClick={() => scrollTo('#contact', { offset: 0 })}
        className="writing-vertical absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 cursor-pointer items-center gap-3 font-mono text-[9.5px] tracking-[0.24em] text-[#E9E5DD]/80 uppercase transition-colors hover:text-[#C46B42] md:flex"
      >
        <span className="h-2 w-2 rounded-full bg-[#C46B42]" />
        <span>{site.availability?.label || 'Available for Select Work'}</span>
      </button>

      {/* Main layered poster stack — typography bleeds edge to edge, portrait punctures between layers */}
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-center px-3 pb-16 pt-20 sm:px-6 md:px-10">
        <h1 className="sr-only">
          {site.fullName} — {lines.join(' ')} {site.role}
        </h1>

        {/* LAYER 1: Back oversized poster line */}
        <div
          ref={line1Ref}
          aria-hidden="true"
          className="relative z-10 -ml-[0.04em] overflow-hidden will-change-transform"
        >
          <div data-poster-layer>
            <KineticPosterWord
              text={lines[0]}
              pointerRef={pointerRef}
              className="text-[clamp(3.8rem,18.2vw,16.5rem)] leading-[0.86] tracking-[-0.02em] text-[#E9E5DD]"
            />
          </div>
        </div>

        {/* LAYER 2: Portrait physically puncturing the typographic field (asymmetrical center-right overlap, NO card border!) */}
        <div
          ref={portraitRef}
          className="pointer-events-auto relative z-20 mx-auto my-2 w-[66vw] max-w-[390px] sm:-my-[4vw] sm:w-[44vw] md:absolute md:left-[50%] md:top-[48%] md:mx-0 md:my-0 md:w-[30vw] md:max-w-[440px] md:-translate-x-[12%] md:-translate-y-[48%] lg:w-[27vw]"
        >
          <div data-poster-portrait className="relative">
            <HalftonePortrait
              src={portraitSrc}
              alt={site.hero?.portraitAlt || `Portrait of ${site.fullName}`}
              cursorLabel="SAKSHAM"
              className="aspect-[3/4] w-full shadow-[0_40px_90px_rgba(0,0,0,0.85)]"
            />
          </div>
        </div>

        {/* LAYER 3: Middle oversized poster word — same font & kinetic variable-axis interaction as lines 1 & 3 */}
        <div
          ref={line2Ref}
          aria-hidden="true"
          className="relative z-30 self-end pr-[0.04em] mix-blend-difference will-change-transform md:my-[0.5vh] md:self-start md:pl-[10vw]"
        >
          <div className="overflow-hidden">
            <div data-poster-layer>
              <KineticPosterWord
                text={lines[1]}
                pointerRef={pointerRef}
                className="text-[clamp(3.8rem,18.2vw,16.5rem)] leading-[0.86] tracking-[-0.02em] text-[#E9E5DD]"
              />
            </div>
          </div>
        </div>

        {/* LAYER 4: Foreground bleeding brutalist headline with burnt-orange period */}
        <div
          ref={line3Ref}
          aria-hidden="true"
          className="relative z-30 overflow-hidden md:pl-[4vw] mix-blend-difference will-change-transform"
        >
          <div data-poster-layer>
            <KineticPosterWord
              text={line3Raw}
              accentIndex={line3DotIdx}
              pointerRef={pointerRef}
              className="text-[clamp(3.3rem,15.5vw,14.2rem)] leading-[0.9] tracking-[-0.02em] text-[#E9E5DD]"
            />
          </div>
        </div>
      </div>

      {/* Minimal unboxed poster margin footer */}
      <div
        data-poster-meta
        className="absolute inset-x-0 bottom-0 z-30 flex flex-wrap items-end justify-between gap-4 px-5 pb-5 sm:px-8 md:px-12 md:pb-7"
      >
        <p className="max-w-[34ch] font-sans text-xs leading-[1.55] text-[#E9E5DD]/78 sm:text-[13.5px]">
          {site.hero?.intro}
        </p>

        <div className="flex items-center gap-6 font-mono text-[10.5px] tracking-[0.2em] uppercase">
          <Magnetic strength={0.28} maxOffset={8}>
            <button
              type="button"
              onClick={() => scrollTo('#projects', { offset: 0 })}
              data-cursor-label="EXPLORE"
              className="cursor-pointer border-b border-[#C46B42] pb-1 text-[#C46B42] transition-colors hover:border-[#E9E5DD] hover:text-[#E9E5DD]"
            >
              ↓ Enter Archives
            </button>
          </Magnetic>
          <Magnetic strength={0.24} maxOffset={6}>
            <button
              type="button"
              onClick={() => scrollTo('#contact', { offset: 0 })}
              data-cursor-label="TALK"
              className="cursor-pointer border-b border-[rgba(233,229,221,0.35)] pb-1 text-[#E9E5DD] transition-colors hover:border-[#C46B42] hover:text-[#C46B42]"
            >
              Dialogue ↗
            </button>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
