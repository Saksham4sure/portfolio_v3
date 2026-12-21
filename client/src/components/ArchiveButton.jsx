import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTransition } from '../context/NavigationContext.jsx';
import { gsap } from '../lib/gsap.js';
import Magnetic from './Magnetic.jsx';

/**
 * Brutalist editorial CTA button with sliding curtain sweep, magnetic pull,
 * and optional arrow kinetics.
 */
export default function ArchiveButton({
  children,
  label,
  to,
  href,
  state,
  transitionLabel,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'outline',
  arrow = true,
  cursorLabel = 'OPEN',
  magnetic = true,
  className = '',
  ariaLabel,
  target = '_blank',
  rel = 'noopener noreferrer',
}) {
  const { navigateWithTransition } = usePageTransition();
  const fillRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const text = children || label;

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(fill, { scaleY: hovered ? 1 : 0, transformOrigin: hovered ? '50% 100%' : '50% 0%' });
      return;
    }
    gsap.to(fill, {
      scaleY: hovered ? 1 : 0,
      transformOrigin: hovered ? '50% 100%' : '50% 0%',
      duration: 0.36,
      ease: 'expo.out',
      overwrite: 'auto',
    });
  }, [hovered]);

  const variantClasses = {
    accent:
      'border-[#C46B42] bg-[#C46B42] text-[#090909] hover:border-[#E9E5DD] hover:text-[#090909]',
    solid:
      'border-[#E9E5DD] bg-[#E9E5DD] text-[#090909] hover:border-[#C46B42] hover:text-[#090909]',
    outline:
      'border-[rgba(233,229,221,0.24)] bg-transparent text-[#E9E5DD] hover:border-[#C46B42] hover:text-[#090909]',
    ghost:
      'border-transparent bg-transparent text-[#AAA69E] hover:text-[#E9E5DD]',
  };

  const fillBg =
    variant === 'accent'
      ? 'bg-[#E9E5DD]'
      : variant === 'solid'
        ? 'bg-[#C46B42]'
        : variant === 'ghost'
          ? 'bg-transparent'
          : 'bg-[#C46B42]';

  const baseClass = `group relative inline-flex cursor-pointer items-center justify-center gap-3 overflow-hidden border px-5 py-3 font-mono text-[11px] font-medium tracking-[0.16em] uppercase transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant] || variantClasses.outline} ${className}`;

  const inner = (
    <>
      {variant !== 'ghost' && (
        <span
          ref={fillRef}
          aria-hidden="true"
          style={{ transform: 'scaleY(0)' }}
          className={`pointer-events-none absolute inset-0 z-0 ${fillBg}`}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-3 whitespace-nowrap">
        <span>{text}</span>
        {arrow && (
          <svg
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className="h-3 w-3 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            <path
              d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="square"
            />
          </svg>
        )}
      </span>
    </>
  );

  const handleInternalClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateWithTransition(to, { state, label: transitionLabel });
  };

  const eventProps = {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
    'data-cursor-label': cursorLabel,
    'aria-label': ariaLabel || (typeof text === 'string' ? text : undefined),
    className: baseClass,
  };

  const element = to ? (
    <Link to={to} state={state} onClick={handleInternalClick} {...eventProps}>
      {inner}
    </Link>
  ) : href ? (
    <a href={href} target={target} rel={rel} onClick={onClick} {...eventProps}>
      {inner}
    </a>
  ) : (
    <button type={type} disabled={disabled} onClick={onClick} {...eventProps}>
      {inner}
    </button>
  );

  if (!magnetic) return element;
  return <Magnetic strength={0.22} maxOffset={8}>{element}</Magnetic>;
}
