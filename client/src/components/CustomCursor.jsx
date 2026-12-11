import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [role="button"], [data-cursor="pointer"]';

/**
 * Awwwards-style dual-layer cursor: responsive inner dot + smooth trailing outer ring.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseOnly =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    if (reducedMotion.matches || coarseOnly) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.34, ease: 'power3.out' });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.34, ease: 'power3.out' });

    let visible = false;
    let isInteractive = false;

    const show = () => {
      if (visible) return;
      visible = true;
      gsap.to([dot, ring], { opacity: 1, duration: 0.14, ease: 'power2.out', overwrite: 'auto' });
    };

    const hide = (duration = 0.12) => {
      if (!visible) return;
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration, ease: 'power2.out', overwrite: 'auto' });
    };

    const setInteractiveState = (next) => {
      if (next === isInteractive) return;
      isInteractive = next;
      if (next) {
        gsap.to(ring, {
          scale: 1.55,
          borderColor: 'rgba(161, 70, 54, 0.85)',
          backgroundColor: 'rgba(161, 70, 54, 0.1)',
          duration: 0.28,
          ease: 'power3.out',
        });
        gsap.to(dot, {
          scale: 0.75,
          backgroundColor: '#A14636',
          duration: 0.22,
          ease: 'power3.out',
        });
      } else {
        gsap.to(ring, {
          scale: 1,
          borderColor: 'rgba(203, 199, 193, 0.45)',
          backgroundColor: 'rgba(0, 0, 0, 0)',
          duration: 0.28,
          ease: 'power3.out',
        });
        gsap.to(dot, {
          scale: 1,
          backgroundColor: '#CBC7C1',
          duration: 0.22,
          ease: 'power3.out',
        });
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        document.documentElement.classList.remove('has-custom-cursor');
        hide();
        return;
      }
      if (e.clientX === 0 && e.clientY === 0) return;
      document.documentElement.classList.add('has-custom-cursor');
      if (!visible) {
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
      }
      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveRingX(e.clientX);
      moveRingY(e.clientY);

      // Hide circle-dot cursor whenever a TechText character selection frame takes over
      const hiddenBySelection = Boolean(
        (e.target instanceof Element && e.target.closest('[data-cursor="hidden"]')) ||
          document.querySelector('[data-tech-text][data-cursor="hidden"]')
      );
      if (hiddenBySelection) {
        hide(0.08);
        return;
      }

      show();
      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE_SELECTOR) : null;
      setInteractiveState(Boolean(target));
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!visible || document.querySelector('[data-tech-text][data-cursor="hidden"]')) {
        hide(0.06);
        return;
      }
      gsap.to(ring, { scale: isInteractive ? 1.25 : 0.82, duration: 0.14, ease: 'power2.out' });
      gsap.to(dot, { scale: 1.3, duration: 0.14, ease: 'power2.out' });
    };

    const onPointerUp = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (document.querySelector('[data-tech-text][data-cursor="hidden"]')) {
        hide(0.06);
        return;
      }
      show();
      gsap.to(ring, { scale: isInteractive ? 1.55 : 1, duration: 0.22, ease: 'power3.out' });
      gsap.to(dot, { scale: isInteractive ? 0.75 : 1, duration: 0.22, ease: 'power3.out' });
    };

    const onMouseLeaveWindow = (e) => {
      if (!e.relatedTarget && !e.toElement) hide();
    };

    const onBlur = () => hide();

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseout', onMouseLeaveWindow);
    window.addEventListener('blur', onBlur);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseout', onMouseLeaveWindow);
      window.removeEventListener('blur', onBlur);
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-[#CBC7C1]/45 opacity-0 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#CBC7C1] opacity-0 will-change-transform"
      />
    </div>
  );
}
