import { useLayoutEffect, useRef } from 'react';
import sakshamLogo from '../assets/saksham-logo.svg';
import { gsap } from '../lib/gsap.js';
import { SakshamLogo } from './Navbar.jsx';

const CENTER = 50;
const ORBIT_SPREAD = 34;
const ORBIT_SMALL = 15;
const DOT_R_CENTER = 4.5;
const DOT_R_SPREAD = 6.5;
const DOT_R_SMALL = 3.5;

const VERTICES = Array.from({ length: 6 }, (_, i) => {
  const rad = ((i * 60 - 90) * Math.PI) / 180;
  return {
    cos: Math.cos(rad),
    sin: Math.sin(rad),
  };
});

// Ordered inner-to-outer: outermost layer (index 3) is solid pitch black and moves first,
// revealing the stepped translucent layers beneath to create a layered split curtain.
const SPLIT_LAYERS = [
  'bg-black/30',
  'bg-black/42',
  'bg-black/58',
  'bg-black',
];

export default function Preloader({ onSplitStart, onReveal, onComplete }) {
  const rootRef = useRef(null);
  const nameWrapRef = useRef(null);
  const lockupRef = useRef(null);
  const logoWrapRef = useRef(null);
  const orbitSpinRef = useRef(null);
  const logoSpinRef = useRef(null);
  const logoImgRef = useRef(null);
  const textMaskRef = useRef(null);
  const textRef = useRef(null);
  const loadingWrapRef = useRef(null);
  const loadingFillRef = useRef(null);

  const callbacksRef = useRef({ onSplitStart, onReveal, onComplete });
  callbacksRef.current = { onSplitStart, onReveal, onComplete };

  useLayoutEffect(() => {
    window.scrollTo(0, 0);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      callbacksRef.current.onSplitStart?.();
      callbacksRef.current.onReveal?.();
      callbacksRef.current.onComplete?.();
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const root = rootRef.current;
      const nameWrap = nameWrapRef.current;
      const lockup = lockupRef.current;
      const logoWrap = logoWrapRef.current;
      const orbitSpin = orbitSpinRef.current;
      const logoSpin = logoSpinRef.current;
      const logoImg = logoImgRef.current;
      const textMask = textMaskRef.current;
      const textEl = textRef.current;
      const loadingWrap = loadingWrapRef.current;
      const loadingFill = loadingFillRef.current;
      const nodes = root?.querySelectorAll('[data-orbit-node]');
      const topLayers = root?.querySelectorAll('[data-split-top]');
      const bottomLayers = root?.querySelectorAll('[data-split-bottom]');

      if (
        !root ||
        !nameWrap ||
        !lockup ||
        !logoWrap ||
        !orbitSpin ||
        !logoSpin ||
        !logoImg ||
        !textMask ||
        !textEl ||
        !nodes?.length ||
        !topLayers?.length ||
        !bottomLayers?.length
      ) {
        callbacksRef.current.onSplitStart?.();
        callbacksRef.current.onReveal?.();
        callbacksRef.current.onComplete?.();
        return;
      }

      const orderedTop = Array.from(topLayers).reverse();
      const orderedBottom = Array.from(bottomLayers).reverse();

      // Place logoWrap dead-center on viewport X before sliding left
      const logoRect = logoWrap.getBoundingClientRect();
      const initialLogoX = window.innerWidth / 2 - (logoRect.left + logoRect.width / 2);

      // Pure empty pitch-black initial state before paint: all 6 dots stacked at exact center (50, 50) with r=0
      gsap.set(nameWrap, { scale: 1, filter: 'blur(0px)', opacity: 1 });
      gsap.set(logoWrap, { x: initialLogoX });
      gsap.set(orbitSpin, { xPercent: -50, yPercent: -50, rotate: 0, transformOrigin: '50% 50%' });
      gsap.set(logoSpin, { rotate: 360, transformOrigin: '50% 50%' });
      gsap.set(logoImg, { scale: 0.35, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(nodes, { attr: { cx: CENTER, cy: CENTER, r: 0 }, opacity: 0 });
      gsap.set(textMask, { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(textEl, { x: 20, opacity: 1 });
      if (loadingWrap) gsap.set(loadingWrap, { opacity: 0, y: 6 });
      if (loadingFill) gsap.set(loadingFill, { scaleX: 0, transformOrigin: '0% 50%' });

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          callbacksRef.current.onReveal?.();
          callbacksRef.current.onComplete?.();
        },
      });

      // Bottom loading bar fades in and fills smoothly
      if (loadingWrap) {
        tl.to(loadingWrap, { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }, 0.22);
      }
      if (loadingFill) {
        tl.to(loadingFill, { scaleX: 1, duration: 2.66, ease: 'power1.inOut' }, 0.22);
      }

      // 1. From pure black, one small dot appears at exact center (0.18s -> 0.32s)
      tl.to(
        nodes,
        {
          attr: { r: DOT_R_CENTER },
          opacity: 1,
          duration: 0.18,
          ease: 'power2.out',
        },
        0.18
      );

      // 2. Immediately spreads from one center dot into 6 dots WHILE ALREADY ROTATING around exact (50, 50) center
      tl.to(
        orbitSpin,
        {
          rotate: 540,
          duration: 1.82,
          ease: 'sine.inOut',
        },
        0.24
      );

      nodes.forEach((node, idx) => {
        const v = VERTICES[idx];
        tl.to(
          node,
          {
            attr: {
              cx: CENTER + ORBIT_SPREAD * v.cos,
              cy: CENTER + ORBIT_SPREAD * v.sin,
              r: DOT_R_SPREAD,
            },
            duration: 0.62,
            ease: 'power2.out',
          },
          0.24
        );
      });

      // 3. While still rotating smoothly around center, dots pull inward & get small
      nodes.forEach((node, idx) => {
        const v = VERTICES[idx];
        tl.to(
          node,
          {
            attr: {
              cx: CENTER + ORBIT_SMALL * v.cos,
              cy: CENTER + ORBIT_SMALL * v.sin,
              r: DOT_R_SMALL,
            },
            duration: 0.54,
            ease: 'power2.inOut',
          },
          1.2
        );
      });

      // 4. Dots converge into exact center (50, 50) while saksham-logo.svg spins upright (720deg)
      tl.add('unify', 1.74)
        .to(
          nodes,
          {
            attr: { cx: CENTER, cy: CENTER, r: 0 },
            opacity: 0,
            duration: 0.32,
            ease: 'power3.in',
          },
          'unify'
        )
        .to(
          logoSpin,
          {
            rotate: 720,
            duration: 0.52,
            ease: 'power2.out',
          },
          'unify'
        )
        .to(
          logoImg,
          {
            scale: 1,
            opacity: 1,
            duration: 0.42,
            ease: 'power3.out',
          },
          'unify+=0.08'
        )
        // 5. Logo slides left and SAKSHAM® reveals via pure clip-path
        .add('slide', 2.18)
        .to(
          logoWrap,
          {
            x: 0,
            duration: 0.56,
            ease: 'power3.inOut',
          },
          'slide'
        )
        .to(
          textMask,
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.54,
            ease: 'power3.out',
          },
          'slide+=0.06'
        )
        .to(
          textEl,
          {
            x: 0,
            duration: 0.54,
            ease: 'power3.out',
          },
          'slide+=0.06'
        )
        // 6. Brisk, smooth zoom-out (2.76s -> 3.34s)
        .to(
          nameWrap,
          {
            scale: 0.68,
            duration: 0.58,
            ease: 'power3.in',
          },
          2.76
        )
        // 7. Layered split starts BEFORE zoom-out completes (2.88s < 3.34s)
        .add('split', 2.88)
        .call(
          () => {
            root.style.pointerEvents = 'none';
            callbacksRef.current.onSplitStart?.();
          },
          [],
          'split'
        )
        // Lockup blurs & vanishes by 3.22s — BEFORE zoom-out finishes at 3.34s
        .to(
          nameWrap,
          {
            filter: 'blur(16px)',
            opacity: 0,
            duration: 0.34,
            ease: 'power2.in',
          },
          'split'
        );

      if (loadingWrap) {
        tl.to(
          loadingWrap,
          {
            opacity: 0,
            duration: 0.24,
            ease: 'power2.out',
          },
          'split'
        );
      }

      tl.to(
        orderedTop,
        {
          yPercent: -100,
          duration: 0.84,
          stagger: 0.055,
          ease: 'expo.inOut',
        },
        'split'
      )
        .to(
          orderedBottom,
          {
            yPercent: 100,
            duration: 0.84,
            stagger: 0.055,
            ease: 'expo.inOut',
          },
          'split'
        )
        // Trigger hero reveal smoothly as middle curtain strata clear (~3.26s)
        .call(() => callbacksRef.current.onReveal?.(), [], 'split+=0.38');
    }, rootRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Layered top half curtains */}
      {SPLIT_LAYERS.map((bgClass, idx) => (
        <div
          key={`top-${idx}`}
          data-split-top
          className={`absolute inset-x-0 top-0 h-1/2 ${bgClass} will-change-transform`}
        >
          {idx === SPLIT_LAYERS.length - 1 && (
            <div className="editorial-grain pointer-events-none absolute inset-0 opacity-[0.04]" />
          )}
        </div>
      ))}

      {/* Layered bottom half curtains */}
      {SPLIT_LAYERS.map((bgClass, idx) => (
        <div
          key={`bottom-${idx}`}
          data-split-bottom
          className={`absolute inset-x-0 bottom-0 h-1/2 ${bgClass} will-change-transform`}
        >
          {idx === SPLIT_LAYERS.length - 1 && (
            <div className="editorial-grain pointer-events-none absolute inset-0 opacity-[0.04]" />
          )}
        </div>
      ))}

      {/* Centered lockup: 1 center dot -> spreads into 6 rotating dots -> saksham-logo.svg -> slides left clip-revealing SAKSHAM */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div
          ref={nameWrapRef}
          className="inline-flex items-center will-change-[transform,filter,opacity]"
        >
          <div ref={lockupRef} className="inline-flex items-center gap-2">
            <div
              ref={logoWrapRef}
              className="relative flex h-[24px] w-[24px] shrink-0 items-center justify-center sm:h-[26px] sm:w-[26px] will-change-transform"
            >
              {/* 6-dot orbit inside a strictly centered HTML wrapper so rotation center never shifts */}
              <div
                ref={orbitSpinRef}
                className="pointer-events-none absolute left-1/2 top-1/2 h-12 w-12 will-change-transform"
              >
                <svg
                  viewBox="0 0 100 100"
                  className="h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  {VERTICES.map((_, idx) => (
                    <circle
                      key={idx}
                      data-orbit-node
                      cx={CENTER}
                      cy={CENTER}
                      r="0"
                      fill="#F2EFE9"
                      style={{ opacity: 0 }}
                    />
                  ))}
                </svg>
              </div>

              {/* Saksham SVG logo mark */}
              <div ref={logoSpinRef} className="flex h-full w-full items-center justify-center">
                <img
                  ref={logoImgRef}
                  src={sakshamLogo}
                  width={24}
                  height={30}
                  decoding="async"
                  alt=""
                  style={{ opacity: 0, transform: 'scale(0.35)' }}
                  className="h-[22px] w-auto select-none object-contain sm:h-[24px] will-change-[transform,opacity]"
                />
              </div>
            </div>

            <div
              ref={textMaskRef}
              style={{ clipPath: 'inset(0 100% 0 0)' }}
              className="-mx-1 -my-1 overflow-hidden px-1 py-1"
            >
              <span ref={textRef} className="inline-flex items-center will-change-transform">
                <SakshamLogo />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom progress loading bar */}
      <div
        ref={loadingWrapRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex justify-center sm:bottom-9"
      >
        <div className="h-[2px] w-[min(240px,58vw)] overflow-hidden bg-white/15">
          <div
            ref={loadingFillRef}
            style={{ transform: 'scaleX(0)' }}
            className="h-full w-full bg-gradient-to-r from-[#F2EFE9] to-[#DC6C57] will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
