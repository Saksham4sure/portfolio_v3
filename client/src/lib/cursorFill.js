import { gsap } from './gsap.js';

export function getCursorCircleMetrics(containerEl, event) {
  if (!containerEl) return { x: 0, y: 0, size: 120 };
  const rect = containerEl.getBoundingClientRect();
  const hasCoords = typeof event?.clientX === 'number' && typeof event?.clientY === 'number';
  const x = hasCoords ? event.clientX - rect.left : rect.width / 2;
  const y = hasCoords ? event.clientY - rect.top : rect.height / 2;
  const maxDist = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
  return { x, y, size: maxDist * 2.15 };
}

export function animateCursorFill(containerEl, fillEl, event, isEnter) {
  if (!fillEl) return;
  const { x, y, size } = getCursorCircleMetrics(containerEl, event);
  gsap.killTweensOf(fillEl);
  gsap.set(fillEl, {
    left: x,
    top: y,
    width: size,
    height: size,
    xPercent: -50,
    yPercent: -50,
  });

  if (isEnter) {
    gsap.fromTo(fillEl, { scale: 0 }, { scale: 1, duration: 0.46, ease: 'power3.out' });
  } else {
    gsap.to(fillEl, { scale: 0, duration: 0.38, ease: 'power3.out' });
  }
}
