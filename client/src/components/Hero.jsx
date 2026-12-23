import { useCallback, useEffect, useRef } from 'react';
import sakshamPortrait from '../assets/saksham.webp';
import { useLenis } from '../context/LenisContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { ARCHIVE_EASES, gsap, useGSAP } from '../lib/gsap.js';
import { isPointerDirectlyOver, subscribeScrollSync } from '../lib/pointerState.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import HalftonePortrait from './HalftonePortrait.jsx';
import Magnetic from './Magnetic.jsx';

/**
 * Interactive variable-font kinetic poster line.
 * Caches letter geometry (no per-frame getBoundingClientRect) and runs its
 * rAF loop only while the pointer is active inside the hero or easing to rest.
 */
function KineticPosterWord({ text, className = '', accentIndex = -1, pointerRef, subscribeMove }) {
  const lettersRef = useRef([]);
  const wrapRef = useRef(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const coarse =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    if (reduced || coarse) return undefined;

    const nodes = lettersRef.current;
    const currentW = nodes.map(() => 76);
    const currentWt = nodes.map(() => 880);
    const currentY = nodes.map(() => 0);
    let centers = [];
    let rafId = 0;
    let visible = true;
    let rectDirty = true;

    const measureCenters = () => {
      centers = nodes.map((el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5 };
      });
      rectDirty = false;
    };

    const tick = () => {
      rafId = 0;
      if (!visible) return;
      if (rectDirty) measureCenters();

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const active = pointerRef.current.active;
      let moving = false;

      for (let i = 0; i < nodes.length; i += 1) {
        const el = nodes[i];
        const c = centers[i];
        if (!el || !c) continue;

        let tW = 76;
        let tWt = 880;
        let tY = 0;

        if (active) {
          const dist = Math.hypot(px - c.cx, py - c.cy);
          const influence = Math.exp(-(dist * dist) / 56000);
          tW = 68 + influence * 78;
          tWt = 520 + influence * 460;
          tY = -influence * 12;
        }

        const dw = tW - currentW[i];
        const dwt = tWt - currentWt[i];
        const dy = tY - currentY[i];

        if (Math.abs(dw) > 0.08 || Math.abs(dwt) > 0.8 || Math.abs(dy) > 0.08) {
          currentW[i] += dw * 0.14;
          currentWt[i] += dwt * 0.14;
          currentY[i] += dy * 0.14;
          moving = true;
        } else {
          currentW[i] = tW;
          currentWt[i] = tWt;
          currentY[i] = tY;
        }

        el.style.fontVariationSettings = `'wght' ${currentWt[i].toFixed(0)}, 'wdth' ${currentW[i].toFixed(1)}, 'opsz' 144`;
        el.style.transform =
          Math.abs(currentY[i]) > 0.05 ? `translate3d(0, ${currentY[i].toFixed(1)}px, 0)` : '';
      }

      if (moving || active) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!rafId && visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const markDirty = () => {
      rectDirty = true;
    };

    const unsubscribe = subscribeMove(wake);
    window.addEventListener('resize', markDirty, { passive: true });
    window.addEventListener('scroll', markDirty, { passive: true });

    const io =
      typeof IntersectionObserver !== 'undefined' && wrapRef.current
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((e) => e.isIntersecting);
              if (visible && pointerRef.current.active) {
                rectDirty = true;
                wake();
              } else if (!visible && rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.01 }
          )
        : null;
    if (io && wrapRef.current) io.observe(wrapRef.current);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      unsubscribe();
      io?.disconnect();
      window.removeEventListener('resize', markDirty);
      window.removeEventListener('scroll', markDirty);
    };
  }, [pointerRef, subscribeMove, text]);

  return (
    <span ref={wrapRef} className={`font-poster inline-flex whitespace-nowrap uppercase ${className}`}>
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
            className={`inline-block ${idx === accentIndex ? 'text-[#C46B42]' : ''}`}
          >
            {ch}
          </span>
        )
      )}
    </span>
  );
}

/**
 * Full-Viewport Experimental Poster Hero.
 * Architectural depth between back line 1, the puncturing monochrome portrait,
 * and foreground mix-blend-difference lines 2 & 3 — driven 1:1 with Lenis scroll.
 */
export default function Hero({ ready = true }) {
  const { site } = useSite();
  const { scrollTo } = useLenis();
  const sectionRef = useRef(null);
  const portraitRef = useRef(null);
  const portraitParallaxRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const line3Ref = useRef(null);
  const ghostRef = useRef(null);
  const footerMetaRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const listenersRef = useRef(new Set());

  const subscribeMove = useCallback((fn) => {
    listenersRef.current.add(fn);
    return () => listenersRef.current.delete(fn);
  }, []);

  const notifyMove = useCallback(() => {
    listenersRef.current.forEach((fn) => fn());
  }, []);

  const lines =
    site.hero?.headlineLines?.length >= 3
      ? site.hero.headlineLines
      : ['I BUILD', 'THINGS', 'THAT MOVE.'];

  const portraitSrc = site.hero?.portraitUrl || sakshamPortrait;
  const line3Raw = lines[2] || 'THAT MOVE.';
  const line3DotIdx = line3Raw.endsWith('.') ? line3Raw.length - 1 : -1;

  const handlePointerMove = useCallback(
    (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
      notifyMove();

      const pEl = portraitRef.current;
      if (!pEl || prefersReducedMotion()) return;
      const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      gsap.to(pEl, {
        x: nx * -22,
        y: ny * -14,
        rotate: nx * -1.6,
        duration: 0.7,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    },
    [notifyMove]
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    notifyMove();
    if (portraitRef.current) {
      gsap.to(portraitRef.current, {
        x: 0,
        y: 0,
        rotate: 0,
        duration: 0.85,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    }
  }, [notifyMove]);

  useEffect(
    () =>
      subscribeScrollSync((p) => {
        const section = sectionRef.current;
        if (!section) return;
        if (!p.active || !isPointerDirectlyOver(section, p.x, p.y)) {
          if (pointerRef.current.active) handlePointerLeave();
          return;
        }
        pointerRef.current = { x: p.x, y: p.y, active: true };
        notifyMove();
        const pEl = portraitRef.current;
        if (!pEl || prefersReducedMotion()) return;
        const nx = p.x / Math.max(window.innerWidth, 1) - 0.5;
        const ny = p.y / Math.max(window.innerHeight, 1) - 0.5;
        gsap.to(pEl, {
          x: nx * -22,
          y: ny * -14,
          rotate: nx * -1.6,
          duration: 0.7,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }),
    [handlePointerLeave, notifyMove]
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return undefined;
      const reduced = prefersReducedMotion();
      const layers = section.querySelectorAll('[data-poster-layer]');
      const metaRails = section.querySelectorAll('[data-poster-meta-rail]');
      const footerItems = section.querySelectorAll('[data-poster-footer]');
      const portraitWrap = section.querySelector('[data-poster-portrait]');

      if (reduced) {
        gsap.set([...layers, ...metaRails, ...footerItems, portraitWrap].filter(Boolean), {
          opacity: 1,
          yPercent: 0,
          y: 0,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
        });
        return undefined;
      }

      if (!ready) {
        gsap.set(layers, { yPercent: 112, opacity: 0.2 });
        gsap.set(metaRails, { opacity: 0 });
        gsap.set(footerItems, { opacity: 0, y: 14 });
        if (portraitWrap) gsap.set(portraitWrap, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 });
        return undefined;
      }

      // Clean choreographed masked entrance synced to preloader release
      const tl = gsap.timeline({ defaults: { force3D: true, overwrite: 'auto' } });
      const offsets = [0.02, 0.14, 0.27];
      layers.forEach((layer, idx) => {
        tl.to(
          layer,
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.0 + idx * 0.06,
            ease: 'expo.out',
            onComplete: () => gsap.set(layer, { clearProps: 'transform' }),
          },
          offsets[idx] ?? 0.02 + idx * 0.12
        );
      });

      if (portraitWrap) {
        tl.to(
          portraitWrap,
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.98, ease: 'expo.inOut' },
          0.16
        );
      }

      if (metaRails.length) {
        tl.to(metaRails, { opacity: 1, duration: 0.7, ease: ARCHIVE_EASES.editorial }, 0.48);
      }

      if (footerItems.length) {
        tl.to(
          footerItems,
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: ARCHIVE_EASES.editorial,
            onComplete: () => gsap.set(footerItems, { clearProps: 'transform' }),
          },
          0.54
        );
      }

      // 1:1 scroll-linked architectural parting across layers (compositor transforms only)
      const scrubCfg = {
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        invalidateOnRefresh: true,
      };

      if (line1Ref.current) {
        gsap.fromTo(
          line1Ref.current,
          { xPercent: 0, scaleX: 1, transformOrigin: '0% 50%' },
          { xPercent: -12, scaleX: 1.03, ease: 'none', scrollTrigger: scrubCfg }
        );
      }
      if (line2Ref.current) {
        gsap.fromTo(
          line2Ref.current,
          { xPercent: 0 },
          { xPercent: 14, ease: 'none', scrollTrigger: scrubCfg }
        );
      }
      if (line3Ref.current) {
        gsap.fromTo(
          line3Ref.current,
          { xPercent: 0, yPercent: 0 },
          { xPercent: -8, yPercent: 4, ease: 'none', scrollTrigger: scrubCfg }
        );
      }
      if (portraitParallaxRef.current) {
        gsap.fromTo(
          portraitParallaxRef.current,
          { yPercent: 0, scale: 1 },
          { yPercent: -6, scale: 1.04, ease: 'none', scrollTrigger: scrubCfg }
        );
      }
      if (ghostRef.current) {
        gsap.fromTo(
          ghostRef.current,
          { scale: 1, yPercent: 0 },
          { scale: 1.08, yPercent: 16, ease: 'none', scrollTrigger: scrubCfg }
        );
      }
      if (footerMetaRef.current) {
        gsap.fromTo(
          footerMetaRef.current,
          { y: 0, opacity: 1 },
          {
            y: -18,
            opacity: 0.15,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '70% top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      return undefined;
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
      {/* Monumental background index numeral */}
      <span
        ref={ghostRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-[0.06em] -top-[0.12em] select-none font-display text-[56vw] leading-none text-[#171715]/85"
      >
        01
      </span>

      {/* Left vertical rotated archive spine (desktop) */}
      <div
        data-poster-meta-rail
        aria-hidden="true"
        className="writing-vertical pointer-events-none absolute left-4 top-1/2 z-30 hidden -translate-y-1/2 rotate-180 items-center gap-6 font-mono text-[9.5px] tracking-[0.26em] text-[#77736D] uppercase md:flex"
      >
        <span className="text-[#C46B42]">{site.brandName || 'SAKSHAM®'}</span>
        <span>{site.coordinates || '27.7172° N / 85.3240° E'}</span>
      </div>

      {/* Right vertical rotated availability marker (desktop) */}
      <button
        type="button"
        data-poster-meta-rail
        onClick={() => scrollTo('#contact', { offset: 0 })}
        className="writing-vertical absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 cursor-pointer items-center gap-3 font-mono text-[9.5px] tracking-[0.24em] text-[#E9E5DD]/80 uppercase transition-colors hover:text-[#C46B42] md:flex"
      >
        <span className="h-2 w-2 rounded-full bg-[#C46B42]" />
        <span>{site.availability?.label || 'Available for Select Work'}</span>
      </button>

      {/* Main layered poster stack */}
      <div className="relative z-10 flex w-full flex-1 flex-col justify-center px-3 pb-6 pt-20 sm:px-6 sm:pb-8 sm:pt-24 md:px-10">
        <h1 className="sr-only">
          {site.fullName} — {lines.join(' ')} {site.role}
        </h1>

        {/* LAYER 1: Back oversized poster line */}
        <div
          ref={line1Ref}
          aria-hidden="true"
          className="relative z-10 -ml-[0.04em] overflow-hidden"
        >
          <div data-poster-layer>
            <KineticPosterWord
              text={lines[0]}
              pointerRef={pointerRef}
              subscribeMove={subscribeMove}
              className="text-[clamp(3.8rem,18.2vw,16.5rem)] leading-[0.86] tracking-[-0.02em] text-[#E9E5DD]"
            />
          </div>
        </div>

        {/* LAYER 2: Portrait puncturing between typographic layers */}
        <div
          ref={portraitRef}
          className="pointer-events-auto relative z-20 mx-auto my-2 w-[66vw] max-w-[390px] sm:-my-[4vw] sm:w-[44vw] md:absolute md:left-[50%] md:top-[48%] md:mx-0 md:my-0 md:w-[30vw] md:max-w-[440px] md:-translate-x-[12%] md:-translate-y-[48%] lg:w-[27vw]"
        >
          <div ref={portraitParallaxRef}>
            <div data-poster-portrait className="relative">
              <HalftonePortrait
                src={portraitSrc}
                alt={site.hero?.portraitAlt || `Portrait of ${site.fullName}`}
                cursorLabel="SAKSHAM"
                className="aspect-[3/4] w-full shadow-[0_40px_90px_rgba(0,0,0,0.85)]"
              />
            </div>
          </div>
        </div>

        {/* LAYER 3: Middle oversized poster word */}
        <div
          ref={line2Ref}
          aria-hidden="true"
          className="relative z-30 self-end pr-[0.04em] mix-blend-difference md:my-[0.5vh] md:self-start md:pl-[10vw]"
        >
          <div className="overflow-hidden">
            <div data-poster-layer>
              <KineticPosterWord
                text={lines[1]}
                pointerRef={pointerRef}
                subscribeMove={subscribeMove}
                className="text-[clamp(3.8rem,18.2vw,16.5rem)] leading-[0.86] tracking-[-0.02em] text-[#E9E5DD]"
              />
            </div>
          </div>
        </div>

        {/* LAYER 4: Foreground bleeding brutalist headline */}
        <div
          ref={line3Ref}
          aria-hidden="true"
          className="relative z-30 overflow-hidden md:pl-[4vw] mix-blend-difference"
        >
          <div data-poster-layer>
            <KineticPosterWord
              text={line3Raw}
              accentIndex={line3DotIdx}
              pointerRef={pointerRef}
              subscribeMove={subscribeMove}
              className="text-[clamp(3.3rem,15.5vw,14.2rem)] leading-[0.9] tracking-[-0.02em] text-[#E9E5DD]"
            />
          </div>
        </div>
      </div>

      {/* Minimal unboxed poster margin footer */}
      <div
        ref={footerMetaRef}
        className="relative z-30 flex flex-wrap items-end justify-between gap-4 px-5 pb-5 pt-4 sm:px-8 md:px-12 md:pb-7"
      >
        <p
          data-poster-footer
          className="max-w-[34ch] font-sans text-xs leading-[1.55] text-[#E9E5DD]/78 sm:text-[13.5px]"
        >
          {site.hero?.intro}
        </p>

        <div className="flex items-center gap-6 font-mono text-[10.5px] tracking-[0.2em] uppercase">
          <Magnetic strength={0.28} maxOffset={8}>
            <button
              type="button"
              data-poster-footer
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
              data-poster-footer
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
