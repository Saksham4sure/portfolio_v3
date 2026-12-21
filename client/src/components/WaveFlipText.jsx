import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap.js';

/**
 * Staggered character-by-character 3D wave flip text for navigation links.
 * Renders as a lightweight single text node at rest and mounts 3D character faces
 * only while hovered/active, eliminating hundreds of idle preserve-3d GPU layers.
 */
export default function WaveFlipText({
  text,
  active,
  className = '',
  flipClassName = 'text-[var(--accent)]',
}) {
  const containerRef = useRef(null);
  const tweenRef = useRef(null);
  const didMountRef = useRef(false);
  const [hovered, setHovered] = useState(false);
  const isControlled = typeof active === 'boolean';
  const targetActive = isControlled ? active : hovered;
  const [is3D, setIs3D] = useState(() => Boolean(isControlled && active));

  useEffect(() => {
    if (!isControlled) return;
    if (!didMountRef.current) {
      didMountRef.current = true;
      if (!active) return;
    }
    if (active) {
      setIs3D(true);
    }
  }, [active, isControlled]);

  useLayoutEffect(() => {
    if (!is3D) return undefined;
    const chars = containerRef.current?.querySelectorAll('[data-wave-char]');
    if (!chars?.length) return undefined;

    tweenRef.current?.kill();
    gsap.killTweensOf(chars);

    if (targetActive) {
      tweenRef.current = gsap.to(chars, {
        rotateX: 90,
        duration: 0.34,
        stagger: 0.02,
        ease: 'power3.out',
      });
    } else {
      tweenRef.current = gsap.to(chars, {
        rotateX: 0,
        duration: 0.3,
        stagger: 0.018,
        ease: 'power3.out',
        onComplete: () => {
          setIs3D(false);
        },
      });
    }

    return undefined;
  }, [is3D, targetActive]);

  useEffect(() => () => tweenRef.current?.kill(), []);

  const selfHoverProps = isControlled
    ? {}
    : {
        onMouseEnter: () => {
          setHovered(true);
          setIs3D(true);
        },
        onMouseLeave: () => {
          setHovered(false);
        },
      };

  const chars = Array.from(text);

  return (
    <span
      ref={containerRef}
      {...selfHoverProps}
      aria-label={text}
      className={`relative inline-flex items-center ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className={`inline-flex items-center whitespace-pre leading-[1.2] ${
          is3D ? '[perspective:420px]' : ''
        }`}
      >
        <span
          className={`inline-flex items-center whitespace-pre ${
            is3D ? '[transform-style:preserve-3d]' : ''
          }`}
          style={is3D ? { transform: 'translateZ(-0.5em)' } : undefined}
        >
          {chars.map((char, idx) =>
            char === ' ' ? (
              <span key={idx} className="inline-block leading-[1.2]">
                {'\u00A0'}
              </span>
            ) : !is3D ? (
              <span key={idx} className="inline-block leading-[1.2]">
                {char}
              </span>
            ) : (
              <span
                key={idx}
                data-wave-char
                className="relative inline-block [transform-style:preserve-3d]"
              >
                <span className="invisible block leading-[1.2]">{char}</span>
                <span
                  className="absolute inset-0 block leading-[1.2] [backface-visibility:hidden]"
                  style={{ transform: 'translateZ(0.5em)' }}
                >
                  {char}
                </span>
                <span
                  className={`absolute inset-0 block leading-[1.2] [backface-visibility:hidden] ${flipClassName}`}
                  style={{ transform: 'rotateX(-90deg) translateZ(0.5em)' }}
                >
                  {char}
                </span>
              </span>
            )
          )}
        </span>
      </span>
    </span>
  );
}
