import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

/**
 * Staggered character-by-character 3D wave flip text for navigation links.
 */
export default function WaveFlipText({
  text,
  active,
  className = '',
  flipClassName = 'text-[#C47A50]',
}) {
  const containerRef = useRef(null);
  const tweenRef = useRef(null);
  const didMountRef = useRef(false);

  const runWave = (targetAngle, duration, stagger, ease, clearOnZero = false) => {
    const chars = containerRef.current?.querySelectorAll('[data-wave-char]');
    if (!chars?.length) return;
    // Kill the parent staggered tween directly; gsap.killTweensOf leaves un-initted staggered children alive
    tweenRef.current?.kill();
    gsap.killTweensOf(chars);
    tweenRef.current = gsap.to(chars, {
      rotateX: targetAngle,
      duration,
      stagger,
      ease,
      onComplete: clearOnZero
        ? () => gsap.set(chars, { clearProps: 'transform' })
        : undefined,
    });
  };

  useEffect(() => () => tweenRef.current?.kill(), []);

  useEffect(() => {
    if (typeof active !== 'boolean') return;
    if (!didMountRef.current) {
      didMountRef.current = true;
      if (!active) return;
    }
    if (active) {
      runWave(90, 0.34, 0.02, 'power3.out');
    } else {
      runWave(0, 0.3, 0.018, 'power3.out', true);
    }
  }, [active]);

  const selfHoverProps =
    typeof active === 'boolean'
      ? {}
      : {
          onMouseEnter: () => runWave(90, 0.34, 0.02, 'power3.out'),
          onMouseLeave: () => runWave(0, 0.3, 0.018, 'power3.out', true),
        };

  return (
    <span
      ref={containerRef}
      {...selfHoverProps}
      aria-label={text}
      className={`inline-flex items-center [perspective:420px] ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="inline-flex items-center [transform-style:preserve-3d]"
        style={{ transform: 'translateZ(-0.5em)' }}
      >
        {Array.from(text).map((char, idx) =>
          char === ' ' ? (
            <span key={idx} className="inline-block w-[0.28em]">
              &nbsp;
            </span>
          ) : (
            <span
              key={idx}
              data-wave-char
              className="relative inline-block [transform-style:preserve-3d]"
            >
              <span
                className="block leading-[1.2] [backface-visibility:hidden]"
                style={{ transform: 'translateZ(0.5em)' }}
              >
                {char}
              </span>
              <span
                className={`absolute inset-0 flex items-center justify-center leading-[1.2] [backface-visibility:hidden] ${flipClassName}`}
                style={{ transform: 'rotateX(-90deg) translateZ(0.5em)' }}
              >
                {char}
              </span>
            </span>
          )
        )}
      </span>
    </span>
  );
}
