import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import engineeringArt from '../assets/hero-card-02.webp';
import infrastructureArt from '../assets/hero-card-04.webp';
import interactionsArt from '../assets/hero-card-03.webp';
import interfacesArt from '../assets/hero-card-01.webp';
import { useSite } from '../context/SiteContext.jsx';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSite.js';
import { gsap } from '../lib/gsap.js';
import { subscribeScrollSync } from '../lib/pointerState.js';
import { lockScroll } from '../lib/scrollLock.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import TypeReveal from './TypeReveal.jsx';

const FALLBACK_ART = [
  { src: interfacesArt, cropOrigin: 'origin-[64%_88%]' },
  { src: engineeringArt, cropOrigin: 'origin-[60%_86%]' },
  { src: interactionsArt, cropOrigin: 'origin-[62%_86%]' },
  { src: infrastructureArt, cropOrigin: 'origin-[60%_88%]' },
  null,
];

const DEFAULT_SUBTITLE =
  'Curated index of engineering foundations, motion systems, and workflows used in production.';

function isFinePointerEvent(e) {
  return e?.pointerType === 'mouse';
}

function SkillPlateFooter({ title }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 px-3.5 py-3 pr-20"
    >
      <span className="inline-block h-1.5 w-1.5 shrink-0 bg-[#C46B42]" />
      <span className="truncate font-mono text-[10px] tracking-[0.22em] text-[#E9E5DD] uppercase mix-blend-difference">
        {title}
      </span>
    </div>
  );
}

function SkillPlate({ skill, isPreview = false }) {
  if (skill.imageUrl) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#171715]">
        <img
          src={skill.imageUrl}
          alt={isPreview ? '' : skill.title}
          aria-hidden={isPreview || undefined}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <SkillPlateFooter title={skill.title} />
      </div>
    );
  }

  if (skill.fallbackArt) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#171715]">
        {/* Crop past top-left baked index stamps from the bundled fallback artwork */}
        <img
          src={skill.fallbackArt.src}
          alt={isPreview ? '' : skill.title}
          aria-hidden={isPreview || undefined}
          loading="lazy"
          decoding="async"
          className={`h-full w-full scale-[1.22] object-cover grayscale contrast-[1.12] brightness-[0.94] ${skill.fallbackArt.cropOrigin}`}
        />
        <SkillPlateFooter title={skill.title} />
      </div>
    );
  }

  return (
    <div
      aria-hidden={isPreview || undefined}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#161614]"
      style={{
        backgroundImage:
          'linear-gradient(rgba(233,229,221,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(233,229,221,0.055) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      {/* Architectural wireframe specimen study (zero gradients, zero glow) */}
      <svg
        viewBox="0 0 240 160"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <line x1="120" y1="0" x2="120" y2="160" stroke="rgba(233,229,221,0.1)" strokeWidth="0.75" />
        <line x1="0" y1="80" x2="240" y2="80" stroke="rgba(233,229,221,0.1)" strokeWidth="0.75" />
        <circle cx="120" cy="76" r="52" stroke="rgba(233,229,221,0.28)" strokeWidth="0.85" />
        <ellipse
          cx="120"
          cy="76"
          rx="84"
          ry="26"
          transform="rotate(-18 120 76)"
          stroke="rgba(233,229,221,0.2)"
          strokeWidth="0.8"
          strokeDasharray="3 4"
        />
        <ellipse
          cx="120"
          cy="76"
          rx="72"
          ry="19"
          transform="rotate(24 120 76)"
          stroke="rgba(196,107,66,0.55)"
          strokeWidth="0.9"
        />
        <circle cx="172" cy="60" r="3.5" fill="#C46B42" />
        <circle cx="120" cy="76" r="2.2" fill="#E9E5DD" />
      </svg>

      <SkillPlateFooter title={skill.title} />
    </div>
  );
}

function SkillDetailModal({ skills, skillIndex, onClose, onSelectIndex }) {
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const contentRef = useRef(null);
  const prevIndexRef = useRef(skillIndex);
  const skill = skillIndex !== null ? skills[skillIndex] || null : null;
  const total = skills.length;

  useEffect(() => {
    if (skillIndex === null || !skill) return undefined;
    const release = lockScroll();
    closeBtnRef.current?.focus?.({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && total > 1) {
        onSelectIndex((skillIndex + 1) % total);
      } else if (e.key === 'ArrowLeft' && total > 1) {
        onSelectIndex((skillIndex - 1 + total) % total);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      release();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [skillIndex, skill, total, onClose, onSelectIndex]);

  useEffect(() => {
    if (skillIndex === null || !skill || prefersReducedMotion()) {
      prevIndexRef.current = skillIndex;
      return undefined;
    }

    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    const content = contentRef.current;
    const switched = prevIndexRef.current !== null && prevIndexRef.current !== skillIndex;
    prevIndexRef.current = skillIndex;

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
  }, [skillIndex, skill]);

  if (!skill) return null;

  const goPrev = () => onSelectIndex((skillIndex - 1 + total) % total);
  const goNext = () => onSelectIndex((skillIndex + 1) % total);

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
          <span className="truncate font-mono text-[10px] tracking-[0.22em] text-[#C46B42] uppercase tabular-nums">
            {skill.index} — {skill.title}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close skill preview"
            className="shrink-0 cursor-pointer font-mono text-[10px] tracking-[0.2em] text-[#AAA69E] uppercase transition-colors hover:text-[#E9E5DD]"
          >
            Close [Esc]
          </button>
        </div>

        {/* Unboxed editorial two-column skill plate */}
        <div ref={contentRef} className="grid gap-8 p-5 sm:gap-10 sm:p-7 md:grid-cols-12 md:items-center">
          <div className="relative aspect-[4/4.2] w-full overflow-hidden border border-[rgba(233,229,221,0.12)] md:col-span-5">
            <SkillPlate skill={skill} />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-3 z-20 select-none font-display text-[3.8rem] leading-[0.78] tracking-[-0.03em] text-[#C46B42] tabular-nums sm:bottom-2.5 sm:right-3.5 sm:text-[4.5rem]"
            >
              {skill.index}
            </span>
          </div>

          <div className="flex flex-col justify-center gap-3 md:col-span-7">
            {skill.meta && (
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#77736D] uppercase">
                {skill.meta}
              </p>
            )}
            <h3
              id="skill-modal-title"
              className="font-display text-[clamp(2.4rem,5vw,3.9rem)] leading-[0.9] tracking-[-0.015em] text-[#E9E5DD] uppercase"
            >
              {skill.title}
            </h3>
            {skill.description && (
              <p className="mt-2 max-w-[46ch] font-sans text-sm leading-[1.7] text-[#AAA69E] sm:text-[15.5px]">
                {skill.description}
              </p>
            )}
          </div>
        </div>

        {/* Footer index switcher */}
        <div className="flex items-center justify-between border-t border-[rgba(233,229,221,0.12)] px-5 py-3.5 font-mono text-[10px] tracking-[0.2em] uppercase sm:px-7">
          <button
            type="button"
            disabled={total <= 1}
            onClick={goPrev}
            className="cursor-pointer text-[#AAA69E] transition-colors hover:text-[#C46B42] disabled:cursor-not-allowed disabled:opacity-35"
          >
            ← Prev
          </button>
          <span className="text-[#77736D] tabular-nums">
            {skill.index} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            disabled={total <= 1}
            onClick={goNext}
            className="cursor-pointer text-[#AAA69E] transition-colors hover:text-[#C46B42] disabled:cursor-not-allowed disabled:opacity-35"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Editorial Horizontal Index Skills Section powered by CMS site settings.
 * Each row represents a single skill with its own admin-configurable hover
 * image, number, subtitle, and View modal description.
 */
export default function SkillsSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const rowRefs = useRef([]);
  const previewRef = useRef(null);
  const previewNumRef = useRef(null);
  const slideRefs = useRef([]);
  const badgeRef = useRef(null);
  const activeIdxRef = useRef(-1);
  const previewVisibleRef = useRef(false);
  const quickRef = useRef(null);
  const [selectedIdx, setSelectedIdx] = useState(null);

  const skills = useMemo(() => {
    const raw =
      Array.isArray(site.skills?.categories) && site.skills.categories.length > 0
        ? site.skills.categories
        : DEFAULT_SITE_SETTINGS.skills.categories;

    return raw
      .filter((entry) => entry && typeof entry.title === 'string' && entry.title.trim())
      .map((entry, idx) => ({
        id: entry.id || `skill-${idx + 1}`,
        index: (entry.index || '').trim() || String(idx + 1).padStart(2, '0'),
        title: entry.title.trim(),
        meta: typeof entry.meta === 'string' ? entry.meta.trim() : '',
        description: typeof entry.description === 'string' ? entry.description.trim() : '',
        imageUrl: typeof entry.imageUrl === 'string' ? entry.imageUrl.trim() : '',
        fallbackArt: FALLBACK_ART[idx] || null,
      }));
  }, [site.skills?.categories]);

  // Keep selected index valid if skills list shrinks after admin update
  useEffect(() => {
    if (selectedIdx !== null && selectedIdx >= skills.length) {
      setSelectedIdx(null);
    }
  }, [selectedIdx, skills.length]);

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

      skills.forEach((_, idx) => {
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
    [getRowEls, skills]
  );

  const computePreviewTarget = useCallback((clientX, clientY) => {
    const listEl = listRef.current;
    const previewEl = previewRef.current;
    if (!listEl || !previewEl) return { x: clientX, y: clientY, bx: clientX, by: clientY, overPreview: false };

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
      const previewNumEl = previewNumRef.current;
      const badgeEl = badgeRef.current;
      const slides = slideRefs.current;
      const q = quickRef.current;
      const reduced = prefersReducedMotion();

      const wasHidden = !previewVisibleRef.current;
      const prevIdx = activeIdxRef.current;
      const changedIdx = prevIdx !== idx;
      activeIdxRef.current = idx;
      applyRowStates(idx);

      if (!previewEl || !q) return;

      const activeSkill = skills[idx];
      if (previewNumEl && activeSkill) {
        previewNumEl.textContent = activeSkill.index;
      }

      const { x, y, bx, by, overPreview } = computePreviewTarget(clientX, clientY);
      syncCursorSuppression(overPreview);

      if (wasHidden) {
        previewVisibleRef.current = true;
        gsap.set(previewEl, { x, y, xPercent: -50, yPercent: -50 });
        if (badgeEl) gsap.set(badgeEl, { x: bx, y: by, xPercent: -50, yPercent: -50 });
        if (previewNumEl) gsap.set(previewNumEl, { y: 0, opacity: 1 });

        // Show only the active slide so adjacent slides can never bleed through subpixel edges
        slides.forEach((slide, sIdx) => {
          if (!slide) return;
          gsap.killTweensOf(slide);
          if (sIdx === idx) {
            gsap.set(slide, { yPercent: 0, scale: 1, zIndex: 2, autoAlpha: 1 });
          } else {
            gsap.set(slide, { yPercent: 0, scale: 1, zIndex: 0, autoAlpha: 0 });
          }
        });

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
          const incoming = slides[idx];
          const outgoing = prevIdx >= 0 ? slides[prevIdx] : null;
          const movingDown = prevIdx < 0 || idx > prevIdx;

          slides.forEach((slide, sIdx) => {
            if (!slide || sIdx === idx || sIdx === prevIdx) return;
            gsap.killTweensOf(slide);
            gsap.set(slide, { yPercent: 0, scale: 1, zIndex: 0, autoAlpha: 0 });
          });

          if (reduced) {
            if (outgoing) gsap.set(outgoing, { yPercent: 0, scale: 1, zIndex: 0, autoAlpha: 0 });
            if (incoming) gsap.set(incoming, { yPercent: 0, scale: 1, zIndex: 2, autoAlpha: 1 });
          } else {
            if (outgoing && outgoing !== incoming) {
              gsap.killTweensOf(outgoing);
              gsap.set(outgoing, { zIndex: 1, autoAlpha: 1 });
              gsap.to(outgoing, {
                yPercent: movingDown ? -100 : 100,
                duration: 0.52,
                ease: 'power3.inOut',
                onComplete: () => {
                  if (activeIdxRef.current !== prevIdx) {
                    gsap.set(outgoing, { autoAlpha: 0, yPercent: 0, zIndex: 0 });
                  }
                },
              });
            }
            if (incoming) {
              gsap.killTweensOf(incoming);
              gsap.fromTo(
                incoming,
                { yPercent: movingDown ? 100 : -100, scale: 1.05, zIndex: 2, autoAlpha: 1 },
                {
                  yPercent: 0,
                  scale: 1,
                  duration: 0.52,
                  ease: 'power3.inOut',
                  onComplete: () => {
                    slides.forEach((slide, sIdx) => {
                      if (!slide || sIdx === activeIdxRef.current) return;
                      gsap.set(slide, { autoAlpha: 0, yPercent: 0, scale: 1, zIndex: 0 });
                    });
                  },
                }
              );
            }
            gsap.fromTo(
              previewEl,
              { scale: 0.965 },
              { scale: 1, duration: 0.44, ease: 'power3.out', overwrite: 'auto' }
            );
            if (previewNumEl) {
              gsap.fromTo(
                previewNumEl,
                { y: 12, opacity: 0.35 },
                { y: 0, opacity: 1, duration: 0.34, ease: 'power3.out', overwrite: 'auto' }
              );
            }
          }
        }
      }
    },
    [applyRowStates, computePreviewTarget, skills, syncCursorSuppression]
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

  // Initialize GSAP quickTo controllers, resting row rules, and cleanup
  useEffect(() => {
    const previewEl = previewRef.current;
    const previewNumEl = previewNumRef.current;
    const badgeEl = badgeRef.current;
    const slides = slideRefs.current;
    rowRefs.current.length = skills.length;
    slides.length = skills.length;

    if (previewEl) {
      gsap.set(previewEl, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.86 });
    }
    if (badgeEl) {
      gsap.set(badgeEl, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
    }
    slides.forEach((slide, idx) => {
      if (!slide) return;
      gsap.set(slide, { yPercent: 0, scale: 1, zIndex: idx === 0 ? 2 : 0, autoAlpha: idx === 0 ? 1 : 0 });
    });

    skills.forEach((_, idx) => {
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
      if (previewNumEl) gsap.killTweensOf(previewNumEl);
      slides.forEach((slide) => {
        if (slide) gsap.killTweensOf(slide);
      });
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
  }, [getRowEls, skills]);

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

      if (nextIdx >= 0 && nextIdx < skills.length) {
        showOrSwitchPreview(nextIdx, p.x, p.y);
      } else if (activeIdxRef.current >= 0) {
        dismissPreview();
      }
    });
  }, [dismissPreview, selectedIdx, showOrSwitchPreview, skills.length]);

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
  const countLabel = String(skills.length).padStart(2, '0');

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
              contentKey={`skills-eyebrow-${countLabel}`}
              options={{ mode: 'scrub', y: 12, start: 'top 94%', end: 'top 64%', scrub: 0.4 }}
              className="font-mono text-[10.5px] tracking-[0.22em] text-[#C46B42] uppercase"
            >
              {site.skills?.eyebrow || '04 / Capability Archive'}
              <span className="whitespace-nowrap"> — {countLabel} SKILLS</span>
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
              <span className="md:hidden">Tap any skill to preview ↘</span>
            </span>
          </div>
        </div>

        {/* Full-Width Editorial Index Rows (one skill per row) */}
        <div
          ref={listRef}
          onPointerMove={handleListPointerMove}
          onPointerLeave={handleListPointerLeave}
          className="relative border-t border-[rgba(233,229,221,0.12)]"
        >
          {skills.map((skill, idx) => (
            <div
              key={skill.id}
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
                aria-label={`${skill.index} ${skill.title}${skill.meta ? ` — ${skill.meta}` : ''}. Open skill description.`}
                className="flex w-full cursor-pointer flex-col gap-3 py-8 text-left focus-visible:outline-offset-[-2px] sm:py-11 md:flex-row md:items-center md:justify-between md:gap-8 lg:py-14"
              >
                <span className="flex min-w-0 items-baseline gap-4 sm:gap-7 md:gap-9">
                  <span
                    data-skill-index
                    className="shrink-0 font-mono text-[11px] tracking-[0.22em] text-[#77736D] tabular-nums"
                  >
                    {skill.index}
                  </span>
                  <span
                    data-skill-title
                    className="font-display break-words text-[clamp(2.25rem,5.2vw,5rem)] leading-[0.9] tracking-[-0.015em] text-[#E9E5DD] uppercase will-change-transform"
                  >
                    {skill.title}
                  </span>
                </span>

                <span className="flex shrink-0 items-center justify-between gap-5 pl-[calc(2ch+1rem)] sm:pl-[calc(2ch+1.75rem)] md:justify-end md:gap-7 md:pl-0 lg:gap-10">
                  {skill.meta && (
                    <span
                      data-skill-meta
                      className="font-sans text-xs tracking-[0.01em] text-[#AAA69E] sm:text-[13.5px] md:text-right lg:text-[14px]"
                    >
                      {skill.meta}
                    </span>
                  )}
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
        className="pointer-events-none fixed left-0 top-0 z-40 hidden aspect-[1/1.05] w-[clamp(236px,24vw,356px)] overflow-hidden bg-[#111110] shadow-[0_32px_80px_rgba(0,0,0,0.62)] will-change-transform md:block"
      >
        {/* Isolated stacked slides — inactive layers are hidden so zero subpixel bleed occurs */}
        <div className="relative h-full w-full overflow-hidden bg-[#111110]">
          {skills.map((skill, idx) => (
            <div
              key={skill.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className="absolute inset-0 overflow-hidden will-change-transform"
            >
              <SkillPlate skill={skill} isPreview />
            </div>
          ))}
        </div>

        {/* Large skill index inside the box */}
        <span
          ref={previewNumRef}
          className="pointer-events-none absolute bottom-2 right-3 z-20 select-none font-display text-[clamp(3.6rem,5.2vw,5rem)] leading-[0.78] tracking-[-0.03em] text-[#C46B42] tabular-nums will-change-transform sm:bottom-2.5 sm:right-3.5"
        >
          {skills[0]?.index || '01'}
        </span>

        {/* Crisp outer frame hairline rendered above sliding media for a clean finish */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 border border-[rgba(233,229,221,0.18)]"
        />
      </div>

      {/* Independent VIEW cursor badge (leads ahead of the trailing preview image) */}
      <span
        ref={badgeRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[41] hidden h-[78px] w-[78px] items-center justify-center rounded-full bg-[#C46B42] font-mono text-[10px] font-semibold tracking-[0.2em] text-[#090909] uppercase will-change-transform md:flex"
      >
        VIEW
      </span>

      {/* Interactive Single-Skill Detail Modal (Desktop Click & Mobile Tap-to-Preview) */}
      <SkillDetailModal
        skills={skills}
        skillIndex={selectedIdx}
        onClose={() => setSelectedIdx(null)}
        onSelectIndex={setSelectedIdx}
      />
    </section>
  );
}
