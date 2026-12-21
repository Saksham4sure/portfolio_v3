import { useLayoutEffect, useRef } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { gsap } from '../lib/gsap.js';
import StarMark from './StarMark.jsx';

/**
 * Short (~1.2s) Digital Archive introduction sequence.
 * Emerges from a minimal burnt-orange aperture signal into the SAKSHAM® mark,
 * then splits open cleanly. Always releases via a failsafe timeout and skips
 * completely under prefers-reduced-motion.
 */
export default function Preloader({ onReveal, onComplete }) {
  const { site } = useSite();
  const rootRef = useRef(null);
  const topCurtainRef = useRef(null);
  const bottomCurtainRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const markRef = useRef(null);
  const textRef = useRef(null);
  const lineRef = useRef(null);
  const counterRef = useRef(null);

  const cbRef = useRef({ onReveal, onComplete });
  cbRef.current = { onReveal, onComplete };

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      cbRef.current.onReveal?.();
      cbRef.current.onComplete?.();
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.style.overflow = prevOverflow;
      cbRef.current.onReveal?.();
      cbRef.current.onComplete?.();
    };

    // Hard failsafe so page is always accessible even if GSAP stalls
    const failsafe = setTimeout(finish, 2600);

    const ctx = gsap.context(() => {
      const counterObj = { val: 0 };

      gsap.set(ringRef.current, { scale: 0.25, opacity: 0 });
      gsap.set(dotRef.current, { scale: 0, opacity: 1 });
      gsap.set(markRef.current, { scale: 0.4, rotation: -60, opacity: 0 });
      gsap.set(textRef.current, { clipPath: 'inset(0 100% 0 0)', x: 16 });
      gsap.set(lineRef.current, { scaleX: 0, transformOrigin: '0% 50%' });

      const tl = gsap.timeline({
        onComplete: finish,
      });

      tl.to(dotRef.current, { scale: 1, duration: 0.2, ease: 'power3.out' }, 0.04)
        .to(
          ringRef.current,
          { scale: 1, opacity: 1, duration: 0.55, ease: 'expo.out' },
          0.08
        )
        .to(
          lineRef.current,
          { scaleX: 1, duration: 0.92, ease: 'power2.inOut' },
          0.08
        )
        .to(
          counterObj,
          {
            val: 100,
            duration: 0.92,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (counterRef.current) {
                counterRef.current.textContent = String(Math.round(counterObj.val)).padStart(3, '0');
              }
            },
          },
          0.08
        )
        .to(dotRef.current, { scale: 0, opacity: 0, duration: 0.16, ease: 'power2.in' }, 0.42)
        .to(
          ringRef.current,
          { scale: 1.45, opacity: 0, duration: 0.45, ease: 'power3.out' },
          0.44
        )
        .to(
          markRef.current,
          { scale: 1, rotation: 0, opacity: 1, duration: 0.36, ease: 'back.out(1.6)' },
          0.44
        )
        .to(
          textRef.current,
          { clipPath: 'inset(0 0% 0 0)', x: 0, duration: 0.4, ease: 'expo.out' },
          0.56
        )
        .call(
          () => {
            if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
            cbRef.current.onReveal?.();
          },
          [],
          1.0
        )
        .to(
          [markRef.current, textRef.current, lineRef.current, counterRef.current],
          { opacity: 0, y: -8, duration: 0.24, ease: 'power2.in' },
          0.98
        )
        .to(
          topCurtainRef.current,
          { yPercent: -100, duration: 0.58, ease: 'expo.inOut' },
          1.06
        )
        .to(
          bottomCurtainRef.current,
          { yPercent: 100, duration: 0.58, ease: 'expo.inOut' },
          1.06
        );
    }, rootRef);

    return () => {
      clearTimeout(failsafe);
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, []);

  const brand = (site.brandName || 'SAKSHAM®').replace(/®$/, '');

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] overflow-hidden"
    >
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 border-b border-[rgba(233,229,221,0.08)] bg-[#090909] will-change-transform"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[rgba(233,229,221,0.08)] bg-[#090909] will-change-transform"
      />

      {/* Centered Aperture Signal + Brand Lockup */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 px-6">
        <div className="relative flex items-center gap-3">
          {/* Expanding burnt-orange radar ring */}
          <div className="relative flex h-12 w-12 items-center justify-center">
            <span
              ref={ringRef}
              className="absolute inset-0 rounded-full border border-[#C46B42]"
            />
            <span
              ref={dotRef}
              className="absolute h-2.5 w-2.5 rounded-full bg-[#C46B42]"
            />
            <span ref={markRef} className="relative flex h-6 w-6 text-[#C46B42]">
              <StarMark className="h-full w-full" />
            </span>
          </div>

          <div ref={textRef} className="overflow-hidden">
            <span className="font-display inline-flex items-baseline text-3xl tracking-[0.06em] text-[#E9E5DD] uppercase sm:text-4xl">
              {brand}
              <span className="ml-1 -translate-y-3 font-mono text-[10px] font-semibold tracking-normal text-[#C46B42]">
                ®
              </span>
            </span>
          </div>
        </div>

        <div className="flex w-48 items-center gap-3 sm:w-56">
          <div className="h-px flex-1 overflow-hidden bg-[rgba(233,229,221,0.14)]">
            <div ref={lineRef} className="h-full w-full bg-[#C46B42]" />
          </div>
          <span
            ref={counterRef}
            className="w-7 text-right font-mono text-[10px] tracking-[0.14em] text-[#AAA69E] tabular-nums"
          >
            000
          </span>
        </div>
      </div>
    </div>
  );
}
