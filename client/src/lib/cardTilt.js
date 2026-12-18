import { gsap } from './gsap.js';

/**
 * Sums 2D rotation (in radians) and scale across an element's ancestor CSS transforms.
 */
export function getCumulativeTransform2D(el) {
  let angle = 0;
  let scaleX = 1;
  let scaleY = 1;
  let node = el;
  while (node && node !== document.body && node !== document.documentElement) {
    const tag = node.tagName;
    if (tag === 'SECTION' || tag === 'MAIN') break;
    const tf = getComputedStyle(node).transform;
    if (tf && tf !== 'none') {
      const m = new DOMMatrixReadOnly(tf);
      angle += Math.atan2(m.b, m.a);
      scaleX *= Math.hypot(m.a, m.b) || 1;
      scaleY *= Math.hypot(m.c, m.d) || 1;
    }
    node = node.parentElement;
  }
  return { angle, scaleX, scaleY };
}

/**
 * Maps viewport pointer coordinates into an element's unrotated local space.
 */
export function getLocalPoint(el, clientX, clientY) {
  const rect = el.getBoundingClientRect();
  const w = el.offsetWidth || rect.width;
  const h = el.offsetHeight || rect.height;
  const { angle, scaleX, scaleY } = getCumulativeTransform2D(el);

  if (Math.abs(angle) < 1e-4 && Math.abs(scaleX - 1) < 1e-3 && Math.abs(scaleY - 1) < 1e-3) {
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      w,
      h,
    };
  }

  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);

  return {
    x: w * 0.5 + (dx * cos - dy * sin) / scaleX,
    y: h * 0.5 + (dx * sin + dy * cos) / scaleY,
    w,
    h,
  };
}

/**
 * Applies hero-style 3D stage tilt, inner layer parallax, and specular sheen on pointer move.
 */
export function applyCardTilt({
  stage,
  inner,
  sheen,
  clientX,
  clientY,
  sheenColor = 'rgba(255,245,238,0.16)',
  sheenRadius = 220,
  duration = 0.55,
  innerDuration = 0.65,
  maxTilt = 9,
  innerOffset = 10,
  innerScale = 1.06,
}) {
  if (!stage) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const { x, y, w, h } = getLocalPoint(stage, clientX, clientY);
  if (w <= 0 || h <= 0) return;

  const nx = Math.max(-0.5, Math.min(0.5, x / w - 0.5));
  const ny = Math.max(-0.5, Math.min(0.5, y / h - 0.5));

  if (maxTilt > 0) {
    gsap.to(stage, {
      rotateX: -ny * maxTilt,
      rotateY: nx * maxTilt,
      transformPerspective: 900,
      duration,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }
  if (inner && (innerOffset > 0 || innerScale !== 1)) {
    gsap.to(inner, {
      x: -nx * innerOffset,
      y: -ny * innerOffset,
      scale: innerScale,
      duration: innerDuration,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }

  if (sheen) {
    sheen.style.background = `radial-gradient(${sheenRadius}px circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, ${sheenColor}, transparent 65%)`;
  }
}

/**
 * Smoothly resets 3D stage tilt and inner parallax layer back to rest.
 */
export function resetCardTilt(stage, inner, duration = 0.6, innerDuration = 0.65) {
  if (stage) {
    gsap.to(stage, {
      rotateX: 0,
      rotateY: 0,
      duration,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }
  if (inner) {
    gsap.to(inner, {
      x: 0,
      y: 0,
      scale: 1,
      duration: innerDuration,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }
}
