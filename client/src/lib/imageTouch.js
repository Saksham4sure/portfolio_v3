import { isPointerDirectlyOver, subscribeScrollSync } from './pointerState.js';

/**
 * Binds unified mouse hover + mobile touch pulse interactions to an image container.
 * Uses CSS `touch-pan-y` on the element so vertical page scrolling stays uninterrupted.
 * Writes `--touch-x`, `--touch-y`, and `data-touch-active` directly to the DOM (zero React re-renders)
 * so CSS fallbacks also respond to touch when WebGL is unavailable.
 */
export function bindImagePointer(el, { onActivate, onDeactivate, decayMs = 1050 } = {}) {
  if (!el) return () => {};

  let touching = false;
  let decayTimer = 0;

  const clearDecay = () => {
    if (decayTimer) {
      window.clearTimeout(decayTimer);
      decayTimer = 0;
    }
  };

  const getNorm = (e) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return {
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    };
  };

  const setTouchVars = (nx, ny) => {
    el.style.setProperty('--touch-x', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--touch-y', `${(ny * 100).toFixed(1)}%`);
  };

  const scheduleRelease = () => {
    clearDecay();
    decayTimer = window.setTimeout(() => {
      decayTimer = 0;
      delete el.dataset.touchActive;
      onDeactivate?.(true);
    }, decayMs);
  };

  const onDown = (e) => {
    if (e.pointerType === 'mouse') return;
    const pt = getNorm(e);
    if (!pt) return;
    touching = true;
    clearDecay();
    el.dataset.touchActive = 'true';
    setTouchVars(pt.x, pt.y);
    onActivate?.(pt.x, pt.y, true);
  };

  let mouseHovering = false;

  const onMove = (e) => {
    const isTouch = Boolean(e.pointerType && e.pointerType !== 'mouse');
    if (isTouch && !touching) return;
    const pt = getNorm(e);
    if (!pt) return;
    if (isTouch) {
      clearDecay();
      el.dataset.touchActive = 'true';
      setTouchVars(pt.x, pt.y);
    } else {
      mouseHovering = true;
    }
    onActivate?.(pt.x, pt.y, isTouch);
  };

  const onUpOrCancel = (e) => {
    if (e.pointerType === 'mouse' || !touching) return;
    touching = false;
    scheduleRelease();
  };

  const onLeave = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mouseHovering = false;
    onDeactivate?.(false);
  };

  const unsubscribeSync = subscribeScrollSync((p) => {
    if (touching) return;
    if (!p.active || !isPointerDirectlyOver(el, p.x, p.y)) {
      if (mouseHovering) {
        mouseHovering = false;
        onDeactivate?.(false);
      }
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    mouseHovering = true;
    onActivate?.(
      Math.max(0, Math.min(1, (p.x - r.left) / r.width)),
      Math.max(0, Math.min(1, (p.y - r.top) / r.height)),
      false
    );
  });

  el.addEventListener('pointerdown', onDown, { passive: true });
  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerup', onUpOrCancel, { passive: true });
  el.addEventListener('pointercancel', onUpOrCancel, { passive: true });
  el.addEventListener('pointerleave', onLeave);

  return () => {
    clearDecay();
    unsubscribeSync();
    delete el.dataset.touchActive;
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUpOrCancel);
    el.removeEventListener('pointercancel', onUpOrCancel);
    el.removeEventListener('pointerleave', onLeave);
  };
}
