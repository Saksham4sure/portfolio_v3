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

/**
 * CapCut-inspired Manifest Reveal — progressive angled feathered mask sweep
 * paired with subtle horizontal glide, restrained scale settle, and brief
 * optical edge focus (zero character splitting, zero layout shift, always
 * reversible via scrubbed ScrollTrigger).
 */
export function animateManifest(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    start = 'top 92%',
    end = 'top 48%',
    scrub = 0.45,
    trigger = el,
    fromX = -20,
    fromY = 6,
    fromScale = 1.04,
    fromBlur = 3,
    maskDuration = 0.8,
    blurDuration = 0.7,
  } = options;

  const state = { tl: null, tween: null };
  let split;

  try {
    split = SplitText.create(el, {
      type: 'lines',
      autoSplit: true,
      aria: 'auto',
      onSplit(self) {
        if (!self.lines?.length) return undefined;

        state.tl?.kill();
        state.tween?.kill();

        const computedAlign = window.getComputedStyle(el).textAlign;
        const isRight = computedAlign === 'right' || computedAlign === 'end';
        const isCenter = computedAlign === 'center';
        const origin = isRight ? '100% 55%' : isCenter ? '50% 55%' : '0% 55%';

        self.lines.forEach((line) => {
          line.classList.add('manifest-line');
          line.style.transformOrigin = origin;
          line.style.marginLeft = '';
          line.style.marginRight = '';
          if (isRight) {
            line.style.marginLeft = 'auto';
          } else if (isCenter) {
            line.style.marginLeft = 'auto';
            line.style.marginRight = 'auto';
          }
        });

        const initialFilter = fromBlur > 0 ? `blur(${fromBlur}px)` : 'none';
        const settledFilter = fromBlur > 0 ? 'blur(0px)' : 'none';

        gsap.set(self.lines, {
          '--manifest-p': 0,
          opacity: 0,
          x: fromX,
          y: fromY,
          scale: fromScale,
          filter: initialFilter,
          force3D: true,
        });

        const count = self.lines.length;
        const staggerSpan = count > 1 ? Math.min(0.28, (count - 1) * 0.14) : 0;
        const dur = 1 - staggerSpan;

        const tl = gsap.timeline({
          scrollTrigger: makeScrub(trigger, { start, end, scrub }),
        });

        self.lines.forEach((line, i) => {
          const pos = count > 1 ? (i / (count - 1)) * staggerSpan : 0;

          // Progressive feathered linear mask sweep (concealed -> cleanly revealed)
          tl.fromTo(
            line,
            { '--manifest-p': 0 },
            {
              '--manifest-p': 1,
              duration: dur * maskDuration,
              ease: 'none',
              immediateRender: false,
            },
            pos
          );

          // Fast opacity anchor so concealed frames stay clean while revealed ink stays vivid
          tl.fromTo(
            line,
            { opacity: 0 },
            {
              opacity: 1,
              duration: dur * 0.22,
              ease: 'power1.out',
              immediateRender: false,
            },
            pos
          );

          // Restrained optical edge focus clearing before the final settling phase
          if (fromBlur > 0) {
            tl.fromTo(
              line,
              { filter: initialFilter },
              {
                filter: settledFilter,
                duration: dur * blurDuration,
                ease: 'power1.out',
                immediateRender: false,
              },
              pos
            );
          }

          // Subtle directional glide + scale settle completing cleanly at t = 1
          tl.fromTo(
            line,
            { x: fromX, y: fromY, scale: fromScale },
            {
              x: 0,
              y: 0,
              scale: 1,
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
 * CapCut-inspired Bounce Left Reveal — line-grouped horizontal entrance from
 * the left with a restrained overshoot and damped recoil encoded directly
 * inside the scrubbed ScrollTrigger timeline so reverse scrolling mirrors it
 * deterministically (zero character splitting, zero layout shift).
 */
export function animateBounceLeft(el, options = {}) {
  if (!el || prefersReducedMotion()) return () => {};

  const {
    start = 'top 94%',
    end = 'top 54%',
    scrub = 0.48,
    trigger = el,
    fromX = -46,
    overshootX = 10,
    recoilX = -3,
  } = options;

  const state = { tl: null, tween: null };
  let split;

  try {
    split = SplitText.create(el, {
      type: 'lines',
      autoSplit: true,
      aria: 'auto',
      onSplit(self) {
        if (!self.lines?.length) return undefined;

        state.tl?.kill();
        state.tween?.kill();

        self.lines.forEach((line) => {
          line.classList.add('bounce-left-line');
        });

        gsap.set(self.lines, {
          x: fromX,
          opacity: 0,
          force3D: true,
        });

        const count = self.lines.length;
        const staggerSpan = count > 1 ? Math.min(0.36, (count - 1) * 0.14) : 0;
        const dur = 1 - staggerSpan;

        const tl = gsap.timeline({
          scrollTrigger: makeScrub(trigger, { start, end, scrub }),
        });

        self.lines.forEach((line, i) => {
          const pos = count > 1 ? (i / (count - 1)) * staggerSpan : 0;

          // Bring text to full legibility early so the bounce reads crisply
          tl.fromTo(
            line,
            { opacity: 0 },
            {
              opacity: 1,
              duration: dur * 0.3,
              ease: 'power1.out',
              immediateRender: false,
            },
            pos
          );

          // Phase 1: Controlled horizontal rush from left into subtle overshoot
          tl.fromTo(
            line,
            { x: fromX },
            {
              x: overshootX,
              duration: dur * 0.48,
              ease: 'power2.out',
              immediateRender: false,
            },
            pos
          );

          // Phase 2: Restrained elastic recoil back past rest
          tl.fromTo(
            line,
            { x: overshootX },
            {
              x: recoilX,
              duration: dur * 0.26,
              ease: 'sine.inOut',
              immediateRender: false,
            },
            pos + dur * 0.48
          );

          // Phase 3: Refined damped settle at natural resting position
          tl.fromTo(
            line,
            { x: recoilX },
            {
              x: 0,
              duration: dur * 0.26,
              ease: 'power2.out',
              immediateRender: false,
            },
            pos + dur * 0.74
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

export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return;
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
