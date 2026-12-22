import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap.js';

/**
 * Unobtrusive 2px burnt-orange scroll progress hairline along the top edge.
 * Uses gsap.quickSetter for zero-allocation updates during smooth scroll.
 */
export default function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const setScaleX = gsap.quickSetter(bar, 'scaleX');

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        setScaleX(Math.max(0, Math.min(1, self.progress || 0)));
      },
    });

    return () => st.kill();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)' }}
        className="h-full w-full origin-left bg-[#C46B42] will-change-transform"
      />
    </div>
  );
}
