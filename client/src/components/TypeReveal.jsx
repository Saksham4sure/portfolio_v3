import { useRef } from 'react';
import { useGSAP } from '../lib/gsap.js';
import {
  animateBounceLeft,
  animateCharFlip,
  animateCharMask,
  animateClipReveal,
  animateContinuous,
  animateLineMask,
  animateManifest,
  animateSettle,
  animateWordMask,
} from '../lib/textMotion.js';

const RUNNERS = {
  line: animateLineMask,
  word: animateWordMask,
  char: animateCharMask,
  flip: animateCharFlip,
  continuous: animateContinuous,
  clip: animateClipReveal,
  settle: animateSettle,
  manifest: animateManifest,
  bounceLeft: animateBounceLeft,
};

/**
 * Reusable, reversible scroll-triggered typography wrapper.
 * Variants: line | word | char | flip | continuous | clip | settle | manifest | bounceLeft.
 *
 * Uses `contentKey` so GSAP SplitText DOM mutations never conflict with React
 * reconciliation on dynamic CMS updates. Never uses `once: true`.
 */
export default function TypeReveal({
  as: Tag = 'div',
  variant = 'line',
  children,
  className = '',
  style,
  contentKey,
  options,
  immediate = false,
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
        immediate,
        ...(triggerRef?.current ? { trigger: triggerRef.current } : {}),
      });
    },
    { dependencies: [variant, derivedKey, immediate, enabled] }
  );

  return (
    <Tag key={derivedKey} ref={targetRef} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}
