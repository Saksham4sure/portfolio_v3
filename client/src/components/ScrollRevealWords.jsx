import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap.js';

/**
 * Word-by-word ScrollTrigger opacity illumination matching AboutSection's editorial reveal.
 * Scrubbed directly to scroll progress so it replays bidirectionally without text blips.
 */
export default function ScrollRevealWords({
  text,
  as: Tag = 'p',
  className = '',
  wordClassName = '',
  start = 'top 88%',
  end = 'bottom 72%',
  baseOpacity = 0.18,
}) {
  const rootRef = useRef(null);
  const words = text.split(' ');

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return undefined;

      const wordEls = root.querySelectorAll('[data-reveal-word]');
      if (!wordEls.length) return undefined;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(wordEls, { opacity: 1 });
        return undefined;
      }

      gsap.set(wordEls, { opacity: baseOpacity });

      gsap.to(wordEls, {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start,
          end,
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      return undefined;
    },
    { scope: rootRef, dependencies: [text, start, end, baseOpacity] }
  );

  return (
    <Tag ref={rootRef} className={className}>
      {words.map((word, idx) => (
        <span key={idx}>
          <span
            data-reveal-word
            style={{ opacity: baseOpacity }}
            className={`inline-block ${wordClassName}`}
          >
            {word}
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}
