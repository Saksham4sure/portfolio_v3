import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap.js';

/**
 * Unobtrusive 2px burnt-orange scroll progress hairline along the top edge.
 * Avoids floating HUD badges that overlap exhibition imagery or controls.
 */
export default function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, self.progress || 0));
        gsap.set(bar, { scaleX: p });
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
