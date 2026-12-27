import { useCallback, useEffect, useRef, useState } from 'react';
import engineeringArt from '../assets/hero-card-02.webp';
import infrastructureArt from '../assets/hero-card-04.webp';
import interactionsArt from '../assets/hero-card-03.webp';
import interfacesArt from '../assets/hero-card-01.webp';
import { useSite } from '../context/SiteContext.jsx';
import { gsap } from '../lib/gsap.js';
import { subscribeScrollSync } from '../lib/pointerState.js';
import { lockScroll } from '../lib/scrollLock.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import TypeReveal from './TypeReveal.jsx';

const SKILL_DISCIPLINES = [
  {
    id: 'interfaces',
    index: '01',
    title: 'INTERFACES',
    meta: 'Design Systems & React UI',
    tag: 'ARC // UI',
    description:
      'Responsive component architectures built around clear visual hierarchy, typographic precision, and effortless frame rates across every screen.',
    items: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
    image: interfacesArt,
    alt: 'Brutalist concrete monolith study representing interface architecture',
    cropOrigin: 'origin-[64%_88%]',
  },
  {
    id: 'engineering',
    index: '02',
    title: 'ENGINEERING',
    meta: 'APIs, Data & Full-Stack Core',
    tag: 'ARC // SYS',
    description:
      'Predictable server-side systems engineered around structured data models, hardened authentication, and resilient REST APIs.',
    items: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'REST APIs'],
    image: engineeringArt,
    alt: 'Monolithic volcanic core study representing backend engineering',
    cropOrigin: 'origin-[60%_86%]',
  },
  {
    id: 'interactions',
    index: '03',
    title: 'INTERACTIONS',
    meta: 'Motion Choreography & 3D',
    tag: 'ARC // IX',
    description:
      'Editorial art direction translated into scroll-linked choreography, tactile pointer physics, smooth scrolling, and real-time graphics.',
    items: ['GSAP', 'ScrollTrigger', 'Lenis', 'Three.js', 'React Three Fiber'],
    image: interactionsArt,
    alt: 'Classical sculpture glitch study representing motion and interaction',
    cropOrigin: 'origin-[62%_86%]',
  },
  {
    id: 'infrastructure',
    index: '04',
    title: 'INFRASTRUCTURE',
    meta: 'Tooling, Media & Delivery',
    tag: 'ARC // OPS',
    description:
      'Disciplined workflows for version control, interface prototyping, media optimization pipelines, and reliable production deployments.',
    items: ['Git', 'GitHub', 'Figma', 'Cloudinary', 'Deployment Workflows'],
    image: infrastructureArt,
    alt: 'Orbital planetary mechanics study representing infrastructure and pipelines',
    cropOrigin: 'origin-[60%_88%]',
  },
  {
    id: 'experiments',
    index: '05',
    title: 'EXPERIMENTS',
    meta: 'Creative Coding & Shaders',
    tag: 'ARC // LAB',
    description:
      'Ongoing sandboxes exploring procedural canvas systems, custom GLSL shaders, variable typography, and AI-assisted prototyping.',
    items: ['Canvas 2D', 'GLSL Shaders', 'Variable Fonts', 'Micro-Interactions', 'AI Workflows'],
    image: null,
    alt: '',
    cropOrigin: 'origin-center',
  },
];

const DEFAULT_SUBTITLE =
  'Curated index of engineering foundations, motion systems, and workflows used in production.';

function isFinePointerEvent(e) {
  return e?.pointerType === 'mouse';
}

function DisciplinePlate({ discipline, isPreview = false }) {
  if (discipline.image) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#171715]">
        {/* Crop past top-left baked index stamps from the source artwork */}
        <img
          src={discipline.image}
          alt={isPreview ? '' : discipline.alt}
          aria-hidden={isPreview || undefined}
          loading="lazy"
          decoding="async"
          className={`h-full w-full scale-[1.22] object-cover grayscale contrast-[1.12] brightness-[0.94] ${discipline.cropOrigin}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[rgba(233,229,221,0.12)] bg-[#111110]/90 px-3.5 py-2 font-mono text-[9px] tracking-[0.2em] text-[#E9E5DD]/85 uppercase"
        >
          <span>{discipline.tag}</span>
          <span className="text-[#C46B42]">
            {discipline.index} / {String(SKILL_DISCIPLINES.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden={isPreview || undefined}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#161614] p-5"
      style={{
        backgroundImage:
          'linear-gradient(rgba(233,229,221,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(233,229,221,0.055) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-[#AAA69E] uppercase">
        <span>{discipline.tag}</span>
        <span className="h-1.5 w-1.5 bg-[#C46B42]" />
      </div>

      {/* Architectural wireframe specimen study (zero gradients, zero glow) */}
      <svg
        viewBox="0 0 240 160"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <line x1="120" y1="0" x2="120" y2="160" stroke="rgba(233,229,221,0.1)" strokeWidth="0.75" />
        <line x1="0" y1="80" x2="240" y2="80" stroke="rgba(233,229,221,0.1)" strokeWidth="0.75" />
        <circle cx="120" cy="80" r="54" stroke="rgba(233,229,221,0.28)" strokeWidth="0.85" />
        <ellipse
          cx="120"
          cy="80"
          rx="86"
          ry="28"
          transform="rotate(-18 120 80)"
          stroke="rgba(233,229,221,0.2)"
          strokeWidth="0.8"
          strokeDasharray="3 4"
        />
        <ellipse
          cx="120"
          cy="80"
          rx="74"
          ry="20"
          transform="rotate(24 120 80)"
          stroke="rgba(196,107,66,0.55)"
          strokeWidth="0.9"
        />
        <circle cx="174" cy="64" r="3.5" fill="#C46B42" />
        <circle cx="120" cy="80" r="2.2" fill="#E9E5DD" />
      </svg>

      <div className="relative flex items-end justify-between border-t border-[rgba(233,229,221,0.12)] pt-2.5">
        <span className="font-display text-4xl leading-[0.82] text-[#E9E5DD]/90 tabular-nums">
          {discipline.index}
        </span>
        <span className="font-mono text-[9px] tracking-[0.2em] text-[#C46B42] uppercase">
          LAB // {String(discipline.items.length).padStart(2, '0')} ITEMS
        </span>
      </div>
    </div>
  );
}

function DisciplineDetailModal({ disciplineIndex, onClose, onSelectIndex }) {
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const contentRef = useRef(null);
  const prevIndexRef = useRef(disciplineIndex);
  const discipline =
    disciplineIndex !== null ? SKILL_DISCIPLINES[disciplineIndex] || null : null;

  useEffect(() => {
    if (disciplineIndex === null) return undefined;
    const release = lockScroll();
    closeBtnRef.current?.focus?.({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onSelectIndex((disciplineIndex + 1) % SKILL_DISCIPLINES.length);
      } else if (e.key === 'ArrowLeft') {
        onSelectIndex((disciplineIndex - 1 + SKILL_DISCIPLINES.length) % SKILL_DISCIPLINES.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      release();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [disciplineIndex, onClose, onSelectIndex]);

  useEffect(() => {
    if (disciplineIndex === null || prefersReducedMotion()) {
      prevIndexRef.current = disciplineIndex;
      return undefined;
    }

    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    const content = contentRef.current;
    const switched = prevIndexRef.current !== null && prevIndexRef.current !== disciplineIndex;
    prevIndexRef.current = disciplineIndex;

    if (!switched) {
      if (backdrop) {
        gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' });
      }
      if (panel) {
        gsap.fromTo(
          panel,
          { opacity: 0, y: 18, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: 'power3.out' }
        );
      }
    } else if (content) {
      gsap.fromTo(
        content,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out', overwrite: 'auto' }
      );
    }

    return () => {
      if (backdrop) gsap.killTweensOf(backdrop);
      if (panel) gsap.killTweensOf(panel);
      if (content) gsap.killTweensOf(content);
    };
  }, [disciplineIndex]);

  if (!discipline) return null;

  const total = SKILL_DISCIPLINES.length;
  const goPrev = () => onSelectIndex((disciplineIndex - 1 + total) % total);
  const goNext = () => onSelectIndex((disciplineIndex + 1) % total);

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-modal-title"
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#090909]/84 p-4 sm:p-8"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl border border-[rgba(233,229,221,0.16)] bg-[#111110] text-[#E9E5DD]"
      >
        <span aria-hidden="true" className="block h-[2px] w-full bg-[#C46B42]" />

        {/* Top hairline control bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[rgba(233,229,221,0.12)] px-5 py-3.5 sm:px-7">
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#C46B42] uppercase tabular-nums">
            {discipline.index} / {String(total).padStart(2, '0')} — {discipline.tag}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close skill preview"
            className="cursor-pointer font-mono text-[10px] tracking-[0.2em] text-[#AAA69E] uppercase transition-colors hover:text-[#E9E5DD]"
          >
            Close [Esc]
          </button>
        </div>

        {/* Unboxed editorial two-column discipline plate */}
        <div ref={contentRef} className="grid gap-6 p-5 sm:gap-8 sm:p-7 md:grid-cols-12 md:items-center">
          <div className="relative aspect-[4/4.2] w-full overflow-hidden border border-[rgba(233,229,221,0.12)] md:col-span-5">
            <DisciplinePlate discipline={discipline} />
          </div>

          <div className="flex flex-col justify-between gap-6 md:col-span-7">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#77736D] uppercase">
                {discipline.meta}
              </p>
              <h3
                id="skill-modal-title"
                className="font-display mt-2 text-[clamp(2.4rem,5vw,3.9rem)] leading-[0.9] tracking-[-0.015em] text-[#E9E5DD] uppercase"
              >
                {discipline.title}
              </h3>
              <p className="mt-4 max-w-[46ch] font-sans text-sm leading-[1.68] text-[#AAA69E] sm:text-[15px]">
                {discipline.description}
              </p>
            </div>

            <div className="border-t border-[rgba(233,229,221,0.12)] pt-4">
              <p className="mb-2.5 font-mono text-[9.5px] tracking-[0.2em] text-[#77736D] uppercase">
                Stack &amp; Focus
              </p>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 font-mono text-[11px] tracking-[0.12em] uppercase">
                {discipline.items.map((item, idx) => (
                  <span key={item} className="inline-flex items-baseline gap-3">
                    <span className={idx === 0 ? 'text-[#C46B42]' : 'text-[#E9E5DD]/90'}>
                      {item}
                    </span>
                    {idx < discipline.items.length - 1 && (
                      <span aria-hidden="true" className="text-[#77736D]">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer index switcher */}
        <div className="flex items-center justify-between border-t border-[rgba(233,229,221,0.12)] px-5 py-3.5 font-mono text-[10px] tracking-[0.2em] uppercase sm:px-7">
          <button
            type="button"
            onClick={goPrev}
            className="cursor-pointer text-[#AAA69E] transition-colors hover:text-[#C46B42]"
          >
            ← Prev
          </button>
          <span className="text-[#77736D] tabular-nums">
            {discipline.index} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={goNext}
            className="cursor-pointer text-[#AAA69E] transition-colors hover:text-[#C46B42]"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Editorial Horizontal Index Skills Section with a GSAP-choreographed floating
 * preview window and circular muted-orange VIEW indicator on desktop, and
 * tap-to-preview modal inspection on mobile/touch or click.
 */
export default function SkillsSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const rowRefs = useRef([]);
  const previewRef = useRef(null);
  const reelRef = useRef(null);
  const badgeRef = useRef(null);
  const activeIdxRef = useRef(-1);
  const previewVisibleRef = useRef(false);
  const quickRef = useRef(null);
  const [selectedIdx, setSelectedIdx] = useState(null);

  const getRowEls = useCallback((idx) => {
    const row = rowRefs.current[idx];
    if (!row) return null;
    return {
      row,
      button: row.querySelector('[data-skill-btn]'),
      rule: row.querySelector('[data-skill-rule]'),
      index: row.querySelector('[data-skill-index]'),
      title: row.querySelector('[data-skill-title]'),
      meta: row.querySelector('[data-skill-meta]'),
      arrow: row.querySelector('[data-skill-arrow]'),
    };
  }, []);

  const applyRowStates = useCallback(
    (activeIdx) => {
      const reduced = prefersReducedMotion();
      const hasActive = activeIdx >= 0;

      SKILL_DISCIPLINES.forEach((_, idx) => {
        const els = getRowEls(idx);
        if (!els) return;
        const isActive = idx === activeIdx;
        const dur = reduced ? 0 : isActive ? 0.38 : 0.32;
        const targetOpacity = !hasActive || isActive ? 1 : 0.28;

        if (els.button) {
          gsap.to(els.button, {
            opacity: targetOpacity,
            duration: dur,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
        if (els.rule) {
          gsap.to(els.rule, {
            scaleX: isActive ? 1 : 0,
            duration: reduced ? 0 : 0.44,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
        if (els.index) {
          gsap.to(els.index, {
            color: isActive ? '#C46B42' : '#77736D',
            duration: dur,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
        if (els.title) {
          gsap.to(els.title, {
            x: reduced ? 0 : isActive ? 12 : 0,
            duration: reduced ? 0 : 0.44,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
        if (els.meta) {
          gsap.to(els.meta, {
            color: isActive ? '#E9E5DD' : '#AAA69E',
            duration: dur,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
        if (els.arrow) {
          gsap.to(els.arrow, {
            x: reduced ? 0 : isActive ? 4 : 0,
            y: reduced ? 0 : isActive ? -4 : 0,
            color: isActive ? '#C46B42' : '#77736D',
            duration: reduced ? 0 : 0.38,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
      });
    },
    [getRowEls]
  );

  const computePreviewTarget = useCallback((clientX, clientY) => {
    const listEl = listRef.current;
    const previewEl = previewRef.current;
    if (!listEl || !previewEl) return { x: clientX, y: clientY, bx: 0, by: 0 };

    const listRect = listEl.getBoundingClientRect();
    const pw = previewEl.offsetWidth || 320;
    const ph = previewEl.offsetHeight || 336;

    // Follow cursor 1:1 horizontally, clamped cleanly to the skill list boundaries
    const minX = Math.max(pw * 0.5, listRect.left + pw * 0.5);
    const maxX = Math.min(window.innerWidth - pw * 0.5, listRect.right - pw * 0.5);
    const targetX = maxX >= minX ? Math.max(minX, Math.min(maxX, clientX)) : (minX + maxX) * 0.5;

    const minY = Math.min(window.innerHeight * 0.5, 88 + ph * 0.5);
    const maxY = Math.max(minY, window.innerHeight - 28 - ph * 0.5);
    const targetY = Math.max(minY, Math.min(maxY, clientY));

    // Subtle trailing feel: badge tracks closer to cursor while image trails smoothly behind
    const bw = badgeRef.current?.offsetWidth || 78;
    const bh = badgeRef.current?.offsetHeight || 78;
    const minBadgeX = Math.max(bw * 0.5, listRect.left + bw * 0.5);
    const maxBadgeX = Math.min(window.innerWidth - bw * 0.5, listRect.right - bw * 0.5);
    const bx = maxBadgeX >= minBadgeX ? Math.max(minBadgeX, Math.min(maxBadgeX, clientX)) : targetX;
    const minBadgeY = Math.min(window.innerHeight * 0.5, 88 + bh * 0.5);
    const maxBadgeY = Math.max(minBadgeY, window.innerHeight - 28 - bh * 0.5);
    const by = Math.max(minBadgeY, Math.min(maxBadgeY, clientY));

    const overPreview =
      (Math.abs(clientX - targetX) <= pw * 0.5 && Math.abs(clientY - targetY) <= ph * 0.5) ||
      (Math.abs(clientX - bx) <= bw * 0.5 && Math.abs(clientY - by) <= bh * 0.5);

    return { x: targetX, y: targetY, bx, by, overPreview };
  }, []);

  const syncCursorSuppression = useCallback((overPreview) => {
    const listEl = listRef.current;
    if (!listEl) return;
    if (overPreview) listEl.setAttribute('data-cursor', 'hidden');
    else listEl.removeAttribute('data-cursor');
  }, []);

  const showOrSwitchPreview = useCallback(
    (idx, clientX, clientY) => {
      const previewEl = previewRef.current;
      const reelEl = reelRef.current;
      const badgeEl = badgeRef.current;
      const q = quickRef.current;
      const reduced = prefersReducedMotion();

      const wasHidden = !previewVisibleRef.current;
      const changedIdx = activeIdxRef.current !== idx;
      activeIdxRef.current = idx;
      applyRowStates(idx);

      if (!previewEl || !reelEl || !q) return;

      const { x, y, bx, by, overPreview } = computePreviewTarget(clientX, clientY);
      syncCursorSuppression(overPreview);

      if (wasHidden) {
        previewVisibleRef.current = true;
        gsap.set(previewEl, { x, y, xPercent: -50, yPercent: -50 });
        gsap.set(reelEl, { yPercent: -idx * 100 });
        if (badgeEl) gsap.set(badgeEl, { x: bx, y: by, xPercent: -50, yPercent: -50 });

        if (reduced) {
          gsap.set(previewEl, { autoAlpha: 1, scale: 1 });
          if (badgeEl) gsap.set(badgeEl, { scale: 1, autoAlpha: 1 });
        } else {
          gsap.fromTo(
            previewEl,
            { autoAlpha: 0, scale: 0.86 },
            { autoAlpha: 1, scale: 1, duration: 0.44, ease: 'power3.out', overwrite: 'auto' }
          );
          if (badgeEl) {
            gsap.fromTo(
              badgeEl,
              { scale: 0, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.36, delay: 0.04, ease: 'power3.out', overwrite: 'auto' }
            );
          }
        }
      } else {
        if (reduced) {
          gsap.set(previewEl, { x, y });
          if (badgeEl) gsap.set(badgeEl, { x: bx, y: by });
        } else {
          q.x(x);
          q.y(y);
          q.bx(bx);
          q.by(by);
        }

        if (changedIdx) {
          if (reduced) {
            gsap.set(reelEl, { yPercent: -idx * 100 });
          } else {
            gsap.to(reelEl, {
              yPercent: -idx * 100,
              duration: 0.56,
              ease: 'power3.inOut',
              overwrite: 'auto',
            });
            gsap.fromTo(
              previewEl,
              { scale: 0.965 },
              { scale: 1, duration: 0.44, ease: 'power3.out', overwrite: 'auto' }
            );
          }
        }
      }
    },
    [applyRowStates, computePreviewTarget, syncCursorSuppression]
  );

  const dismissPreview = useCallback(() => {
    const previewEl = previewRef.current;
    const badgeEl = badgeRef.current;
    syncCursorSuppression(false);
    activeIdxRef.current = -1;
    applyRowStates(-1);

    if (!previewVisibleRef.current || !previewEl) return;
    previewVisibleRef.current = false;

    if (prefersReducedMotion()) {
      gsap.set(previewEl, { autoAlpha: 0, scale: 1 });
      if (badgeEl) gsap.set(badgeEl, { scale: 0, autoAlpha: 0 });
      return;
    }

    if (badgeEl) {
      gsap.to(badgeEl, {
        scale: 0,
        autoAlpha: 0,
        duration: 0.2,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }
    gsap.to(previewEl, {
      autoAlpha: 0,
      scale: 0.86,
      duration: 0.3,
      ease: 'power2.in',
      overwrite: 'auto',
    });
  }, [applyRowStates, syncCursorSuppression]);

  // Dismiss floating preview immediately if detail modal opens
  useEffect(() => {
    if (selectedIdx !== null) dismissPreview();
  }, [selectedIdx, dismissPreview]);

  // Initialize GSAP quickTo controllers, initial resting styles, and cleanup
  useEffect(() => {
    const previewEl = previewRef.current;
    const badgeEl = badgeRef.current;
    const reelEl = reelRef.current;

    if (previewEl) {
      gsap.set(previewEl, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.86 });
    }
    if (badgeEl) {
      gsap.set(badgeEl, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
    }

    SKILL_DISCIPLINES.forEach((_, idx) => {
      const els = getRowEls(idx);
      if (els?.rule) gsap.set(els.rule, { scaleX: 0, transformOrigin: '0% 50%' });
    });

    if (previewEl && badgeEl) {
      quickRef.current = {
        x: gsap.quickTo(previewEl, 'x', { duration: 0.54, ease: 'power3.out' }),
        y: gsap.quickTo(previewEl, 'y', { duration: 0.54, ease: 'power3.out' }),
        bx: gsap.quickTo(badgeEl, 'x', { duration: 0.3, ease: 'power3.out' }),
        by: gsap.quickTo(badgeEl, 'y', { duration: 0.3, ease: 'power3.out' }),
      };
    }

    return () => {
      quickRef.current = null;
      listRef.current?.removeAttribute('data-cursor');
      if (previewEl) gsap.killTweensOf(previewEl);
      if (reelEl) gsap.killTweensOf(reelEl);
      if (badgeEl) gsap.killTweensOf(badgeEl);
      rowRefs.current.forEach((row) => {
        if (!row) return;
        gsap.killTweensOf(
          row.querySelectorAll(
            '[data-skill-btn], [data-skill-rule], [data-skill-index], [data-skill-title], [data-skill-meta], [data-skill-arrow]'
          )
        );
      });
    };
  }, [getRowEls]);

  // Keep hovered row and floating preview synced when page scrolls under a stationary pointer
  useEffect(() => {
    return subscribeScrollSync((p) => {
      const listEl = listRef.current;
      if (!listEl || selectedIdx !== null) return;

      if (!p.active || window.innerWidth < 768) {
        if (activeIdxRef.current >= 0) dismissPreview();
        return;
      }

      const topEl = document.elementFromPoint(p.x, p.y);
      const nextRow = topEl?.closest?.('[data-skill-row]');
      const nextIdx =
        nextRow && listEl.contains(nextRow) ? rowRefs.current.indexOf(nextRow) : -1;

      if (nextIdx >= 0) {
        showOrSwitchPreview(nextIdx, p.x, p.y);
      } else if (activeIdxRef.current >= 0) {
        dismissPreview();
      }
    });
  }, [dismissPreview, selectedIdx, showOrSwitchPreview]);

  const handleRowPointerEnter = useCallback(
    (idx, e) => {
      if (!isFinePointerEvent(e) || window.innerWidth < 768 || selectedIdx !== null) return;
      showOrSwitchPreview(idx, e.clientX, e.clientY);
    },
    [selectedIdx, showOrSwitchPreview]
  );

  const handleListPointerMove = useCallback(
    (e) => {
      if (!isFinePointerEvent(e) || window.innerWidth < 768 || selectedIdx !== null) return;
      const idx = activeIdxRef.current;
      if (idx < 0 || !previewVisibleRef.current) return;
      const q = quickRef.current;
      const previewEl = previewRef.current;
      const badgeEl = badgeRef.current;
      if (!q || !previewEl) return;

      const { x, y, bx, by, overPreview } = computePreviewTarget(e.clientX, e.clientY);
      syncCursorSuppression(overPreview);
      if (prefersReducedMotion()) {
        gsap.set(previewEl, { x, y });
        if (badgeEl) gsap.set(badgeEl, { x: bx, y: by });
      } else {
        q.x(x);
        q.y(y);
        q.bx(bx);
        q.by(by);
      }
    },
    [computePreviewTarget, selectedIdx, syncCursorSuppression]
  );

  const handleListPointerLeave = useCallback(
    (e) => {
      if (!isFinePointerEvent(e)) return;
      dismissPreview();
    },
    [dismissPreview]
  );

  const handleRowFocus = useCallback(
    (idx) => {
      if (activeIdxRef.current === idx || selectedIdx !== null) return;
      applyRowStates(idx);
      activeIdxRef.current = idx;
    },
    [applyRowStates, selectedIdx]
  );

  const handleRowBlur = useCallback(() => {
    if (previewVisibleRef.current) return;
    activeIdxRef.current = -1;
    applyRowStates(-1);
  }, [applyRowStates]);

  const subtitle = site.skills?.subtitle || DEFAULT_SUBTITLE;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#111110] py-20 text-[#E9E5DD] sm:py-24 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-[1680px] flex-col px-5 sm:px-8 md:px-10">
        {/* Editorial Heading & Minimal Metadata */}
        <div className="mb-8 flex flex-col justify-between gap-6 pb-2 lg:mb-10 lg:flex-row lg:items-end lg:pb-4">
          <div>
            <TypeReveal
              as="p"
              variant="settle"
              contentKey={`skills-eyebrow-${SKILL_DISCIPLINES.length}`}
              options={{ mode: 'scrub', y: 12, start: 'top 94%', end: 'top 64%', scrub: 0.4 }}
              className="font-mono text-[10.5px] tracking-[0.22em] text-[#C46B42] uppercase"
            >
              {site.skills?.eyebrow || '04 / Capability Archive'}
              <span className="whitespace-nowrap"> — 05 DISCIPLINES</span>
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
              contentKey={subtitle}
              options={{
                start: 'top 94%',
                end: 'top 54%',
                scrub: 0.48,
              }}
              className="max-w-sm font-sans text-xs leading-relaxed text-[#AAA69E] sm:text-[13px] lg:text-right"
            >
              {subtitle}
            </TypeReveal>
            <span className="font-mono text-[9.5px] tracking-[0.2em] text-[#77736D] uppercase">
              <span className="hidden md:inline">Hover to preview · Click to inspect ↘</span>
              <span className="md:hidden">Tap any discipline to preview ↘</span>
            </span>
          </div>
        </div>

        {/* Full-Width Editorial Index Rows */}
        <div
          ref={listRef}
          onPointerMove={handleListPointerMove}
          onPointerLeave={handleListPointerLeave}
          className="relative border-t border-[rgba(233,229,221,0.12)]"
        >
          {SKILL_DISCIPLINES.map((discipline, idx) => (
            <div
              key={discipline.id}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              data-skill-row
              onPointerEnter={(e) => handleRowPointerEnter(idx, e)}
              className="relative border-b border-[rgba(233,229,221,0.12)]"
            >
              {/* Active muted-orange hairline rule */}
              <span
                data-skill-rule
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -top-px z-10 h-px origin-left bg-[#C46B42]"
              />

              <button
                type="button"
                data-skill-btn
                onClick={() => setSelectedIdx(idx)}
                onFocus={() => handleRowFocus(idx)}
                onBlur={handleRowBlur}
                aria-label={`${discipline.index} ${discipline.title} — ${discipline.meta}. Open discipline preview.`}
                className="flex w-full cursor-pointer flex-col gap-3 py-8 text-left focus-visible:outline-offset-[-2px] sm:py-11 md:flex-row md:items-center md:justify-between md:gap-8 lg:py-14"
              >
                <span className="flex min-w-0 items-baseline gap-4 sm:gap-7 md:gap-9">
                  <span
                    data-skill-index
                    className="shrink-0 font-mono text-[11px] tracking-[0.22em] text-[#77736D] tabular-nums"
                  >
                    {discipline.index}
                  </span>
                  <span
                    data-skill-title
                    className="font-display break-words text-[clamp(2.25rem,5.2vw,5rem)] leading-[0.9] tracking-[-0.015em] text-[#E9E5DD] uppercase will-change-transform"
                  >
                    {discipline.title}
                  </span>
                </span>

                <span className="flex shrink-0 items-center justify-between gap-5 pl-[calc(2ch+1rem)] sm:pl-[calc(2ch+1.75rem)] md:justify-end md:gap-7 md:pl-0 lg:gap-10">
                  <span
                    data-skill-meta
                    className="font-sans text-xs tracking-[0.01em] text-[#AAA69E] sm:text-[13.5px] md:text-right lg:text-[14px]"
                  >
                    {discipline.meta}
                  </span>
                  <span
                    data-skill-arrow
                    aria-hidden="true"
                    className="inline-block font-mono text-sm text-[#77736D] will-change-transform sm:text-base"
                  >
                    ↗
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Desktop Floating Editorial Preview Window (trails smoothly behind cursor) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden aspect-[1/1.05] w-[clamp(236px,24vw,356px)] overflow-hidden border border-[rgba(233,229,221,0.16)] bg-[#171715] shadow-[0_32px_80px_rgba(0,0,0,0.6)] will-change-transform md:block"
      >
        <div ref={reelRef} className="flex h-full w-full flex-col will-change-transform">
          {SKILL_DISCIPLINES.map((discipline) => (
            <div key={discipline.id} className="h-full w-full shrink-0">
              <DisciplinePlate discipline={discipline} isPreview />
            </div>
          ))}
        </div>
      </div>

      {/* Independent VIEW cursor badge (leads ahead of the trailing preview image) */}
      <span
        ref={badgeRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[41] hidden h-[78px] w-[78px] items-center justify-center rounded-full bg-[#C46B42] font-mono text-[10px] font-semibold tracking-[0.2em] text-[#090909] uppercase will-change-transform md:flex"
      >
        VIEW
      </span>

      {/* Interactive Discipline Detail Modal (Desktop Click & Mobile Tap-to-Preview) */}
      <DisciplineDetailModal
        disciplineIndex={selectedIdx}
        onClose={() => setSelectedIdx(null)}
        onSelectIndex={setSelectedIdx}
      />
    </section>
  );
}
