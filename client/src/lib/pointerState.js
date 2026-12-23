/**
 * Passive, framework-agnostic global mouse pointer state + single rAF-batched
 * scroll/resize sync dispatcher. Lets hover and pointer-following effects react
 * immediately when the page scrolls underneath a stationary cursor — without
 * React state updates, duplicate loops, or changing component architecture.
 */
const pointer = {
  x: -9999,
  y: -9999,
  active: false,
};

const syncSubscribers = new Set();
let initialized = false;
let syncRaf = 0;

function flushSync() {
  syncRaf = 0;
  if (!pointer.active) return;
  syncSubscribers.forEach((fn) => fn(pointer));
}

function scheduleSync() {
  if (!syncRaf && syncSubscribers.size > 0 && pointer.active) {
    syncRaf = requestAnimationFrame(flushSync);
  }
}

function ensureInit() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const onPointerMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') {
      pointer.active = false;
      return;
    }
    if (e.clientX === 0 && e.clientY === 0 && !pointer.active) return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };

  const onMouseOut = (e) => {
    if (!e.relatedTarget && !e.toElement) {
      pointer.active = false;
      syncSubscribers.forEach((fn) => fn(pointer));
    }
  };

  const onBlur = () => {
    pointer.active = false;
    syncSubscribers.forEach((fn) => fn(pointer));
  };

  window.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });
  document.addEventListener('mouseout', onMouseOut);
  window.addEventListener('blur', onBlur);
}

export function getPointer() {
  ensureInit();
  return pointer;
}

/**
 * Returns true when (px, py) sits visibly inside `el` and is not blocked by
 * an overlay such as a fullscreen drawer or modal dialog.
 */
export function isPointerDirectlyOver(el, px, py) {
  if (!el || !pointer.active || typeof document === 'undefined') return false;
  const r = el.getBoundingClientRect();
  if (px < r.left || px > r.right || py < r.top || py > r.bottom) return false;
  const topEl = document.elementFromPoint(px, py);
  return Boolean(topEl && el.contains(topEl));
}

export function subscribeScrollSync(callback) {
  ensureInit();
  syncSubscribers.add(callback);
  return () => {
    syncSubscribers.delete(callback);
    if (syncSubscribers.size === 0 && syncRaf) {
      cancelAnimationFrame(syncRaf);
      syncRaf = 0;
    }
  };
}
