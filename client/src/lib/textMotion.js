import { gsap, ScrollTrigger, SplitText } from './gsap.js';

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function makeScrub(trigger, { start = 'top 92%', end = 'top 48%', scrub = 0.3 } = {}) {
  return {
    trigger,
    start,
    end,
    scrub,
    invalidateOnRefresh: true,
  };
}

function makeToggle(trigger, { start = 'top 88%', end = 'bottom 6%' } = {}) {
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
 * Masked Line Reveal — splits headings or paragraphs into individual lines inside
 * descender-safe overflow-hidden wrappers and glides each line upward from ~100%
 * to 0% with subtle opacity and smooth power3.out / expo.out easing.
 * Always reversible (no `once: true`).
 */
export function animateLineMask(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    start = 'top 92%',
    end = 'top 54%',
    scrub = 0.45,
    mode = 'scrub',
    immediate = false,
    trigger = el,
    yPercent = 98,
    duration = 0.85,
    stagger = 0.075,
    delay = 0,
    ease = 'power3.out',
    fromOpacity = 0.08,
  } = options;

  const state = { tl: null, tween: null };
  let split;

  try {
    split = SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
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

        if (immediate) {
          state.tween = gsap.fromTo(
            self.lines,
            { yPercent, opacity: fromOpacity },
            {
              yPercent: 0,
              opacity: 1,
              duration,
              stagger,
              delay,
              ease,
            }
          );
          return state.tween;
        }

        if (mode === 'scrub') {
          const count = self.lines.length;
          const startOp = fromOpacity;
          const tl = gsap.timeline({
            scrollTrigger: makeScrub(trigger, { start, end, scrub }),
          });
          gsap.set(self.lines, { yPercent, opacity: startOp });
          self.lines.forEach((line, i) => {
            const pos = count > 1 ? (i / (count - 1)) * 0.34 : 0;
            tl.fromTo(
              line,
              { yPercent, opacity: startOp },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.66,
                ease: 'power2.out',
                immediateRender: false,
              },
              pos
            );
          });
          state.tl = tl;
          return tl;
        }

        state.tween = gsap.fromTo(
          self.lines,
          { yPercent, opacity: fromOpacity },
          {
            yPercent: 0,
            opacity: 1,
            duration,
            stagger,
            delay,
            ease,
            scrollTrigger: makeToggle(trigger, { start, end }),
          }
        );
        return state.tween;
      },
    });
  } catch {
    return () => {};
  }

  return attachSplitCleanup(split, state);
}

/**
 * Masked Word Reveal — smooth word-by-word masked emergence for prominent
 * project titles and display callouts (never per-character).
 * Always reversible (no `once: true`).
 */
export function animateWordMask(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    start = 'top 92%',
    end = 'top 52%',
    scrub = 0.45,
    mode = 'scrub',
    immediate = false,
    trigger = el,
    yPercent = 104,
    duration = 0.92,
    stagger = 0.075,
    delay = 0,
    ease = 'expo.out',
    fromOpacity = 0.08,
    maxWords = 10,
  } = options;

  const wordCount = (el.textContent || '').trim().split(/\s+/).filter(Boolean).length;
  if (wordCount > maxWords) {
    return animateLineMask(el, {
      start,
      end,
      scrub,
      mode,
      immediate,
      trigger,
      yPercent,
      duration,
      stagger: 0.075,
      delay,
      ease,
      fromOpacity,
    });
  }

  const state = { tl: null, tween: null };
  let split;

  try {
    split = SplitText.create(el, {
      type: 'words',
      mask: 'words',
      deepSlice: true,
      autoSplit: true,
      aria: 'auto',
      onSplit(self) {
        if (!self.words?.length) return undefined;

        self.masks?.forEach((mask) => {
          mask.classList.add('type-reveal-mask');
        });

        state.tl?.kill();
        state.tween?.kill();

        if (immediate) {
          state.tween = gsap.fromTo(
            self.words,
            { yPercent, opacity: fromOpacity },
            {
              yPercent: 0,
              opacity: 1,
              duration,
              stagger,
              delay,
              ease,
            }
          );
          return state.tween;
        }

        if (mode === 'scrub') {
          const count = self.words.length;
          const tl = gsap.timeline({
            scrollTrigger: makeScrub(trigger, { start, end, scrub }),
          });
          gsap.set(self.words, { yPercent, opacity: fromOpacity });
          self.words.forEach((word, i) => {
            const pos = count > 1 ? (i / (count - 1)) * 0.35 : 0;
            tl.fromTo(
              word,
              { yPercent, opacity: fromOpacity },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.65,
                ease: 'power2.out',
                immediateRender: false,
              },
              pos
            );
          });
          state.tl = tl;
          return tl;
        }

        state.tween = gsap.fromTo(
          self.words,
          { yPercent, opacity: fromOpacity },
          {
            yPercent: 0,
            opacity: 1,
            duration,
            stagger,
            delay,
            ease,
            scrollTrigger: makeToggle(trigger, { start, end }),
          }
        );
        return state.tween;
      },
    });
  } catch {
    return () => {};
  }

  return attachSplitCleanup(split, state);
}

/**
 * Split-Character Masked Reveal (supports reversible `toggle` or `scrub`).
 * Wraps each character in a descender-safe overflow-hidden mask and glides
 * characters upward in sequence — always reversible (never `once: true`).
 */
export function animateCharMask(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    start = 'top 92%',
    end = 'top 48%',
    scrub = 0.4,
    mode = 'scrub',
    immediate = false,
    trigger = el,
    yPercent = 108,
    duration = 0.85,
    stagger = 0.032,
    delay = 0,
    ease = 'expo.out',
    fromOpacity = 0.08,
    staggerSpan = 0.48,
  } = options;

  const state = { tl: null, tween: null };
  let split;

  try {
    split = SplitText.create(el, {
      type: 'words,chars',
      mask: 'chars',
      deepSlice: true,
      smartWrap: true,
      autoSplit: true,
      aria: 'auto',
      onSplit(self) {
        if (!self.chars?.length) return undefined;

        self.masks?.forEach((mask) => {
          mask.classList.add('type-reveal-mask');
        });

        state.tl?.kill();
        state.tween?.kill();

        if (immediate) {
          state.tween = gsap.fromTo(
            self.chars,
            { yPercent, opacity: fromOpacity },
            {
              yPercent: 0,
              opacity: 1,
              duration,
              stagger,
              delay,
              ease,
            }
          );
          return state.tween;
        }

        if (mode === 'toggle') {
          state.tween = gsap.fromTo(
            self.chars,
            { yPercent, opacity: fromOpacity },
            {
              yPercent: 0,
              opacity: 1,
              duration,
              stagger,
              delay,
              ease,
              scrollTrigger: makeToggle(trigger, { start, end }),
            }
          );
          return state.tween;
        }

        const count = self.chars.length;
        const dur = Math.max(0.36, 1 - staggerSpan);
        const tl = gsap.timeline({
          scrollTrigger: makeScrub(trigger, { start, end, scrub }),
        });
        gsap.set(self.chars, { yPercent, opacity: fromOpacity });
        self.chars.forEach((ch, i) => {
          const pos = count > 1 ? (i / (count - 1)) * staggerSpan : 0;
          tl.fromTo(
            ch,
            { yPercent, opacity: fromOpacity },
            {
              yPercent: 0,
              opacity: 1,
              duration: dur,
              ease: 'power2.out',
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
 * Directional 3D Character Flip (scrubbed to scroll progress).
 * Splits text into characters with perspective and flips each glyph smoothly
 * upright along the X axis in a sequential wave — reversible in both directions.
 */
export function animateCharFlip(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    start = 'top 92%',
    end = 'top 42%',
    scrub = 0.35,
    trigger = el,
    direction = 'up',
    fromOpacity = 0.14,
    staggerSpan = 0.56,
  } = options;

  const state = { tl: null, tween: null };
  let split;
  const fromRotateX = direction === 'down' ? 88 : -88;
  const origin = direction === 'down' ? '50% 0%' : '50% 100%';
  const yFrom = direction === 'down' ? -18 : 18;

  try {
    split = SplitText.create(el, {
      type: 'words,chars',
      deepSlice: true,
      smartWrap: true,
      autoSplit: true,
      aria: 'auto',
      onSplit(self) {
        if (!self.chars?.length) return undefined;

        state.tl?.kill();
        state.tween?.kill();

        gsap.set(el, { perspective: 900 });
        gsap.set(self.words, { transformStyle: 'preserve-3d' });
        gsap.set(self.chars, {
          rotateX: fromRotateX,
          yPercent: yFrom,
          opacity: fromOpacity,
          transformOrigin: origin,
          backfaceVisibility: 'hidden',
          force3D: true,
        });

        const count = self.chars.length;
        const dur = Math.max(0.34, 1 - staggerSpan);
        const tl = gsap.timeline({
          scrollTrigger: makeScrub(trigger, { start, end, scrub }),
        });

        self.chars.forEach((ch, i) => {
          const pos = count > 1 ? (i / (count - 1)) * staggerSpan : 0;
          tl.fromTo(
            ch,
            { rotateX: fromRotateX, yPercent: yFrom, opacity: fromOpacity },
            {
              rotateX: 0,
              yPercent: 0,
              opacity: 1,
              duration: dur,
              ease: 'power2.out',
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

  return () => {
    state.tl?.kill?.();
    state.tween?.kill?.();
    gsap.set(el, { clearProps: 'perspective' });
    try {
      split?.revert?.();
    } catch {
      // Node may already be detached during navigation
    }
  };
}

/**
 * Continuous Transform — compositor-only transform/opacity motion linked to scroll.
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
 * Directional Clip Reveal — clean clipping boundary reveal (scrubbed or reversible).
 */
export function animateClipReveal(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    trigger = el,
    start = 'top 94%',
    end = 'top 62%',
    scrub = 0.4,
    mode = 'scrub',
    direction = 'left',
    duration = 0.68,
    ease = 'power3.out',
    fromOpacity = 0.2,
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

  if (mode === 'scrub') {
    toVars.ease = 'power2.out';
    toVars.scrollTrigger = makeScrub(trigger, { start, end, scrub });
  } else {
    toVars.duration = duration;
    toVars.ease = ease;
    toVars.scrollTrigger = makeToggle(trigger, { start, end });
  }

  const tween = gsap.fromTo(el, { clipPath: fromClip, opacity: fromOpacity }, toVars);
  return () => tween.kill();
}

/**
 * Subtle Settle — restrained reversible vertical/horizontal + opacity transition
 * for small metadata labels where splitting text would add unnecessary DOM nodes.
 */
export function animateSettle(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    trigger = el,
    start = 'top 94%',
    end = 'top 62%',
    scrub = 0.4,
    mode = 'scrub',
    y = 14,
    x = 0,
    duration = 0.65,
    delay = 0,
    ease = 'power3.out',
    fromOpacity = 0.08,
  } = options;

  const toVars = { y: 0, x: 0, opacity: 1 };
  if (mode === 'scrub') {
    toVars.ease = 'power2.out';
    toVars.scrollTrigger = makeScrub(trigger, { start, end, scrub });
  } else {
    toVars.duration = duration;
    toVars.delay = delay;
    toVars.ease = ease;
    toVars.scrollTrigger = makeToggle(trigger, { start, end });
  }

  const tween = gsap.fromTo(el, { y, x, opacity: fromOpacity }, toVars);
  return () => tween.kill();
}

export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return;
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
