import { useRef, useState } from 'react';
import { gsap } from '../lib/gsap.js';

function ArrowUpRight({ className = '' }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className={className}>
      <path
        d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/**
 * Kinetic rectangular button with cursor-entry directional fill and 3D flip text.
 */
export default function DirectionalFlipButton({
  label,
  onClick,
  leadingDot = false,
  showArrow = false,
  className = '',
  textClassName = '',
  ariaLabel,
}) {
  const btnRef = useRef(null);
  const fillRef = useRef(null);
  const [active, setActive] = useState(false);

  const getCursorCircleMetrics = (e) => {
    const el = btnRef.current;
    if (!el) return { x: 0, y: 0, size: 120 };
    const rect = el.getBoundingClientRect();
    const hasCoords = typeof e?.clientX === 'number' && typeof e?.clientY === 'number';
    const x = hasCoords ? e.clientX - rect.left : rect.width / 2;
    const y = hasCoords ? e.clientY - rect.top : rect.height / 2;
    const maxDist = Math.hypot(
      Math.max(x, rect.width - x),
      Math.max(y, rect.height - y)
    );
    return { x, y, size: maxDist * 2.15 };
  };

  const animateFillIn = (e) => {
    const fill = fillRef.current;
    if (!fill) return;
    const { x, y, size } = getCursorCircleMetrics(e);
    gsap.killTweensOf(fill);
    gsap.set(fill, {
      left: x,
      top: y,
      width: size,
      height: size,
      xPercent: -50,
      yPercent: -50,
    });
    gsap.fromTo(
      fill,
      { scale: 0 },
      { scale: 1, duration: 0.46, ease: 'power3.out' }
    );
    setActive(true);
  };

  const animateFillOut = (e) => {
    const fill = fillRef.current;
    if (!fill) return;
    const { x, y, size } = getCursorCircleMetrics(e);
    gsap.killTweensOf(fill);
    gsap.set(fill, {
      left: x,
      top: y,
      width: size,
      height: size,
      xPercent: -50,
      yPercent: -50,
    });
    gsap.to(fill, {
      scale: 0,
      duration: 0.38,
      ease: 'power3.out',
    });
    setActive(false);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      onMouseEnter={animateFillIn}
      onMouseLeave={animateFillOut}
      onFocus={() => animateFillIn(null)}
      onBlur={() => animateFillOut(null)}
      aria-label={ariaLabel || label}
      className={`group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden border border-[#202326]/75 bg-[#F2F0EB] text-[#202326] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        active ? 'border-[#191A19]' : ''
      } ${className}`}
    >
      {/* Cursor-origin directional dark fill */}
      <span
        ref={fillRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-0 rounded-full bg-[#191A19] will-change-transform"
        style={{ transform: 'translate(-50%, -50%) scale(0)' }}
      />

      {leadingDot && (
        <span
          aria-hidden="true"
          className={`relative z-10 h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300 ${
            active ? 'bg-[#DDA987]' : 'bg-[#C47A50]'
          }`}
        />
      )}

      {/* 3D perspective flip text */}
      <span
        className={`relative z-10 inline-block [perspective:500px] ${textClassName}`}
      >
        <span
          className="relative block transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d]"
          style={{
            transform: active ? 'rotateX(90deg)' : 'rotateX(0deg)',
          }}
        >
          <span
            className="block whitespace-nowrap leading-[1.2] [backface-visibility:hidden]"
            style={{ transform: 'translateZ(0.6em)' }}
          >
            {label}
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center whitespace-nowrap leading-[1.2] text-[#F2F0EB] [backface-visibility:hidden]"
            style={{ transform: 'rotateX(-90deg) translateZ(0.6em)' }}
          >
            {label}
          </span>
        </span>
      </span>

      {showArrow && (
        <span
          aria-hidden="true"
          className={`relative z-10 flex h-3 w-3 shrink-0 items-center justify-center overflow-hidden transition-colors duration-300 ${
            active ? 'text-[#DDA987]' : 'text-[#202326]'
          }`}
        >
          <ArrowUpRight
            className={`h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              active ? 'translate-x-3 -translate-y-3' : ''
            }`}
          />
          <ArrowUpRight
            className={`absolute h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              active ? 'translate-x-0 translate-y-0' : '-translate-x-3 translate-y-3'
            }`}
          />
        </span>
      )}
    </button>
  );
}
