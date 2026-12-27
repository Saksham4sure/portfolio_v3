import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [role="button"], [data-cursor="pointer"], [data-cursor-label]';

/**
 * Dual-layer circular editorial cursor.
 * - Uses mix-blend-difference in dot/ring modes so it automatically stays crisp
 *   on obsidian (#090909), burnt-orange (#C46B42), and chalk-paper (#E9E5DD) surfaces.
 * - Morphs into a solid circular burnt-orange badge for contextual hover labels.
 * - Automatically disabled on touch devices and prefers-reduced-motion.
 */
export default function CustomCursor() {
  const layerRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseOnly =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    if (reduced.matches || coarseOnly) return undefined;

    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!layer || !dot || !ring || !labelEl) return undefined;

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.07, ease: 'power3.out' });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.07, ease: 'power3.out' });
    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });

    let visible = false;
    let currentInteractive = false;
    let currentLabel = '';
    let currentHidden = false;
    let lastX = -100;
    let lastY = -100;

    const evaluateTarget = (target) => {
      const hidden = Boolean(target?.closest('[data-cursor="hidden"]'));
      if (hidden) {
        if (!currentHidden) {
          currentHidden = true;
          currentInteractive = false;
          currentLabel = '';
          gsap.to(labelEl, { opacity: 0, scale: 0.85, duration: 0.12, overwrite: 'auto' });
          gsap.to([dot, ring], { opacity: 0, duration: 0.14, overwrite: 'auto' });
        }
        return;
      }

      if (currentHidden) {
        currentHidden = false;
        gsap.to(dot, { opacity: 1, scale: 1, duration: 0.16, overwrite: 'auto' });
        gsap.to(ring, { opacity: 1, scale: 1, duration: 0.18, overwrite: 'auto' });
      }

      const labeledEl = target?.closest('[data-cursor-label]');
      const label = labeledEl?.getAttribute('data-cursor-label') || '';
      const isTextField = Boolean(target?.closest('input, textarea, select'));
      const interactive = !isTextField && Boolean(target?.closest(INTERACTIVE_SELECTOR));

      if (isTextField) {
        setCursorState(false, '');
        gsap.to(dot, { opacity: 0.4, duration: 0.15, overwrite: 'auto' });
        gsap.to(ring, { opacity: 0.25, scale: 0.65, duration: 0.15, overwrite: 'auto' });
        return;
      }

      gsap.to(ring, { opacity: 1, duration: 0.15 });
      setCursorState(interactive, label);
    };

    const setCursorState = (interactive, label) => {
      if (interactive === currentInteractive && label === currentLabel) return;
      currentInteractive = interactive;
      currentLabel = label;

      if (label) {
        layer.style.mixBlendMode = 'normal';
        labelEl.textContent = label;
        const circleSize = Math.max(72, Math.min(112, label.length * 8 + 26));
        gsap.to(ring, {
          width: circleSize,
          height: circleSize,
          borderRadius: '9999px',
          borderColor: '#C46B42',
          backgroundColor: 'rgba(196, 107, 66, 0.96)',
          scale: 1,
          duration: 0.3,
          ease: 'expo.out',
          overwrite: 'auto',
        });
        gsap.to(labelEl, {
          opacity: 1,
          scale: 1,
          duration: 0.2,
          overwrite: 'auto',
        });
        gsap.to(dot, { opacity: 0, scale: 0.2, duration: 0.14, overwrite: 'auto' });
      } else if (interactive) {
        layer.style.mixBlendMode = 'difference';
        gsap.to(labelEl, { opacity: 0, scale: 0.85, duration: 0.12, overwrite: 'auto' });
        gsap.to(ring, {
          width: 48,
          height: 48,
          borderRadius: '9999px',
          borderColor: 'rgba(255, 255, 255, 0.95)',
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          scale: 1,
          duration: 0.26,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(dot, {
          opacity: 1,
          scale: 0.72,
          backgroundColor: '#FFFFFF',
          duration: 0.18,
          overwrite: 'auto',
        });
      } else {
        layer.style.mixBlendMode = 'difference';
        gsap.to(labelEl, { opacity: 0, scale: 0.85, duration: 0.12, overwrite: 'auto' });
        gsap.to(ring, {
          width: 30,
          height: 30,
          borderRadius: '9999px',
          borderColor: 'rgba(255, 255, 255, 0.68)',
          backgroundColor: 'rgba(0, 0, 0, 0)',
          scale: 1,
          duration: 0.26,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(dot, {
          opacity: 1,
          scale: 1,
          backgroundColor: '#FFFFFF',
          duration: 0.18,
          overwrite: 'auto',
        });
      }
    };

    const hideAll = () => {
      visible = false;
      currentInteractive = false;
      currentLabel = '';
      currentHidden = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.16, overwrite: 'auto' });
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        document.documentElement.classList.remove('has-custom-cursor');
        hideAll();
        return;
      }
      if (e.clientX === 0 && e.clientY === 0) return;
      document.documentElement.classList.add('has-custom-cursor');

      if (!visible) {
        visible = true;
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
        gsap.to([dot, ring], { opacity: 1, duration: 0.18, overwrite: 'auto' });
      }
      lastX = e.clientX;
      lastY = e.clientY;
      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveRingX(e.clientX);
      moveRingY(e.clientY);

      const target = e.target instanceof Element ? e.target : null;
      evaluateTarget(target);
    };

    let syncRaf = 0;
    const onScrollSync = () => {
      if (!visible || lastX < 0 || lastY < 0 || syncRaf) return;
      syncRaf = requestAnimationFrame(() => {
        syncRaf = 0;
        if (!visible || lastX < 0 || lastY < 0) return;
        const el = document.elementFromPoint(lastX, lastY);
        evaluateTarget(el instanceof Element ? el : null);
      });
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      gsap.to(ring, { scale: 0.88, duration: 0.12, ease: 'power2.out' });
    };

    const onPointerUp = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      gsap.to(ring, { scale: 1, duration: 0.2, ease: 'power3.out' });
    };

    const onMouseOut = (e) => {
      if (!e.relatedTarget && !e.toElement) hideAll();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScrollSync, { passive: true });
    window.addEventListener('resize', onScrollSync, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseout', onMouseOut);
    window.addEventListener('blur', hideAll);

    return () => {
      if (syncRaf) cancelAnimationFrame(syncRaf);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScrollSync);
      window.removeEventListener('resize', onScrollSync);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('blur', hideAll);
      gsap.killTweensOf([dot, ring, labelEl]);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      style={{ mixBlendMode: 'difference' }}
      className="pointer-events-none fixed inset-0 z-[9998] hidden md:block"
    >
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-white/70 opacity-0 will-change-transform"
      >
        <span
          ref={labelRef}
          className="px-2 text-center font-mono text-[9.5px] font-semibold leading-none tracking-[0.14em] text-[#090909] uppercase opacity-0"
        />
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-white opacity-0 will-change-transform"
      />
    </div>
  );
}
