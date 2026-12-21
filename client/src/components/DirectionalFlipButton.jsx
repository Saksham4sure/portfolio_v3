import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animateCursorFill } from '../lib/cursorFill.js';
import WaveFlipText from './WaveFlipText.jsx';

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
 * Kinetic rounded action element with cursor-entry directional fill and 3D wave-flip text.
 * Renders a React Router Link when `to` is provided, an external anchor when `href` is
 * provided, or a native button otherwise.
 */
export default function DirectionalFlipButton({
  label,
  onClick,
  to,
  state,
  href,
  target = '_blank',
  rel = 'noopener noreferrer',
  type = 'button',
  disabled = false,
  leadingDot = false,
  showArrow = false,
  variant = 'dark',
  className = '',
  textClassName = '',
  ariaLabel,
}) {
  const btnRef = useRef(null);
  const fillRef = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const resetActive = () => {
      animateCursorFill(btnRef.current, fillRef.current, null, false);
      setActive(false);
    };
    const onVisibilityChange = () => {
      if (document.hidden) resetActive();
    };
    window.addEventListener('blur', resetActive);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', resetActive);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const handleEnter = (e) => {
    animateCursorFill(btnRef.current, fillRef.current, e, true);
    setActive(true);
  };

  const handleLeave = (e) => {
    animateCursorFill(btnRef.current, fillRef.current, e, false);
    setActive(false);
  };

  const isLight = variant === 'light';
  const sharedClassName = `group isolate relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-lg border transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 ${
    isLight
      ? `bg-[var(--ink)] text-[var(--bg)] ${active ? 'border-[var(--accent)]' : 'border-[var(--ink)] hover:border-[var(--accent)]'}`
      : `bg-[var(--bg-elevated)] text-[var(--ink)] ${active ? 'border-[var(--ink)]' : 'border-[var(--border-subtle)] hover:border-[var(--ink-secondary)]'}`
  } ${className}`;

  const innerContent = (
    <>
      {/* Cursor-origin directional fill */}
      <span
        ref={fillRef}
        aria-hidden="true"
        className={`pointer-events-none absolute z-0 rounded-full will-change-transform ${
          isLight ? 'bg-[var(--accent)]' : 'bg-[var(--ink)]'
        }`}
        style={{ transform: 'translate(-50%, -50%) scale(0)' }}
      />

      {leadingDot && (
        <span
          aria-hidden="true"
          className="relative z-10 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
        />
      )}

      {/* Character-wave 3D flip text */}
      <WaveFlipText
        text={label}
        active={active}
        className={`relative z-10 ${textClassName}`}
        flipClassName={isLight ? 'text-[var(--accent-ink)]' : 'text-[var(--bg)]'}
      />

      {showArrow && (
        <span
          aria-hidden="true"
          className={`relative z-10 flex h-3 w-3 shrink-0 items-center justify-center overflow-hidden transition-colors duration-300 ${
            isLight
              ? active
                ? 'text-[var(--accent-ink)]'
                : 'text-[var(--bg)]'
              : active
                ? 'text-[var(--bg)]'
                : 'text-[var(--ink)]'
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
    </>
  );

  const commonProps = {
    ref: btnRef,
    onClick,
    onMouseEnter: handleEnter,
    onMouseLeave: handleLeave,
    onFocus: () => handleEnter(null),
    onBlur: () => handleLeave(null),
    'aria-label': ariaLabel || label,
    className: sharedClassName,
  };

  if (to) {
    return (
      <Link to={to} state={state} {...commonProps}>
        {innerContent}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target={target} rel={rel} {...commonProps}>
        {innerContent}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} {...commonProps}>
      {innerContent}
    </button>
  );
}
