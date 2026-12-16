import { useEffect, useRef } from 'react';
import sakshamLogo from '../assets/saksham-logo.svg';
import { gsap } from '../lib/gsap.js';

const NAME = 'SAKSHAM';
const ORBIT_START = 22;
const ORBIT_SMALL = 10.5;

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

  useEffect(() => {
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

      // Measure offset so the emblem begins dead-center on screen before sliding left
      const lockupRect = lockup.getBoundingClientRect();
      const logoRect = logoWrap.getBoundingClientRect();
      const initialLogoX =
        lockupRect.left + lockupRect.width / 2 - (logoRect.left + logoRect.width / 2);

      // Pure empty pitch-black initial state: dots start at 0 size and loading bar hidden at 0%
      gsap.set(nameWrap, { scale: 1, filter: 'blur(0px)', opacity: 1 });
      gsap.set(logoWrap, { x: initialLogoX });
      gsap.set(orbitSpin, { rotate: 0, transformOrigin: '50% 50%' });
      gsap.set(logoSpin, { rotate: 360, transformOrigin: '50% 50%' });
      gsap.set(logoImg, { scale: 0.4, opacity: 0, transformOrigin: '50% 50%' });
      nodes.forEach((node, idx) => {
        const v = VERTICES[idx];
        gsap.set(node, {
          x: ORBIT_START * v.cos,
          y: ORBIT_START * v.sin,
          scale: 0,
          opacity: 1,
          transformOrigin: '50% 50%',
        });
      });
      // Text uses pure clip-path reveal (no opacity fade on entrance)
      gsap.set(textMask, { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(textEl, { x: 22, opacity: 1 });
      if (loadingWrap) gsap.set(loadingWrap, { opacity: 0, y: 6 });
      if (loadingFill) gsap.set(loadingFill, { scaleX: 0, transformOrigin: '0% 50%' });

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          callbacksRef.current.onReveal?.();
          callbacksRef.current.onComplete?.();
        },
      });

      // Bottom loading bar fades in once motion begins and fills smoothly through to the split
      if (loadingWrap) {
        tl.to(loadingWrap, { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }, 0.06);
      }
      if (loadingFill) {
        tl.to(loadingFill, { scaleX: 1, duration: 2.74, ease: 'power1.inOut' }, 0.06);
      }

      // 1. Dots grow smoothly from 0 size and immediately begin rotating gently
      tl.to(
        nodes,
        {
          scale: 1,
          duration: 0.36,
          ease: 'power2.out',
        },
        0
      ).to(
        orbitSpin,
        {
          rotate: 360,
          duration: 1.62,
          ease: 'sine.in',
        },
        0.04
      );

      // 2. While rotating, dots pull inward and become small
      nodes.forEach((node, idx) => {
        const v = VERTICES[idx];
        tl.to(
          node,
          {
            x: ORBIT_SMALL * v.cos,
            y: ORBIT_SMALL * v.sin,
            scale: 0.56,
            duration: 0.56,
            ease: 'power2.inOut',
          },
          1.12
        );
      });

      // 3. Dots converge into the center while saksham-logo.svg spins into place upright (720deg)
      tl.add('unify', 1.66);

      nodes.forEach((node) => {
        tl.to(
          node,
          {
            x: 0,
            y: 0,
            scale: 0.2,
            opacity: 0,
            duration: 0.34,
            ease: 'power3.in',
          },
          'unify'
        );
      });

      tl.to(
        orbitSpin,
        {
          rotate: 540,
          duration: 0.36,
          ease: 'power2.out',
        },
        'unify'
      )
        .to(
          logoSpin,
          {
            rotate: 720,
            duration: 0.54,
            ease: 'power2.out',
          },
          'unify'
        )
        .to(
          logoImg,
          {
            scale: 1,
            opacity: 1,
            duration: 0.44,
            ease: 'power3.out',
          },
          'unify+=0.08'
        )
        // 4. Logo slides left and SAKSHAM reveals via pure clip-path from behind
        .add('slide', 2.12)
        .to(
          logoWrap,
          {
            x: 0,
            duration: 0.58,
            ease: 'power3.inOut',
          },
          'slide'
        )
        .to(
          textMask,
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.56,
            ease: 'power3.out',
          },
          'slide+=0.06'
        )
        .to(
          textEl,
          {
            x: 0,
            duration: 0.56,
            ease: 'power3.out',
          },
          'slide+=0.06'
        )
        // 5. Brisk, smooth zoom-out (2.70s -> 3.28s)
        .to(
          nameWrap,
          {
            scale: 0.68,
            duration: 0.58,
            ease: 'power3.in',
          },
          2.7
        )
        // 6. Layered split starts BEFORE zoom-out completes (2.82s < 3.28s)
        .add('split', 2.82)
        .call(
          () => {
            root.style.pointerEvents = 'none';
            callbacksRef.current.onSplitStart?.();
          },
          [],
          'split'
        )
        // Lockup blurs & vanishes by 3.16s — BEFORE zoom-out finishes at 3.28s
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
        // Trigger hero reveal smoothly as middle curtain strata clear (~3.20s)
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

      {/* Centered lockup: 6 dots -> saksham-logo.svg -> slides left clip-revealing SAKSHAM */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div
          ref={nameWrapRef}
          className="inline-flex items-center will-change-[transform,filter,opacity]"
        >
          <div
            ref={lockupRef}
            className="inline-flex items-center gap-[0.18em] text-[clamp(1.2rem,2.8vw,1.85rem)]"
          >
            <div
              ref={logoWrapRef}
              className="relative flex h-[1.12em] w-[1.12em] shrink-0 items-center justify-center will-change-transform"
            >
              {/* 6-dot rotating orbit */}
              <svg
                viewBox="-30 -30 60 60"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <g ref={orbitSpinRef}>
                  {VERTICES.map((_, idx) => (
                    <circle
                      key={idx}
                      data-orbit-node
                      cx="0"
                      cy="0"
                      r="3.8"
                      fill="#F2EFE9"
                    />
                  ))}
                </g>
              </svg>

              {/* Saksham SVG logo mark */}
              <div ref={logoSpinRef} className="flex h-full w-full items-center justify-center">
                <img
                  ref={logoImgRef}
                  src={sakshamLogo}
                  alt=""
                  className="h-[1.06em] w-auto select-none object-contain will-change-[transform,opacity]"
                />
              </div>
            </div>

            <div
              ref={textMaskRef}
              className="-mx-[0.08em] -my-[0.12em] overflow-hidden px-[0.08em] py-[0.12em]"
            >
              <span
                ref={textRef}
                className="font-pixel inline-block text-[1em] font-normal leading-none tracking-[-0.06em] text-[#F2EFE9] uppercase will-change-transform"
              >
                {NAME}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom progress loading bar */}
      <div
        ref={loadingWrapRef}
        className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex justify-center sm:bottom-9"
      >
        <div className="h-[2px] w-[min(240px,58vw)] overflow-hidden bg-white/15">
          <div
            ref={loadingFillRef}
            className="h-full w-full bg-gradient-to-r from-[#F2EFE9] to-[#DC6C57] will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
