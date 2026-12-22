import { ARCHIVE_EASES, gsap, ScrollTrigger, SplitText } from './gsap.js';

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Direct 1:1 scrubbed trigger — Lenis already provides smooth scroll easing,
 * so `scrub: true` prevents double-easing lag while staying razor-locked to scroll.
 */
function makeScrub(trigger, { start = 'top 94%', end = 'top 46%', scrub = true } = {}) {
  return {
    trigger,
    start,
    end,
    scrub,
    invalidateOnRefresh: true,
  };
}

function makeToggle(trigger, { start = 'top 90%', end = 'bottom 6%' } = {}) {
  return {
    trigger,
    start,
    end,
    toggleActions: 'play reverse play reverse',
    invalidateOnRefresh: true,
  };
}

function attachSplitCleanup(split, state) {
  return () => {
    state.tl?.kill?.();
    state.tween?.kill?.();
    try {
      split?.revert?.();
    } catch {
      // Safe guard if node was detached during navigation
    }
  };
}

/**
 * Editorial Line Reveal — splits into descender-safe masked lines only (zero word/char DOM bloat).
 * Works either scrubbed directly to scroll progress (`scrub: true`) or as a crisp
 * reversible transition (`mode: 'toggle'`). Only animates transform + opacity.
 */
export function animateLineMask(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    start = 'top 94%',
    end = 'top 48%',
    scrub = true,
    mode = 'scrub',
    trigger = el,
    yPercent = 105,
    xPercent = 0,
    duration = 0.68,
    stagger = 0.06,
    ease = ARCHIVE_EASES.editorial,
    fromOpacity = 0.15,
  } = options;

  const state = { tl: null, tween: null };
  let split;

  try {
    split = SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'type-reveal-line',
      deepSlice: true,
      autoSplit: true,
      aria: 'auto',
      onSplit(self) {
        if (!self.lines?.length) return undefined;

        self.masks?.forEach((mask) => {
          mask.classList.add('type-reveal-mask');
        });

        state.tl?.kill();
        state.tween?.kill();

        if (mode === 'toggle') {
          state.tween = gsap.fromTo(
            self.lines,
            { yPercent, xPercent, opacity: fromOpacity },
            {
              yPercent: 0,
              xPercent: 0,
              opacity: 1,
              duration,
              stagger,
              ease,
              scrollTrigger: makeToggle(trigger, { start }),
            }
          );
          return state.tween;
        }

        const count = self.lines.length;
        const tl = gsap.timeline({
          scrollTrigger: makeScrub(trigger, { start, end, scrub }),
        });
        gsap.set(self.lines, { yPercent, xPercent, opacity: fromOpacity });
        self.lines.forEach((line, i) => {
          const pos = count > 1 ? (i / (count - 1)) * 0.35 : 0;
          tl.fromTo(
            line,
            { yPercent, xPercent, opacity: fromOpacity },
            {
              yPercent: 0,
              xPercent: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'none',
              immediateRender: false,
            },
            pos
          );
        });
        state.tl = tl;
        return tl;
      },
    });
  } catch {
    return () => {};
  }

  return attachSplitCleanup(split, state);
}

/**
 * Continuous Transform — compositor-only transform/opacity motion locked 1:1 to scroll.
 * Zero layout-thrashing properties (no letterSpacing, no blur filters).
 */
export function animateContinuous(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    trigger = el,
    start = 'top bottom',
    end = 'bottom top',
    scrub = true,
    from = {},
    to = {},
  } = options;

  const tween = gsap.fromTo(el, from, {
    ...to,
    ease: 'none',
    scrollTrigger: makeScrub(trigger, { start, end, scrub }),
  });

  return () => tween.kill();
}

/**
 * Directional Clip Reveal — crisp clipping boundary reveal (scrubbed or reversible).
 */
export function animateClipReveal(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    trigger = el,
    start = 'top 94%',
    end = 'top 56%',
    scrub = true,
    mode = 'scrub',
    direction = 'left',
    duration = 0.56,
    fromOpacity = 0.3,
  } = options;

  const fromClip =
    direction === 'right'
      ? 'inset(0% 0% 0% 100%)'
      : direction === 'up'
        ? 'inset(100% 0% 0% 0%)'
        : direction === 'down'
          ? 'inset(0% 0% 100% 0%)'
          : 'inset(0% 100% 0% 0%)';

  const toVars = {
    clipPath: 'inset(0% 0% 0% 0%)',
    opacity: 1,
  };

  if (mode === 'toggle') {
    toVars.duration = duration;
    toVars.ease = ARCHIVE_EASES.editorial;
    toVars.scrollTrigger = makeToggle(trigger, { start });
  } else {
    toVars.ease = 'none';
    toVars.scrollTrigger = makeScrub(trigger, { start, end, scrub });
  }

  const tween = gsap.fromTo(el, { clipPath: fromClip, opacity: fromOpacity }, toVars);
  return () => tween.kill();
}

/**
 * Subtle Settle — restrained reversible opacity + vertical shift for body/labels
 * where splitting into extra DOM nodes adds zero visual value.
 */
export function animateSettle(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    trigger = el,
    start = 'top 92%',
    end = 'top 58%',
    scrub = true,
    mode = 'toggle',
    y = 14,
    x = 0,
    duration = 0.58,
    fromOpacity = 0.18,
  } = options;

  const toVars = { y: 0, x: 0, opacity: 1 };
  if (mode === 'scrub') {
    toVars.ease = 'none';
    toVars.scrollTrigger = makeScrub(trigger, { start, end, scrub });
  } else {
    toVars.duration = duration;
    toVars.ease = ARCHIVE_EASES.editorial;
    toVars.scrollTrigger = makeToggle(trigger, { start });
  }

  const tween = gsap.fromTo(el, { y, x, opacity: fromOpacity }, toVars);
  return () => tween.kill();
}

export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return;
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
