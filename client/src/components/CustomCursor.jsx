import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';
import { hasAnySelection } from '../lib/selectionRegistry.js';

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

    let dotVisible = false;
    let ringVisible = false;
    let isInteractive = false;
    let isSelectionActive = false;

    const showCursor = (selectionActive = false) => {
      // Never hide the center dot while pointer is active on page
      dotVisible = true;
      gsap.killTweensOf(dot, 'opacity');
      gsap.set(dot, { opacity: 1 });

      if (selectionActive !== isSelectionActive) {
        isSelectionActive = selectionActive;
        gsap.to(dot, {
          scale: selectionActive ? 1.25 : isInteractive ? 0.65 : 1,
          backgroundColor: selectionActive ? '#FFFFFF' : isInteractive ? '#DC6C57' : '#F2EFE9',
          boxShadow: selectionActive
            ? '0 0 0 1.5px rgba(20, 21, 23, 0.9)'
            : '0 0 0 0px rgba(0, 0, 0, 0)',
          duration: 0.16,
          ease: 'power2.out',
        });
      }

      if (selectionActive) {
        if (ringVisible) {
          ringVisible = false;
          // Morph circle ring outward toward rectangle before handing off to selection frame
          gsap.to(ring, {
            opacity: 0,
            scale: 1.25,
            borderRadius: '2px',
            duration: 0.11,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
      } else if (!ringVisible) {
        ringVisible = true;
        gsap.to(ring, {
          opacity: 1,
          scale: isInteractive ? 0.46 : 1,
          borderWidth: isInteractive ? 2 : 1,
          borderRadius: '9999px',
          duration: 0.18,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    };

    const hideAll = () => {
      if (!dotVisible && !ringVisible) return;
      dotVisible = false;
      ringVisible = false;
      isSelectionActive = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.16, ease: 'power2.out', overwrite: 'auto' });
    };

    const setInteractiveState = (next) => {
      if (next === isInteractive) return;
      isInteractive = next;
      if (isSelectionActive) return;
      if (next) {
        if (ringVisible) {
          gsap.to(ring, {
            scale: 0.46,
            borderWidth: 2,
            borderColor: 'rgba(220, 108, 87, 0.95)',
            backgroundColor: 'rgba(220, 108, 87, 0.1)',
            duration: 0.24,
            ease: 'power3.out',
          });
        }
        gsap.to(dot, {
          scale: 0.65,
          backgroundColor: '#DC6C57',
          duration: 0.2,
          ease: 'power3.out',
        });
      } else {
        if (ringVisible) {
          gsap.to(ring, {
            scale: 1,
            borderWidth: 1,
            borderColor: 'rgba(242, 239, 233, 0.55)',
            backgroundColor: 'rgba(0, 0, 0, 0)',
            duration: 0.24,
            ease: 'power3.out',
          });
        }
        gsap.to(dot, {
          scale: 1,
          backgroundColor: '#F2EFE9',
          duration: 0.2,
          ease: 'power3.out',
        });
      }
    };

    const hasSelectionTarget = (e) =>
      hasAnySelection() ||
      Boolean(e?.target instanceof Element && e.target.closest('[data-cursor="selection"]'));

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        document.documentElement.classList.remove('has-custom-cursor');
        hideAll();
        return;
      }
      if (e.clientX === 0 && e.clientY === 0) return;
      document.documentElement.classList.add('has-custom-cursor');
      if (!dotVisible) {
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
      }
      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveRingX(e.clientX);
      moveRingY(e.clientY);

      const selectionActive = hasSelectionTarget(e);
      showCursor(selectionActive);
      if (selectionActive) {
        setInteractiveState(false);
        return;
      }

      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE_SELECTOR) : null;
      setInteractiveState(Boolean(target));
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const selectionActive = hasSelectionTarget(e);
      showCursor(selectionActive);
      if (ringVisible) {
        gsap.to(ring, { scale: isInteractive ? 0.34 : 0.82, duration: 0.14, ease: 'power2.out' });
      }
      gsap.to(dot, { scale: isInteractive ? 0.5 : 1.35, duration: 0.14, ease: 'power2.out' });
    };

    const onPointerUp = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const selectionActive = hasSelectionTarget(e);
      showCursor(selectionActive);
      if (ringVisible) {
        gsap.to(ring, { scale: isInteractive ? 0.46 : 1, duration: 0.22, ease: 'power3.out' });
      }
      gsap.to(dot, {
        scale: selectionActive ? 1.25 : isInteractive ? 0.65 : 1,
        duration: 0.22,
        ease: 'power3.out',
      });
    };

    const onMouseLeaveWindow = (e) => {
      if (!e.relatedTarget && !e.toElement) hideAll();
    };

    const onBlur = () => hideAll();
    const onVisibilityChange = () => {
      if (document.hidden) hideAll();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseout', onMouseLeaveWindow);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseout', onMouseLeaveWindow);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-[#F2EFE9]/55 opacity-0 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#F2EFE9] opacity-0 will-change-transform"
      />
    </div>
  );
}
