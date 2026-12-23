import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import { isPointerDirectlyOver, subscribeScrollSync } from '../lib/pointerState.js';

/**
 * Editorial paragraph reveal mirroring AboutSection's word-by-word ScrollTrigger
 * illumination, pointer-tracking terracotta spotlight, magnetic word lift, and
 * sibling-paragraph hover focus.
 */
export default function EditorialProse({
  paragraphs = [],
  className = '',
  paragraphClassName = 'text-xl leading-[1.55] font-normal tracking-[-0.01em] text-[#F2EFE9] sm:text-2xl sm:leading-[1.5]',
  start = 'top 84%',
  end = 'bottom 72%',
  baseOpacity = 0.16,
  italicWords = [],
}) {
  const proseRef = useRef(null);
  const spotlightRef = useRef(null);
  const glyphRefs = useRef([]);
  const wordMetricsRef = useRef([]);
  const pointerRafRef = useRef(0);
  const pointerPosRef = useRef({ x: -9999, y: -9999, inside: false });
  const activeWordsRef = useRef(new Set());

  const [hoveredPara, setHoveredPara] = useState(null);

  const normalizedParagraphs = useMemo(
    () =>
      (Array.isArray(paragraphs) ? paragraphs : [])
        .map((p) => String(p || '').trim())
        .filter(Boolean),
    [paragraphs]
  );

  const italicSet = useMemo(
    () => new Set(italicWords.map((w) => String(w).toLowerCase())),
    [italicWords]
  );

  const contentKey = normalizedParagraphs.join('\n\n');

  const measureWordMetrics = useCallback(() => {
    const prose = proseRef.current;
    if (!prose) return;
    const proseRect = prose.getBoundingClientRect();
    wordMetricsRef.current = glyphRefs.current.map((el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        cx: r.left - proseRect.left + r.width / 2,
        cy: r.top - proseRect.top + r.height / 2,
      };
    });
  }, []);

  const updateMagneticWords = useCallback(() => {
    pointerRafRef.current = 0;
    const { x, y, inside } = pointerPosRef.current;
    const radius = 125;

    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = inside ? '1' : '0';
      if (inside) {
        spotlightRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
    }

    const metrics = wordMetricsRef.current;
    const prevActive = activeWordsRef.current;
    const nextActive = new Set();

    if (!inside) {
      prevActive.forEach((idx) => {
        const el = glyphRefs.current[idx];
        if (!el) return;
        el.style.transform = '';
        el.style.color = '';
      });
      activeWordsRef.current = nextActive;
      return;
    }

    for (let i = 0; i < glyphRefs.current.length; i += 1) {
      const el = glyphRefs.current[i];
      const m = metrics[i];
      if (!el || !m) continue;

      const dx = m.cx - x;
      const dy = m.cy - y;
      const dist = Math.hypot(dx, dy);

      if (dist >= radius) {
        if (prevActive.has(i)) {
          el.style.transform = '';
          el.style.color = '';
        }
      } else {
        nextActive.add(i);
        const strength = 1 - dist / radius;
        const smooth = strength * strength * (3 - 2 * strength);
        const liftY = (-3.2 * smooth).toFixed(2);
        const pushX = ((dx / Math.max(12, dist)) * 2.2 * smooth).toFixed(2);
        el.style.transform = `translate3d(${pushX}px, ${liftY}px, 0px)`;
        el.style.color = `color-mix(in srgb, var(--accent) ${(smooth * 85).toFixed(1)}%, var(--ink))`;
      }
    }
    activeWordsRef.current = nextActive;
  }, []);

  const schedulePointerUpdate = useCallback(() => {
    if (!pointerRafRef.current) {
      pointerRafRef.current = requestAnimationFrame(updateMagneticWords);
    }
  }, [updateMagneticWords]);

  useEffect(() => {
    const onResize = () => {
      wordMetricsRef.current = [];
    };
    const unsubscribeSync = subscribeScrollSync((p) => {
      const prose = proseRef.current;
      if (!prose) return;
      if (!p.active || !isPointerDirectlyOver(prose, p.x, p.y)) {
        if (pointerPosRef.current.inside) {
          pointerPosRef.current = { x: -9999, y: -9999, inside: false };
          setHoveredPara(null);
          schedulePointerUpdate();
        }
        return;
      }
      if (!wordMetricsRef.current.length) measureWordMetrics();
      const rect = prose.getBoundingClientRect();
      pointerPosRef.current = {
        x: p.x - rect.left,
        y: p.y - rect.top,
        inside: true,
      };
      schedulePointerUpdate();
    });
    window.addEventListener('resize', onResize);
    return () => {
      unsubscribeSync();
      window.removeEventListener('resize', onResize);
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, [measureWordMetrics, schedulePointerUpdate]);

  useEffect(() => {
    wordMetricsRef.current = [];
    activeWordsRef.current.clear();
    setHoveredPara(null);
  }, [contentKey]);

  useGSAP(
    () => {
      const prose = proseRef.current;
      if (!prose) return undefined;

      const wordEls = prose.querySelectorAll('[data-prose-word]');
      if (!wordEls.length) return undefined;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(wordEls, { opacity: 1 });
        return undefined;
      }

      gsap.set(wordEls, { opacity: baseOpacity });

      gsap.to(wordEls, {
        opacity: 1,
        stagger: 0.035,
        ease: 'none',
        scrollTrigger: {
          trigger: prose,
          start,
          end,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
      return undefined;
    },
    { scope: proseRef, dependencies: [contentKey, start, end, baseOpacity] }
  );

  const handleProseEnter = () => {
    measureWordMetrics();
  };

  const handleProseMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const prose = proseRef.current;
    if (!prose) return;
    if (!wordMetricsRef.current.length) measureWordMetrics();
    const rect = prose.getBoundingClientRect();
    pointerPosRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      inside: true,
    };
    schedulePointerUpdate();
  };

  const handleProseLeave = () => {
    pointerPosRef.current = { x: -9999, y: -9999, inside: false };
    setHoveredPara(null);
    schedulePointerUpdate();
  };

  if (normalizedParagraphs.length === 0) return null;

  glyphRefs.current = [];
  let wordCursor = 0;

  return (
    <div
      ref={proseRef}
      onPointerEnter={handleProseEnter}
      onPointerMove={handleProseMove}
      onPointerLeave={handleProseLeave}
      className={`relative space-y-7 sm:space-y-8 ${className}`}
    >
      {/* Soft pointer-tracking spotlight behind text */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 top-0 z-0 h-56 w-56 rounded-full bg-[radial-gradient(circle,var(--spotlight-core)_0%,var(--spotlight-mid)_42%,transparent_72%)] transition-opacity duration-300 will-change-transform"
      />

      {normalizedParagraphs.map((paraText, pIdx) => {
        const words = paraText.split(/\s+/);
        const isDimmed = hoveredPara !== null && hoveredPara !== pIdx;

        return (
          <p
            key={`${pIdx}-${words[0] || ''}`}
            onPointerEnter={() => setHoveredPara(pIdx)}
            className={`relative z-10 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${paragraphClassName} ${
              isDimmed ? 'opacity-40' : 'opacity-100'
            }`}
          >
            {words.map((word, wIdx) => {
              const idx = wordCursor;
              wordCursor += 1;
              const cleanWord = word.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
              const isItalic = italicSet.has(cleanWord);

              return (
                <span key={`${pIdx}-${wIdx}`}>
                  <span
                    data-prose-word
                    style={{ opacity: baseOpacity }}
                    className="inline-block"
                  >
                    <span
                      ref={(el) => {
                        glyphRefs.current[idx] = el;
                      }}
                      className={`inline-block transition-colors duration-150 ease-out ${
                        isItalic ? 'font-serif italic text-[1.08em] text-[var(--ink)]' : ''
                      }`}
                    >
                      {word}
                    </span>
                  </span>
                  {wIdx < words.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}
