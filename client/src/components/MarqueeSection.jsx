import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';

const MARQUEE_TEXT = "IF IT WORKS, IT'S ARCHITECTURE";
const MARQUEE_VARIANTS = ['fill', 'stroke', 'fill', 'stroke'];

const BASE_SPEED = 58;
const SCROLL_GAIN = 0.45;
const MAX_SCROLL_BOOST = 950;
const SCROLL_STOP_GRACE_MS = 45;

function computeTargetRate(scrollVel) {
  if (scrollVel > 0) {
    // Scrolling down drives the marquee left faster
    const boost = Math.min(scrollVel * SCROLL_GAIN, MAX_SCROLL_BOOST);
    return -(BASE_SPEED + boost);
  }
  if (scrollVel < 0) {
    // Scrolling up reverses time smoothly and drives the marquee right
    const absVel = Math.abs(scrollVel);
    const upMix = Math.tanh(absVel / 120);
    const baseSigned = (-1 + 2 * upMix) * BASE_SPEED;
    const boost = Math.min(absVel * SCROLL_GAIN, MAX_SCROLL_BOOST);
    return baseSigned + boost;
  }
  return -BASE_SPEED;
}

function MarqueeSequence() {
  return (
    <div className="flex shrink-0 items-center">
      {MARQUEE_VARIANTS.map((variant, idx) => (
        <div key={idx} className="flex shrink-0 items-center">
          <span
            className={`px-5 font-display text-[19px] leading-none font-extrabold tracking-[0.035em] uppercase sm:px-7 sm:text-[24px] md:text-[26px] ${
              variant === 'fill' ? 'text-[#F2EFE9]' : 'marquee-text-stroke'
            }`}
          >
            {MARQUEE_TEXT}
          </span>
          <span
            aria-hidden="true"
            className="inline-block h-[6px] w-[6px] shrink-0 rotate-45 bg-[#DC6C57]"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Editorial statement marquee positioned immediately below the hero fold,
 * synced with ScrollTrigger velocity for smooth speedups and direction reversal.
 */
export default function MarqueeSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const firstHalfRef = useRef(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      const firstHalf = firstHalfRef.current;
      if (!section || !track || !firstHalf) return undefined;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(track, { x: 0 });
        return undefined;
      }

      gsap.set(track, { x: 0, force3D: true });
      const setX = gsap.quickSetter(track, 'x', 'px');

      let halfWidth = firstHalf.getBoundingClientRect().width;
      let offsetPx = 0;
      let currentRate = -BASE_SPEED;
      let latestVelocity = 0;
      let lastScrollAt = 0;

      const measureHalf = () => {
        const nextWidth = firstHalf.getBoundingClientRect().width;
        if (nextWidth > 0) {
          halfWidth = nextWidth;
          offsetPx = gsap.utils.wrap(-halfWidth, 0, offsetPx);
          setX(offsetPx);
        }
      };

      const resizeObserver =
        typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureHalf) : null;
      resizeObserver?.observe(firstHalf);
      document.fonts?.ready?.then(measureHalf);

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top bottom+=150',
        end: 'bottom top-=150',
        onUpdate: (self) => {
          const vel = self.getVelocity();
          if (Number.isFinite(vel)) {
            latestVelocity = Math.max(-3000, Math.min(3000, vel));
            lastScrollAt = performance.now();
          }
        },
      });

      const onTick = (_time, deltaTime) => {
        if (!st.isActive) return;
        const dt = Math.min((deltaTime || 16.67) / 1000, 0.05);
        const now = performance.now();

        if (now - lastScrollAt > SCROLL_STOP_GRACE_MS) {
          latestVelocity *= Math.exp(-12 * dt);
          if (Math.abs(latestVelocity) < 1) latestVelocity = 0;
        }

        const targetRate = computeTargetRate(latestVelocity);
        const isScrolling = Math.abs(latestVelocity) > 12;
        const smoothing = isScrolling ? 10.5 : 4.5;
        const alpha = 1 - Math.exp(-smoothing * dt);
        currentRate += (targetRate - currentRate) * alpha;

        if (halfWidth > 0) {
          offsetPx = gsap.utils.wrap(-halfWidth, 0, offsetPx + currentRate * dt);
          setX(offsetPx);
        }
      };

      gsap.ticker.add(onTick);

      return () => {
        gsap.ticker.remove(onTick);
        resizeObserver?.disconnect();
        st.kill();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label={MARQUEE_TEXT}
      className="relative w-full overflow-hidden border-y border-[#3E3A38] bg-[#18191B] py-4 sm:py-5"
    >
      <span className="sr-only">{MARQUEE_TEXT}</span>
      <div
        ref={trackRef}
        aria-hidden="true"
        className="flex w-max select-none items-center will-change-transform"
      >
        <div ref={firstHalfRef} className="flex shrink-0 items-center">
          <MarqueeSequence />
          <MarqueeSequence />
        </div>
        <div className="flex shrink-0 items-center">
          <MarqueeSequence />
          <MarqueeSequence />
        </div>
      </div>
    </section>
  );
}
