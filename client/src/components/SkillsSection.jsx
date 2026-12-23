import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import backendArt from '../assets/hero-card-02.webp';
import creativeArt from '../assets/hero-card-04.webp';
import designArt from '../assets/hero-card-03.webp';
import frontendArt from '../assets/hero-card-01.webp';
import { useSite } from '../context/SiteContext.jsx';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSite.js';
import { gsap } from '../lib/gsap.js';
import { subscribeScrollSync } from '../lib/pointerState.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import TypeReveal from './TypeReveal.jsx';

const ROW_MEDIA_BY_ID = {
  frontend: { src: frontendArt, alt: 'Brutalist architectural study for frontend craft', tag: 'SYS // UI' },
  backend: { src: backendArt, alt: 'Monolithic volcanic core study for backend architecture', tag: 'SYS // API' },
  creative: { src: creativeArt, alt: 'Kinetic orbital ring study for creative development', tag: 'SYS // GL' },
  design: { src: designArt, alt: 'Editorial classical bust study for design and interaction', tag: 'SYS // IX' },
  workflow: { src: null, alt: '', tag: 'SYS // OPS' },
};

const FALLBACK_MEDIA = [
  ROW_MEDIA_BY_ID.frontend,
  ROW_MEDIA_BY_ID.backend,
  ROW_MEDIA_BY_ID.creative,
  ROW_MEDIA_BY_ID.design,
  ROW_MEDIA_BY_ID.workflow,
];

function resolveRowMedia(cat, idx) {
  const id = String(cat?.id || '').toLowerCase();
  const title = String(cat?.title || '').toLowerCase();
  if (ROW_MEDIA_BY_ID[id]) return ROW_MEDIA_BY_ID[id];
  if (title.includes('front')) return ROW_MEDIA_BY_ID.frontend;
  if (title.includes('back')) return ROW_MEDIA_BY_ID.backend;
  if (title.includes('creative') || title.includes('motion')) return ROW_MEDIA_BY_ID.creative;
  if (title.includes('design') || title.includes('interaction')) return ROW_MEDIA_BY_ID.design;
  if (title.includes('tool') || title.includes('work') || title.includes('infra')) return ROW_MEDIA_BY_ID.workflow;
  return FALLBACK_MEDIA[idx % FALLBACK_MEDIA.length];
}

function getPointerEdge(e, el) {
  const rect = el.getBoundingClientRect();
  return e.clientY - rect.top > rect.height * 0.5 ? 'bottom' : 'top';
}

function RowVisualPreview({ media, num, title, items }) {
  if (media.src) {
    return (
      <div
        data-row-media-wrap
        className="relative aspect-[16/10] w-full overflow-hidden border border-[rgba(233,229,221,0.14)] bg-[#141412]"
      >
        {/* Subtle zoom crops out baked corner index numbers from the source artwork */}
        <img
          data-row-media-img
          src={media.src}
          alt={media.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full origin-[60%_65%] scale-[1.2] object-cover grayscale contrast-110"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090909]/75 via-transparent to-[#090909]/15"
        />
        <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-[#E9E5DD]/85 uppercase">
          <span>{media.tag}</span>
          <span className="text-[#C46B42]">/{num}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      data-row-media-wrap
      aria-hidden="true"
      className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden border border-[rgba(233,229,221,0.14)] bg-[#111110] p-4"
      style={{
        backgroundImage:
          'linear-gradient(rgba(233,229,221,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(233,229,221,0.055) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-[#AAA69E] uppercase">
        <span>{media.tag}</span>
        <span className="inline-block h-1.5 w-1.5 bg-[#C46B42]" />
      </div>
      <div data-row-media-typo className="flex origin-bottom items-end justify-between gap-3">
        <span className="font-display text-[clamp(2.6rem,4vw,3.9rem)] leading-[0.82] text-[#E9E5DD]/90 tabular-nums">
          {num}
        </span>
        <div className="text-right font-mono text-[9px] leading-relaxed tracking-[0.14em] uppercase">
          <p className="text-[#E9E5DD]/80">{String(items.length).padStart(2, '0')} ITEMS</p>
          <p className="text-[#C46B42]">{String(title || '').split('&').pop().trim()}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Editorial Unfolding Rows Skills Exhibition.
 * Desktop mouse: smoothly unfolds on hover (direction-aware media clip) and
 * folds cleanly closed when the pointer leaves.
 * Touch / Keyboard: tap or press Enter/Space to toggle any row open/closed.
 * Reduced motion: keeps every row open and immediately readable.
 */
export default function SkillsSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const rowRefs = useRef([]);
  const rowTlsRef = useRef([]);
  const openSetRef = useRef(new Set());
  const hoveredRowIdxRef = useRef(-1);
  const [openStates, setOpenStates] = useState({});

  const categories = useMemo(() => {
    const live = site.skills?.categories;
    if (Array.isArray(live) && live.length > 0) return live;
    return DEFAULT_SITE_SETTINGS.skills.categories;
  }, [site.skills?.categories]);

  const getRowEls = useCallback((idx) => {
    const row = rowRefs.current[idx];
    if (!row) return null;
    return {
      panel: row.querySelector('[data-row-panel]'),
      inner: row.querySelector('[data-row-inner]'),
      accentRule: row.querySelector('[data-row-accent-rule]'),
      indexLabel: row.querySelector('[data-row-index]'),
      title: row.querySelector('[data-row-title]'),
      desc: row.querySelector('[data-row-desc]'),
      chips: row.querySelectorAll('[data-row-chip]'),
      mediaWrap: row.querySelector('[data-row-media-wrap]'),
      mediaImg: row.querySelector('[data-row-media-img]'),
      mediaTypo: row.querySelector('[data-row-media-typo]'),
      countTag: row.querySelector('[data-row-count]'),
    };
  }, []);

  const setRestingClosed = useCallback(
    (idx) => {
      const r = getRowEls(idx);
      if (!r) return;
      if (r.panel) gsap.set(r.panel, { height: 0, overflow: 'hidden' });
      if (r.accentRule) gsap.set(r.accentRule, { scaleX: 0, transformOrigin: '0% 50%' });
      if (r.title) gsap.set(r.title, { x: 0, color: 'rgba(233, 229, 221, 0.62)' });
      if (r.indexLabel) gsap.set(r.indexLabel, { color: '#77736D' });
      if (r.countTag) gsap.set(r.countTag, { opacity: 0.5 });
      if (r.desc) gsap.set(r.desc, { y: 14, opacity: 0 });
      if (r.chips.length) gsap.set(r.chips, { y: 10, opacity: 0 });
      if (r.mediaWrap) gsap.set(r.mediaWrap, { clipPath: 'inset(100% 0% 0% 0%)' });
      if (r.mediaImg) gsap.set(r.mediaImg, { scale: 1.32 });
      if (r.mediaTypo) gsap.set(r.mediaTypo, { y: 14, scale: 1.04 });
    },
    [getRowEls]
  );

  // Initialize rows cleanly (closed for interaction, or fully open for reduced motion)
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const tls = rowTlsRef.current;
    const openSet = openSetRef.current;

    openSet.clear();
    setOpenStates({});

    categories.forEach((_, idx) => {
      tls[idx]?.kill?.();
      tls[idx] = null;
      const r = getRowEls(idx);
      if (!r) return;
      if (reduced) {
        if (r.panel) gsap.set(r.panel, { clearProps: 'height,overflow' });
        if (r.accentRule) gsap.set(r.accentRule, { scaleX: 1 });
        if (r.title) gsap.set(r.title, { clearProps: 'transform,color' });
        if (r.indexLabel) gsap.set(r.indexLabel, { color: '#C46B42' });
        if (r.countTag) gsap.set(r.countTag, { opacity: 1 });
        if (r.desc) gsap.set(r.desc, { clearProps: 'transform,opacity' });
        if (r.chips.length) gsap.set(r.chips, { clearProps: 'transform,opacity' });
        if (r.mediaWrap) gsap.set(r.mediaWrap, { clearProps: 'clipPath' });
        if (r.mediaImg) gsap.set(r.mediaImg, { scale: 1.2 });
        if (r.mediaTypo) gsap.set(r.mediaTypo, { clearProps: 'transform' });
      } else {
        setRestingClosed(idx);
      }
    });

    return () => {
      tls.forEach((tl) => tl?.kill?.());
      rowTlsRef.current = [];
    };
  }, [categories, getRowEls, setRestingClosed]);

  const animateOpen = useCallback(
    (idx, entryEdge = 'bottom') => {
      if (prefersReducedMotion()) return;
      const r = getRowEls(idx);
      if (!r?.panel || !r?.inner) return;

      rowTlsRef.current[idx]?.kill?.();
      openSetRef.current.add(idx);
      setOpenStates((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));

      const currentH = r.panel.getBoundingClientRect().height;
      const targetH = r.inner.scrollHeight;
      const fromClip = entryEdge === 'top' ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)';

      // Set starting clip only when opening from a fully closed state so mid-flight re-hover stays silky
      if (currentH < 8 && r.mediaWrap) {
        gsap.set(r.mediaWrap, { clipPath: fromClip });
      }
      gsap.set(r.panel, { height: currentH, overflow: 'hidden' });

      const tl = gsap.timeline({
        onComplete: () => {
          if (openSetRef.current.has(idx) && r.panel) {
            gsap.set(r.panel, { height: 'auto' });
          }
        },
      });

      tl.to(r.panel, { height: targetH, duration: 0.56, ease: 'power3.out' }, 0);
      if (r.accentRule) {
        tl.to(r.accentRule, { scaleX: 1, duration: 0.52, ease: 'power3.out' }, 0);
      }
      if (r.title) {
        tl.to(r.title, { x: 14, color: '#E9E5DD', duration: 0.48, ease: 'power3.out' }, 0);
      }
      if (r.indexLabel) {
        tl.to(r.indexLabel, { color: '#C46B42', duration: 0.36, ease: 'power2.out' }, 0);
      }
      if (r.countTag) {
        tl.to(r.countTag, { opacity: 1, duration: 0.36, ease: 'power2.out' }, 0);
      }
      if (r.desc) {
        tl.to(r.desc, { y: 0, opacity: 1, duration: 0.46, ease: 'power3.out' }, 0.08);
      }
      if (r.chips.length) {
        tl.to(
          r.chips,
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.025, ease: 'power3.out' },
          0.12
        );
      }
      if (r.mediaWrap) {
        tl.to(r.mediaWrap, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.58, ease: 'expo.out' }, 0.04);
      }
      if (r.mediaImg) {
        tl.to(r.mediaImg, { scale: 1.2, duration: 0.72, ease: 'power3.out' }, 0.04);
      }
      if (r.mediaTypo) {
        tl.to(r.mediaTypo, { y: 0, scale: 1, duration: 0.56, ease: 'power3.out' }, 0.06);
      }

      rowTlsRef.current[idx] = tl;
    },
    [getRowEls]
  );

  const animateClose = useCallback(
    (idx, exitEdge = 'top') => {
      if (prefersReducedMotion()) return;
      const r = getRowEls(idx);
      if (!r?.panel) return;

      rowTlsRef.current[idx]?.kill?.();
      openSetRef.current.delete(idx);
      setOpenStates((prev) => {
        if (!prev[idx]) return prev;
        const next = { ...prev };
        delete next[idx];
        return next;
      });

      const currentH = r.panel.getBoundingClientRect().height;
      const toClip = exitEdge === 'bottom' ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)';
      gsap.set(r.panel, { height: currentH, overflow: 'hidden' });

      const tl = gsap.timeline();

      if (r.desc) {
        tl.to(r.desc, { y: -8, opacity: 0, duration: 0.22, ease: 'power2.in' }, 0);
      }
      if (r.chips.length) {
        tl.to(r.chips, { y: -6, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0);
      }
      if (r.mediaWrap) {
        tl.to(r.mediaWrap, { clipPath: toClip, duration: 0.34, ease: 'power2.inOut' }, 0);
      }
      if (r.mediaImg) {
        tl.to(r.mediaImg, { scale: 1.32, duration: 0.38, ease: 'power2.inOut' }, 0);
      }
      if (r.mediaTypo) {
        tl.to(r.mediaTypo, { y: 14, scale: 1.04, duration: 0.3, ease: 'power2.in' }, 0);
      }
      tl.to(r.panel, { height: 0, duration: 0.42, ease: 'power3.inOut' }, 0.04);
      if (r.accentRule) {
        tl.to(r.accentRule, { scaleX: 0, duration: 0.36, ease: 'power2.inOut' }, 0.02);
      }
      if (r.title) {
        tl.to(
          r.title,
          { x: 0, color: 'rgba(233, 229, 221, 0.62)', duration: 0.38, ease: 'power2.inOut' },
          0.02
        );
      }
      if (r.indexLabel) {
        tl.to(r.indexLabel, { color: '#77736D', duration: 0.3, ease: 'power2.out' }, 0.02);
      }
      if (r.countTag) {
        tl.to(r.countTag, { opacity: 0.5, duration: 0.3, ease: 'power2.out' }, 0.02);
      }

      rowTlsRef.current[idx] = tl;
    },
    [getRowEls]
  );

  const handlePointerEnter = useCallback(
    (idx, e) => {
      if (e.pointerType !== 'mouse') return;
      hoveredRowIdxRef.current = idx;
      animateOpen(idx, getPointerEdge(e, e.currentTarget));
    },
    [animateOpen]
  );

  const handlePointerLeave = useCallback(
    (idx, e) => {
      if (e.pointerType !== 'mouse') return;
      if (hoveredRowIdxRef.current === idx) hoveredRowIdxRef.current = -1;
      animateClose(idx, getPointerEdge(e, e.currentTarget));
    },
    [animateClose]
  );

  // React immediately when rows scroll beneath a stationary cursor
  useEffect(() => {
    const edgeForY = (clientY, el) => {
      if (!el) return 'bottom';
      const rect = el.getBoundingClientRect();
      return clientY - rect.top > rect.height * 0.5 ? 'bottom' : 'top';
    };

    return subscribeScrollSync((p) => {
      if (prefersReducedMotion()) return;
      const section = sectionRef.current;
      if (!section) return;

      if (!p.active) {
        if (hoveredRowIdxRef.current >= 0) {
          const prev = hoveredRowIdxRef.current;
          hoveredRowIdxRef.current = -1;
          animateClose(prev, 'top');
        }
        return;
      }

      const topEl = document.elementFromPoint(p.x, p.y);
      const nextRow = topEl?.closest?.('[data-unfold-row]');
      const nextIdx =
        nextRow && section.contains(nextRow) ? rowRefs.current.indexOf(nextRow) : -1;
      const prevIdx = hoveredRowIdxRef.current;
      if (nextIdx === prevIdx) return;

      if (prevIdx >= 0) {
        animateClose(prevIdx, edgeForY(p.y, rowRefs.current[prevIdx]));
      }
      if (nextIdx >= 0) {
        animateOpen(nextIdx, edgeForY(p.y, rowRefs.current[nextIdx]));
      }
      hoveredRowIdxRef.current = nextIdx;
    });
  }, [animateClose, animateOpen]);

  const handleToggleClick = useCallback(
    (idx) => {
      if (openSetRef.current.has(idx)) {
        animateClose(idx, 'top');
      } else {
        openSetRef.current.forEach((otherIdx) => {
          if (otherIdx !== idx) animateClose(otherIdx, 'top');
        });
        animateOpen(idx, 'bottom');
      }
    },
    [animateClose, animateOpen]
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#0B0B0A] py-20 text-[#E9E5DD] sm:py-24 lg:py-28"
    >
      <div className="mx-auto flex w-full max-w-[1680px] flex-col px-5 sm:px-8 md:px-10">
        {/* Editorial Heading & Minimal Metadata (matches Projects heading & reveal) */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[rgba(233,229,221,0.14)] pb-8 lg:mb-12 lg:flex-row lg:items-end lg:pb-10">
          <div>
            <TypeReveal
              as="p"
              variant="settle"
              contentKey={`${site.skills?.eyebrow || '04 / Capability Archive'}-${categories.length}`}
              options={{ mode: 'scrub', y: 12, start: 'top 94%', end: 'top 64%', scrub: 0.4 }}
              className="font-mono text-[10.5px] tracking-[0.22em] text-[#C46B42] uppercase"
            >
              {`${site.skills?.eyebrow || '04 / Capability Archive'} — ${String(categories.length).padStart(2, '0')} DISCIPLINES`}
            </TypeReveal>
            <TypeReveal
              as="h2"
              variant="manifest"
              contentKey="skills-heading"
              options={{
                start: 'top 92%',
                end: 'top 48%',
                scrub: 0.45,
              }}
              className="font-display mt-2 text-[clamp(3.2rem,10vw,8.8rem)] leading-[0.9] tracking-[-0.02em] text-[#E9E5DD] uppercase"
            >
              Skills
            </TypeReveal>
          </div>

          <div className="flex flex-col gap-1.5 lg:items-end">
            <TypeReveal
              as="p"
              variant="bounceLeft"
              contentKey={site.skills?.subtitle || DEFAULT_SITE_SETTINGS.skills.subtitle}
              options={{
                start: 'top 94%',
                end: 'top 54%',
                scrub: 0.48,
              }}
              className="max-w-sm font-sans text-xs leading-relaxed text-[#AAA69E] sm:text-[13px] lg:text-right"
            >
              {site.skills?.subtitle || DEFAULT_SITE_SETTINGS.skills.subtitle}
            </TypeReveal>
            <span className="hidden font-mono text-[9.5px] tracking-[0.2em] text-[#77736D] uppercase lg:inline">
              Hover a row to unfold ↘
            </span>
          </div>
        </div>

        {/* Stacked Hover-Unfolding Editorial Rows */}
        <div className="border-t border-[rgba(233,229,221,0.14)]">
          {categories.map((cat, idx) => {
            const num = cat.index || String(idx + 1).padStart(2, '0');
            const items = Array.isArray(cat.items) ? cat.items : [];
            const media = resolveRowMedia(cat, idx);
            const isOpen = Boolean(openStates[idx]);

            return (
              <article
                key={cat.id || `${cat.title}-${idx}`}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                data-unfold-row
                onPointerEnter={(e) => handlePointerEnter(idx, e)}
                onPointerLeave={(e) => handlePointerLeave(idx, e)}
                className="relative border-b border-[rgba(233,229,221,0.14)]"
              >
                {/* Muted-orange hairline rule tracing row expansion */}
                <span
                  data-row-accent-rule
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-px z-10 h-[1.5px] origin-left bg-[#C46B42]"
                />

                {/* Compact Header Band */}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => handleToggleClick(idx)}
                  data-cursor-label={isOpen ? 'CLOSE' : 'UNFOLD'}
                  className="group flex w-full cursor-pointer items-baseline justify-between gap-4 py-5 text-left sm:py-6 lg:py-7"
                >
                  <div className="flex min-w-0 items-baseline gap-3.5 sm:gap-7">
                    <span
                      data-row-index
                      className="shrink-0 font-mono text-[11px] tracking-[0.2em] text-[#77736D] tabular-nums"
                    >
                      {num}
                    </span>
                    <h3
                      data-row-title
                      className="font-display break-words text-[clamp(1.75rem,4.6vw,3.9rem)] leading-[0.94] tracking-[-0.015em] text-[#E9E5DD] uppercase"
                    >
                      {cat.title}
                    </h3>
                  </div>

                  <span
                    data-row-count
                    className="shrink-0 font-mono text-[9.5px] tracking-[0.18em] text-[#AAA69E] uppercase tabular-nums"
                  >
                    {String(items.length).padStart(2, '0')} ITEMS
                  </span>
                </button>

                {/* Unfolding Editorial Content Panel */}
                <div data-row-panel className="overflow-hidden">
                  <div
                    data-row-inner
                    className="grid gap-6 pb-8 pt-1 sm:pb-9 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-9 lg:pt-2"
                  >
                    <div className="space-y-5 lg:col-span-7 lg:col-start-2">
                      {cat.description && (
                        <p
                          data-row-desc
                          className="max-w-[54ch] font-sans text-sm leading-[1.65] text-[#AAA69E] sm:text-[15px]"
                        >
                          {cat.description}
                        </p>
                      )}

                      {/* Editorial flowing technology index — zero cards, zero icons, zero percentages */}
                      <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-2 border-t border-[rgba(233,229,221,0.1)] pt-4">
                        {items.map((tech, tIdx) => (
                          <span
                            key={tech}
                            data-row-chip
                            className="inline-flex items-baseline gap-3.5 font-mono text-[11px] tracking-[0.12em] uppercase sm:text-xs"
                          >
                            <span className={tIdx === 0 ? 'text-[#C46B42]' : 'text-[#E9E5DD]/90'}>
                              {tech}
                            </span>
                            {tIdx < items.length - 1 && (
                              <span aria-hidden="true" className="text-[#77736D]">
                                /
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right-side Restrained Editorial Visual Preview */}
                    <div className="w-full max-w-[340px] lg:col-span-4 lg:col-start-9 lg:max-w-[320px] lg:justify-self-end">
                      <RowVisualPreview
                        media={media}
                        num={num}
                        title={cat.title}
                        items={items}
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
