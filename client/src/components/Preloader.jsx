import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

const STAIR_COUNT = 5;
const STAIRS = Array.from({ length: STAIR_COUNT }, (_, i) => i);

export default function Preloader({ onComplete }) {
  const rootRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onComplete?.();
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const line = lineRef.current;
      const topStairs = rootRef.current?.querySelectorAll('[data-stair="top"]');
      const bottomStairs = rootRef.current?.querySelectorAll('[data-stair="bottom"]');

      if (!line || !topStairs?.length || !bottomStairs?.length) {
        onComplete?.();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          onComplete?.();
        },
      });

      // 1. Line draws smoothly from left to right across the center
      tl.fromTo(
        line,
        { scaleX: 0, opacity: 1 },
        {
          scaleX: 1,
          duration: 1.0,
          ease: 'power2.inOut',
        }
      )
        // Brief breath at full width
        .to({}, { duration: 0.12 })
        // 2. Fade out the center line and open top & bottom halves in a smooth staircase stagger
        .to(
          line,
          {
            opacity: 0,
            duration: 0.25,
            ease: 'power2.out',
          },
          'split'
        )
        .to(
          topStairs,
          {
            yPercent: -100,
            duration: 1.05,
            stagger: {
              each: 0.08,
              from: 'start',
            },
            ease: 'power4.inOut',
          },
          'split+=0.05'
        )
        .to(
          bottomStairs,
          {
            yPercent: 100,
            duration: 1.05,
            stagger: {
              each: 0.08,
              from: 'end',
            },
            ease: 'power4.inOut',
          },
          'split+=0.05'
        );
    }, rootRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, [onComplete]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Top half staircase columns */}
      <div className="absolute inset-x-0 top-0 grid h-1/2 grid-cols-5">
        {STAIRS.map((index) => (
          <div
            key={`top-${index}`}
            data-stair="top"
            className="relative h-full w-full bg-[#141517] will-change-transform"
          >
            <div className="editorial-grain pointer-events-none absolute inset-0 opacity-[0.035]" />
          </div>
        ))}
      </div>

      {/* Bottom half staircase columns */}
      <div className="absolute inset-x-0 bottom-0 grid h-1/2 grid-cols-5">
        {STAIRS.map((index) => (
          <div
            key={`bottom-${index}`}
            data-stair="bottom"
            className="relative h-full w-full bg-[#141517] will-change-transform"
          >
            <div className="editorial-grain pointer-events-none absolute inset-0 opacity-[0.035]" />
          </div>
        ))}
      </div>

      {/* Center horizontal line drawing left-to-right */}
      <div
        ref={lineRef}
        className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 origin-left bg-gradient-to-r from-[#F2EFE9]/80 via-[#F2EFE9] to-[#DC6C57] will-change-transform"
      />
    </div>
  );
}
