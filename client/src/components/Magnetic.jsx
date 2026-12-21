import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

/**
 * Lightweight mouse-only magnetic wrapper driven by GSAP quickTo.
 * Automatically inert on coarse/touch pointers and reduced-motion setups.
 */
export default function Magnetic({ children, strength = 0.28, maxOffset = 10, className = '' }) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarseOnly =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    if (reduced || coarseOnly) return undefined;

    const moveX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const moveY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * strength;
      const dy = (e.clientY - (r.top + r.height / 2)) * strength;
      moveX(Math.max(-maxOffset, Math.min(maxOffset, dx)));
      moveY(Math.max(-maxOffset, Math.min(maxOffset, dy)));
    };

    const onLeave = () => {
      moveX(0);
      moveY(0);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, [strength, maxOffset]);

  return (
    <span ref={wrapRef} className={`inline-flex will-change-transform ${className}`}>
      {children}
    </span>
  );
}
