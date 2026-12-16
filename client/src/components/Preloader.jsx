import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

const NAME = 'Saksham';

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
      const topLayers = root?.querySelectorAll('[data-split-top]');
      const bottomLayers = root?.querySelectorAll('[data-split-bottom]');
      const chars = root?.querySelectorAll('[data-preloader-char]');
      const faces = root?.querySelectorAll('[data-preloader-face]');

      if (
        !root ||
        !nameWrap ||
        !topLayers?.length ||
        !bottomLayers?.length ||
        !chars?.length ||
        !faces?.length
      ) {
        callbacksRef.current.onSplitStart?.();
        callbacksRef.current.onReveal?.();
        callbacksRef.current.onComplete?.();
        return;
      }

      // Reversed order so the outermost solid pitch-black layer parts first, then each inner translucent stratum
      const orderedTop = Array.from(topLayers).reverse();
      const orderedBottom = Array.from(bottomLayers).reverse();

      gsap.set(chars, { rotateX: 0 });
      gsap.set(faces, { opacity: 0 });
      gsap.set(nameWrap, { scale: 1, filter: 'blur(0px)', opacity: 1 });

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          callbacksRef.current.onReveal?.();
          callbacksRef.current.onComplete?.();
        },
      });

      // 1. "Saksham" enters with WaveFlipText 3D cube rotation
      tl.to(
        chars,
        {
          rotateX: 90,
          duration: 0.56,
          stagger: 0.036,
          ease: 'power3.inOut',
        },
        0
      )
        .to(
          faces,
          {
            opacity: 1,
            duration: 0.2,
            stagger: 0.036,
            ease: 'power2.out',
          },
          0.03
        )
        // 2. Smoothly overlaps into a slow ~15% growth with zero dead pause
        .to(
          nameWrap,
          {
            scale: 1.15,
            duration: 0.78,
            ease: 'sine.inOut',
          },
          '-=0.18'
        )
        // 3. Name blurs out slowly while layered black curtains split up/down & hero background opens
        .add('split', '-=0.14')
        .call(
          () => {
            root.style.pointerEvents = 'none';
            callbacksRef.current.onSplitStart?.();
          },
          [],
          'split'
        )
        .to(
          nameWrap,
          {
            scale: 1.19,
            filter: 'blur(18px)',
            opacity: 0,
            duration: 0.76,
            ease: 'power2.inOut',
          },
          'split'
        )
        .to(
          orderedTop,
          {
            yPercent: -100,
            duration: 0.92,
            stagger: 0.065,
            ease: 'expo.inOut',
          },
          'split'
        )
        .to(
          orderedBottom,
          {
            yPercent: 100,
            duration: 0.92,
            stagger: 0.065,
            ease: 'expo.inOut',
          },
          'split'
        )
        // Start hero content reveal smoothly right as the center strata clear
        .call(() => callbacksRef.current.onReveal?.(), [], 'split+=0.42');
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
        />
      ))}

      {/* Layered bottom half curtains */}
      {SPLIT_LAYERS.map((bgClass, idx) => (
        <div
          key={`bottom-${idx}`}
          data-split-bottom
          className={`absolute inset-x-0 bottom-0 h-1/2 ${bgClass} will-change-transform`}
        />
      ))}

      {/* Centered "Saksham" WaveFlipText 3D flip */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div
          ref={nameWrapRef}
          className="font-display inline-flex items-center text-[clamp(2.25rem,6.5vw,4.75rem)] font-bold tracking-[0.04em] text-[#F2EFE9] [perspective:420px] will-change-[transform,filter,opacity]"
        >
          <span
            className="inline-flex items-center [transform-style:preserve-3d]"
            style={{ transform: 'translateZ(-0.5em)' }}
          >
            {Array.from(NAME).map((char, idx) => (
              <span
                key={idx}
                data-preloader-char
                className="relative inline-block [transform-style:preserve-3d] will-change-transform"
              >
                <span
                  aria-hidden="true"
                  className="block leading-[1.2] opacity-0 [backface-visibility:hidden]"
                  style={{ transform: 'translateZ(0.5em)' }}
                >
                  {char}
                </span>
                <span
                  data-preloader-face
                  className="absolute inset-0 flex items-center justify-center leading-[1.2] [backface-visibility:hidden]"
                  style={{ transform: 'rotateX(-90deg) translateZ(0.5em)' }}
                >
                  {char}
                </span>
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
