import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';

const MARQUEE_PHRASE = "IF IT WORKS, IT'S ARCHITECTURE";
const SEQUENCE_VARIANTS = ['fill', 'outline', 'fill', 'outline'];

const BASE_SPEED = 56;
const SCROLL_GAIN = 0.28;
const MAX_SCROLL_BOOST = 460;

function MarqueeSequence({ text }) {
  return (
    <div className="flex shrink-0 items-center">
      {SEQUENCE_VARIANTS.map((variant, idx) => (
        <div key={idx} className="flex shrink-0 items-center">
          <span
            className={`px-7 font-display text-[clamp(1.7rem,3.3vw,2.9rem)] leading-none tracking-[0.02em] uppercase sm:px-10 ${
              variant === 'fill' ? 'text-[#E9E5DD]' : 'marquee-outline'
            }`}
          >
            {text}
          </span>
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rotate-45 bg-[#C46B42]"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Calm, editorial brutalist marquee repeating strictly
 * "IF IT WORKS, IT'S ARCHITECTURE". Smoothly accelerates with scroll
 * velocity and reverses direction on upward scroll with weighted easing.
 */
export default function MarqueeSection({ text }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const firstHalfRef = useRef(null);

  const label = (text && text.trim()) || MARQUEE_PHRASE;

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

      const setX = gsap.quickSetter(track, 'x', 'px');
      const setSkew = gsap.quickSetter(track, 'skewX', 'deg');

      let halfWidth = firstHalf.getBoundingClientRect().width;
      let offset = 0;
      let currentRate = -BASE_SPEED;
      let smoothSkew = 0;
      let vel = 0;
      let lastUpdate = 0;

      const measure = () => {
        const w = firstHalf.getBoundingClientRect().width;
        if (w > 0) {
          halfWidth = w;
          offset = gsap.utils.wrap(-halfWidth, 0, offset);
          setX(offset);
        }
      };

      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
      ro?.observe(firstHalf);
      document.fonts?.ready?.then(measure);

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top 100%',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (Number.isFinite(v)) {
            vel = Math.max(-2400, Math.min(2400, v));
            lastUpdate = performance.now();
          }
        },
      });

      const onTick = (_t, dtMs) => {
        if (!st.isActive) return;
        const dt = Math.min((dtMs || 16.67) / 1000, 0.05);

        if (performance.now() - lastUpdate > 60) {
          vel *= Math.exp(-6.5 * dt);
          if (Math.abs(vel) < 1) vel = 0;
        }

        let targetRate = -BASE_SPEED;
        if (vel > 0) {
          targetRate = -(BASE_SPEED + Math.min(vel * SCROLL_GAIN, MAX_SCROLL_BOOST));
        } else if (vel < 0) {
          const absV = Math.abs(vel);
          targetRate =
            (-1 + 2 * Math.tanh(absV / 160)) * BASE_SPEED +
            Math.min(absV * SCROLL_GAIN, MAX_SCROLL_BOOST);
        }

        const rateAlpha = 1 - Math.exp(-(Math.abs(vel) > 10 ? 6.5 : 3.2) * dt);
        currentRate += (targetRate - currentRate) * rateAlpha;

        const targetSkew = Math.max(-3.2, Math.min(3.2, -(vel / 600)));
        smoothSkew += (targetSkew - smoothSkew) * (1 - Math.exp(-5.5 * dt));

        if (halfWidth > 0) {
          offset = gsap.utils.wrap(-halfWidth, 0, offset + currentRate * dt);
          setX(offset);
          setSkew(smoothSkew);
        }
      };

      gsap.ticker.add(onTick);
      return () => {
        gsap.ticker.remove(onTick);
        ro?.disconnect();
        st.kill();
      };
    },
    { scope: sectionRef, dependencies: [label] }
  );

  return (
    <div
      ref={sectionRef}
      aria-label={label}
      className="relative w-full overflow-hidden border-y border-[rgba(233,229,221,0.12)] bg-[#090909] py-5 sm:py-6"
    >
      <div
        ref={trackRef}
        aria-hidden="true"
        className="flex w-max select-none items-center will-change-transform"
      >
        <div ref={firstHalfRef} className="flex shrink-0 items-center">
          <MarqueeSequence text={label} />
        </div>
        <div className="flex shrink-0 items-center">
          <MarqueeSequence text={label} />
        </div>
      </div>
    </div>
  );
}
