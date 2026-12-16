import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

const NAME = 'Saksham';

export default function Preloader({ onSplitStart, onReveal, onComplete }) {
  const rootRef = useRef(null);
  const topHalfRef = useRef(null);
  const bottomHalfRef = useRef(null);
  const nameWrapRef = useRef(null);

  const callbacksRef = useRef({ onSplitStart, onReveal, onComplete });
  callbacksRef.current = { onSplitStart, onReveal, onComplete };

  useEffect(() => {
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
      const topHalf = topHalfRef.current;
      const bottomHalf = bottomHalfRef.current;
      const nameWrap = nameWrapRef.current;
      const chars = root?.querySelectorAll('[data-preloader-char]');
      const faces = root?.querySelectorAll('[data-preloader-face]');

      if (!root || !topHalf || !bottomHalf || !nameWrap || !chars?.length || !faces?.length) {
        callbacksRef.current.onSplitStart?.();
        callbacksRef.current.onReveal?.();
        callbacksRef.current.onComplete?.();
        return;
      }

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

      // 1. "Saksham" enters in the center with WaveFlipText 3D cube rotation
      tl.to(
        chars,
        {
          rotateX: 90,
          duration: 0.65,
          stagger: 0.045,
          ease: 'power3.inOut',
        },
        0
      )
        .to(
          faces,
          {
            opacity: 1,
            duration: 0.22,
            stagger: 0.045,
            ease: 'power2.out',
          },
          0.04
        )
        // 2. Slowly grows by ~15%
        .to(nameWrap, {
          scale: 1.15,
          duration: 0.95,
          ease: 'power2.inOut',
        })
        // 3. Name blurs out slowly while black background splits up & down and hero bg reveals from center
        .add('split')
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
            filter: 'blur(18px)',
            opacity: 0,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          'split'
        )
        .to(
          topHalf,
          {
            yPercent: -100,
            duration: 1.05,
            ease: 'power4.inOut',
          },
          'split'
        )
        .to(
          bottomHalf,
          {
            yPercent: 100,
            duration: 1.05,
            ease: 'power4.inOut',
          },
          'split'
        )
        // Trigger hero text & portrait reveal just as the split opens the viewport
        .call(() => callbacksRef.current.onReveal?.(), [], 'split+=0.78');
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
      {/* Top half of pitch black background */}
      <div
        ref={topHalfRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-black will-change-transform"
      />

      {/* Bottom half of pitch black background */}
      <div
        ref={bottomHalfRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-black will-change-transform"
      />

      {/* Centered "Saksham" WaveFlipText-style 3D flip */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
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
