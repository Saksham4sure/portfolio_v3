import { useRef } from 'react';
import { useGSAP } from '../lib/gsap.js';
import {
  animateClipReveal,
  animateContinuous,
  animateLineMask,
  animateSettle,
} from '../lib/textMotion.js';

const RUNNERS = {
  line: animateLineMask,
  continuous: animateContinuous,
  clip: animateClipReveal,
  settle: animateSettle,
};

/**
 * Restrained, compositor-only scroll typography component.
 * Variants: line | continuous | clip | settle.
 *
 * Uses `contentKey` so SplitText DOM mutations stay isolated from React reconciliation.
 * Renders fully visible if JS fails or prefers-reduced-motion is enabled.
 */
export default function TypeReveal({
  as: Tag = 'div',
  variant = 'line',
  children,
  className = '',
  style,
  contentKey,
  options,
  enabled = true,
  triggerRef,
  ...rest
}) {
  const targetRef = useRef(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const derivedKey =
    contentKey !== undefined
      ? String(contentKey)
      : typeof children === 'string' || typeof children === 'number'
        ? String(children)
        : '';

  useGSAP(
    () => {
      if (!enabled) return undefined;
      const el = targetRef.current;
      if (!el) return undefined;
      const runner = RUNNERS[variant] || animateLineMask;
      return runner(el, {
        ...optionsRef.current,
        ...(triggerRef?.current ? { trigger: triggerRef.current } : {}),
      });
    },
    { dependencies: [variant, derivedKey, enabled] }
  );

  return (
    <Tag key={derivedKey} ref={targetRef} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}
