import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';
import { isPointerDirectlyOver, subscribeScrollSync } from '../lib/pointerState.js';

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
    let active = false;

    const applyAt = (clientX, clientY) => {
      const r = el.getBoundingClientRect();
      const dx = (clientX - (r.left + r.width / 2)) * strength;
      const dy = (clientY - (r.top + r.height / 2)) * strength;
      moveX(Math.max(-maxOffset, Math.min(maxOffset, dx)));
      moveY(Math.max(-maxOffset, Math.min(maxOffset, dy)));
      active = true;
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      applyAt(e.clientX, e.clientY);
    };

    const onLeave = () => {
      active = false;
      moveX(0);
      moveY(0);
    };

    const unsubscribeSync = subscribeScrollSync((p) => {
      if (!p.active || !isPointerDirectlyOver(el, p.x, p.y)) {
        if (active) onLeave();
        return;
      }
      applyAt(p.x, p.y);
    });

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      unsubscribeSync();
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
