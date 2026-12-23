import { useEffect, useMemo, useRef, useState } from 'react';
import { FALLBACK_PROJECTS } from '../data/defaultSite.js';
import { api } from '../lib/api.js';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import DisplacementImage from './DisplacementImage.jsx';
import Magnetic from './Magnetic.jsx';
import TransitionLink from './TransitionLink.jsx';
import TypeReveal from './TypeReveal.jsx';

function cleanSummary(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/^\s*card\s+summary\s*:\s*/i, '').trim();
}

function safeUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function shortTitle(title) {
  return String(title || '').split(/\s[—–-]\s/)[0].trim();
}

/**
 * Adaptive oversized display scale based on title length so short words
 * (e.g. VAONIS, PIXEL) render at monumental poster scale while longer
 * multi-word titles remain bold, legible, and intentionally cropped in motion.
 */
function getTitleSizeClass(title) {
  const len = String(title || '').trim().length;
  if (len <= 6) return 'text-[clamp(4.6rem,23vw,24rem)]';
  if (len <= 11) return 'text-[clamp(4rem,18.5vw,19rem)]';
  if (len <= 16) return 'text-[clamp(3.4rem,14.5vw,15rem)]';
  return 'text-[clamp(3rem,12vw,12.2rem)]';
}

/**
 * Distinct per-project scroll-linked choreography presets (in vw / px / tracking units).
 * Alternates horizontal direction, starting offset, scale curve, vertical drift,
 * tracking breath, and opposing image parallax so consecutive exhibitions never feel cloned.
 */
const TITLE_PRESETS = [
  {
    // Right -> Left heroic pass (e.g. 01 VAONIS)
    xFromVw: 0.48,
    xMidVw: 0.04,
    xToVw: -0.36,
    scaleFrom: 1.08,
    scaleMid: 1.0,
    scaleTo: 0.93,
    yFrom: 34,
    yMid: 0,
    yTo: -28,
    trackFrom: 0.85,
    trackMid: -0.2,
    trackTo: 0.65,
    imgXFrom: -1.8,
    imgXTo: 1.8,
  },
  {
    // Left -> Right counter-current pass (e.g. 02 ECHOES OF ETERNITY)
    xFromVw: -0.38,
    xMidVw: -0.02,
    xToVw: 0.38,
    scaleFrom: 0.94,
    scaleMid: 1.05,
    scaleTo: 0.96,
    yFrom: 26,
    yMid: -4,
    yTo: -30,
    trackFrom: -0.15,
    trackMid: 0.55,
    trackTo: -0.1,
    imgXFrom: 1.8,
    imgXTo: -1.8,
  },
  {
    // Right -> Left sweeping pass with wider arrival & exit (e.g. 03 PIXEL)
    xFromVw: 0.52,
    xMidVw: 0.07,
    xToVw: -0.38,
    scaleFrom: 1.1,
    scaleMid: 1.02,
    scaleTo: 0.91,
    yFrom: 40,
    yMid: 0,
    yTo: -24,
    trackFrom: 0.7,
    trackMid: -0.25,
    trackTo: 0.95,
    imgXFrom: -2.0,
    imgXTo: 2.0,
  },
  {
    // Left -> Right alternate sweep for additional CMS projects
    xFromVw: -0.42,
    xMidVw: -0.04,
    xToVw: 0.36,
    scaleFrom: 0.95,
    scaleMid: 1.07,
    scaleTo: 0.94,
    yFrom: 30,
    yMid: 0,
    yTo: -26,
    trackFrom: 0.35,
    trackMid: -0.15,
    trackTo: 0.75,
    imgXFrom: 1.8,
    imgXTo: -1.8,
  },
];

function getTitlePreset(index) {
  return TITLE_PRESETS[index % TITLE_PRESETS.length];
}

function charTrackingOffset(charEl, charIndex, totalChars, factor) {
  if (totalChars <= 1) return 0;
  const heading = charEl.closest('h3');
  const fontSize = (heading && parseFloat(window.getComputedStyle(heading).fontSize)) || 120;
  const halfSpan = (totalChars - 1) / 2;
  const perPairPx = Math.min(fontSize * 0.04, 15, 70 / Math.max(halfSpan, 1));
  return (charIndex - halfSpan) * perPairPx * factor;
}

function FallbackPoster({ project, num }) {
  return (
    <div
      className="flex h-full w-full flex-col justify-between bg-[#171715] p-8 sm:p-14"
      style={{
        backgroundImage:
          'linear-gradient(rgba(233,229,221,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(233,229,221,0.06) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    >
      <span className="font-mono text-xs tracking-[0.22em] text-[#C46B42] uppercase">
        NO. {num} // ARCHIVE PROJECT
      </span>
      <p className="font-display text-[clamp(3rem,10vw,9rem)] leading-[0.9] text-[#E9E5DD]/85 uppercase">
        {shortTitle(project.title)}
      </p>
    </div>
  );
}

/**
 * Unified Full-Bleed Exhibition Poster with alternating Left / Right typography cadence.
 * Even projects (01, 03, ...) place giant title & description on the LEFT.
 * Odd projects  (02, 04, ...) place giant title & description on the RIGHT.
 */
function FullBleedCollisionPoster({ project, index }) {
  const wrapRef = useRef(null);
  const titleStageRef = useRef(null);
  const titleRef = useRef(null);
  const mediaInnerRef = useRef(null);
  const isRight = index % 2 === 1;
  const num = String(index + 1).padStart(2, '0');
  const detailPath = `/projects/${encodeURIComponent(project.slug)}`;
  const liveHref = safeUrl(project.liveUrl);
  const repoHref = safeUrl(project.repoUrl);
  const mainTitle = shortTitle(project.title);
  const titleSizeClass = getTitleSizeClass(mainTitle);
  const preset = getTitlePreset(index);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined;
      const trigger = wrapRef.current;
      const titleStage = titleStageRef.current;
      const titleEl = titleRef.current;
      if (!trigger) return undefined;

      let alive = true;
      let titleTl = null;
      let split = null;
      let refreshTimer = 0;

      const scheduleRefresh = () => {
        if (!alive) return;
        if (refreshTimer) clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
          refreshTimer = 0;
          if (alive) ScrollTrigger.refresh();
        }, 80);
      };

      // Synchronized opposing image parallax (vertical depth + gentle scale + subtle counter-X)
      if (mediaInnerRef.current) {
        gsap.fromTo(
          mediaInnerRef.current,
          {
            yPercent: -7,
            xPercent: preset.imgXFrom,
            scale: 1.07,
            force3D: true,
          },
          {
            yPercent: 7,
            xPercent: preset.imgXTo,
            scale: 1.0,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // Continuous scroll-linked kinetic display title (zero entrance-and-stop, zero layout reflow)
      if (titleStage && titleEl) {
        const vwScale = () => (window.innerWidth < 768 ? 0.82 : 1);
        const buildTitleTimeline = (chars) => {
          titleTl?.kill();

          const origin = isRight ? '100% 55%' : '0% 55%';
          gsap.set(titleEl, {
            x: () => window.innerWidth * preset.xFromVw * vwScale(),
            y: preset.yFrom,
            scale: preset.scaleFrom,
            transformOrigin: origin,
            force3D: true,
          });

          if (chars?.length) {
            gsap.set(chars, {
              x: (i, el) => charTrackingOffset(el, i, chars.length, preset.trackFrom),
              force3D: true,
            });
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: titleStage,
              start: 'top bottom+=10%',
              end: 'bottom top-=10%',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          });

          // Continuous two-segment horizontal travel (keeps momentum steady through visual center)
          tl.fromTo(
            titleEl,
            { x: () => window.innerWidth * preset.xFromVw * vwScale() },
            {
              x: () => window.innerWidth * preset.xMidVw * vwScale(),
              duration: 0.5,
              ease: 'none',
              immediateRender: false,
            },
            0
          );
          tl.fromTo(
            titleEl,
            { x: () => window.innerWidth * preset.xMidVw * vwScale() },
            {
              x: () => window.innerWidth * preset.xToVw * vwScale(),
              duration: 0.5,
              ease: 'none',
              immediateRender: false,
            },
            0.5
          );

          // Subtle scale swell / recede coordinated with viewport focus
          tl.fromTo(
            titleEl,
            { scale: preset.scaleFrom },
            {
              scale: preset.scaleMid,
              duration: 0.5,
              ease: 'sine.inOut',
              immediateRender: false,
            },
            0
          );
          tl.fromTo(
            titleEl,
            { scale: preset.scaleMid },
            {
              scale: preset.scaleTo,
              duration: 0.5,
              ease: 'sine.inOut',
              immediateRender: false,
            },
            0.5
          );

          // Vertical counter-drift for physical layered depth against the photograph
          tl.fromTo(
            titleEl,
            { y: preset.yFrom },
            {
              y: preset.yMid,
              duration: 0.5,
              ease: 'sine.out',
              immediateRender: false,
            },
            0
          );
          tl.fromTo(
            titleEl,
            { y: preset.yMid },
            {
              y: preset.yTo,
              duration: 0.5,
              ease: 'sine.in',
              immediateRender: false,
            },
            0.5
          );

          // Controlled GPU-only tracking breath (translate3d per char — zero letter-spacing reflow)
          if (chars?.length > 1) {
            tl.fromTo(
              chars,
              { x: (i, el) => charTrackingOffset(el, i, chars.length, preset.trackFrom) },
              {
                x: (i, el) => charTrackingOffset(el, i, chars.length, preset.trackMid),
                duration: 0.5,
                ease: 'sine.inOut',
                immediateRender: false,
              },
              0
            );
            tl.fromTo(
              chars,
              { x: (i, el) => charTrackingOffset(el, i, chars.length, preset.trackMid) },
              {
                x: (i, el) => charTrackingOffset(el, i, chars.length, preset.trackTo),
                duration: 0.5,
                ease: 'sine.inOut',
                immediateRender: false,
              },
              0.5
            );
          }

          titleTl = tl;
          return tl;
        };

        try {
          split = SplitText.create(titleEl, {
            type: 'words,chars',
            autoSplit: true,
            aria: 'auto',
            onSplit(self) {
              return buildTitleTimeline(self.chars);
            },
          });
        } catch {
          buildTitleTimeline([]);
        }
      }

      // Recalculate trigger metrics once display font or project image finishes loading
      const imgEls = Array.from(trigger.querySelectorAll('img'));
      const pendingImgs = imgEls.filter((img) => !img.complete);
      pendingImgs.forEach((img) => {
        img.addEventListener('load', scheduleRefresh, { once: true });
        img.addEventListener('error', scheduleRefresh, { once: true });
      });
      document.fonts?.ready?.then(scheduleRefresh);

      return () => {
        alive = false;
        if (refreshTimer) clearTimeout(refreshTimer);
        pendingImgs.forEach((img) => {
          img.removeEventListener('load', scheduleRefresh);
          img.removeEventListener('error', scheduleRefresh);
        });
        titleTl?.kill();
        try {
          split?.revert?.();
        } catch {
          // Node may already be detached during route or filter transitions
        }
      };
    },
    { scope: wrapRef, dependencies: [isRight, index, mainTitle] }
  );

  return (
    <article
      ref={wrapRef}
      data-exhibit
      className="relative w-full overflow-x-clip border-t border-[rgba(233,229,221,0.14)] pt-10"
    >
      {/* Unboxed margin telemetry strip */}
      <div
        className={`mb-4 flex flex-wrap items-center justify-between gap-4 px-5 font-mono text-[10px] tracking-[0.2em] uppercase sm:px-8 md:px-10 ${
          isRight ? 'flex-row-reverse' : ''
        }`}
      >
        <TypeReveal
          as="span"
          variant="settle"
          contentKey={`${project.slug}-project`}
          options={{ mode: 'scrub', x: isRight ? 12 : -12, y: 0, start: 'top 94%', end: 'top 62%', scrub: 0.4 }}
          className="text-[#C46B42]"
        >
          {`PROJECT ${num} / ${project.category || 'ARCHIVE'}`}
        </TypeReveal>
        <TypeReveal
          as="span"
          variant="settle"
          contentKey={`${project.slug}-meta`}
          options={{ mode: 'scrub', x: isRight ? -12 : 12, y: 0, start: 'top 94%', end: 'top 62%', scrub: 0.4 }}
          className="text-[#AAA69E]"
        >
          {`${project.year || '2026'} · ${(project.techStack || []).slice(0, 4).join(' / ')}`}
        </TypeReveal>
      </div>

      {/* Full-bleed 100vw photograph colliding with oversized mix-blend-difference title */}
      <div className="relative w-full">
        <TransitionLink
          to={detailPath}
          state={{ project }}
          transitionLabel={`ENTRY // ${mainTitle.toUpperCase()}`}
          className="block w-full"
        >
          <div
            data-exhibit-clip
            className="relative aspect-[16/10] w-full overflow-hidden bg-[#171715] lg:h-[82dvh] lg:aspect-auto"
          >
            <div
              ref={mediaInnerRef}
              data-parallax-media
              className="relative -left-[3%] -top-[9%] h-[118%] w-[106%] will-change-transform"
            >
              {project.imageUrl ? (
                <DisplacementImage
                  src={project.imageUrl}
                  alt={project.title}
                  cursorLabel="ENTER"
                  className="h-full w-full"
                />
              ) : (
                <FallbackPoster project={project} num={num} />
              )}
            </div>
          </div>
        </TransitionLink>

        <div ref={titleStageRef} className="pointer-events-none relative z-20 -mt-[0.44em]">
          <h3
            ref={titleRef}
            className={`whitespace-nowrap font-display ${titleSizeClass} leading-[0.88] tracking-[-0.02em] text-[#E9E5DD] uppercase mix-blend-difference will-change-transform ${
              isRight ? 'pr-4 text-right sm:pr-8' : 'pl-4 text-left sm:pl-8'
            }`}
          >
            {mainTitle}
          </h3>
        </div>
      </div>

      {/* Raw bottom hairline metadata bar mirroring title side (left <-> right) */}
      <div
        className={`mt-4 flex flex-col justify-between gap-6 px-5 pb-16 sm:px-8 md:items-end md:px-10 lg:pb-24 ${
          isRight ? 'md:flex-row-reverse' : 'md:flex-row'
        }`}
      >
        <TypeReveal
          as="p"
          variant="manifest"
          contentKey={`${project.slug}-${cleanSummary(project.summary)}`}
          options={{
            start: 'top 92%',
            end: 'top 50%',
            scrub: 0.45,
          }}
          className={`max-w-xl font-sans text-[14.5px] leading-[1.68] text-[#AAA69E] sm:text-[15.5px] ${
            isRight ? 'md:text-right' : 'md:text-left'
          }`}
        >
          {cleanSummary(project.summary)}
        </TypeReveal>

        <div className="flex flex-wrap items-center gap-6 font-mono text-[11px] tracking-[0.18em] uppercase md:shrink-0">
          <Magnetic strength={0.25} maxOffset={6}>
            <TransitionLink
              to={detailPath}
              state={{ project }}
              data-cursor-label="DETAILS"
              className="border-b-2 border-[#C46B42] pb-1 text-[#E9E5DD] transition-colors hover:text-[#C46B42]"
            >
              View Details ↗
            </TransitionLink>
          </Magnetic>
          {liveHref && (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="LAUNCH"
              className="border-b border-[rgba(233,229,221,0.3)] pb-1 text-[#AAA69E] transition-colors hover:border-[#E9E5DD] hover:text-[#E9E5DD]"
            >
              Live ↗
            </a>
          )}
          {repoHref && (
            <a
              href={repoHref}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="CODE"
              className="border-b border-[rgba(233,229,221,0.3)] pb-1 text-[#77736D] transition-colors hover:text-[#E9E5DD]"
            >
              Code ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ProjectsSection({ onProjectsLoaded }) {
  const sectionRef = useRef(null);
  const filterAnimatedRef = useRef(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usedFallback, setUsedFallback] = useState(false);
  const [activeCategory, setActiveCategory] = useState('ALL');

  useEffect(() => {
    let active = true;
    api.projects
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.projects) ? res.projects : [];
        if (list.length > 0) {
          setProjects(list);
          onProjectsLoaded?.(list);
        } else {
          setProjects(FALLBACK_PROJECTS);
          setUsedFallback(true);
          onProjectsLoaded?.(FALLBACK_PROJECTS);
        }
      })
      .catch(() => {
        if (!active) return;
        setProjects(FALLBACK_PROJECTS);
        setUsedFallback(true);
        onProjectsLoaded?.(FALLBACK_PROJECTS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onProjectsLoaded]);

  const categories = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [projects]);

  const visibleProjects = useMemo(() => {
    if (activeCategory === 'ALL') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || loading) return;
      if (prefersReducedMotion()) return;

      const filterTabs = section.querySelectorAll('[data-filter-tab]');
      if (filterTabs.length && !filterAnimatedRef.current) {
        filterAnimatedRef.current = true;
        gsap.fromTo(
          filterTabs,
          { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.35 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.52,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 94%',
              end: 'top 62%',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      section.querySelectorAll('[data-exhibit-clip]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(7% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 42%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    },
    { scope: sectionRef, dependencies: [loading, visibleProjects.length, activeCategory] }
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#090909] text-[#E9E5DD]"
    >
      <div className="flex flex-col justify-between gap-6 px-5 pb-12 pt-20 sm:px-8 md:px-10 lg:flex-row lg:items-end lg:pb-14 lg:pt-28">
        <div>
          <TypeReveal
            as="p"
            variant="settle"
            contentKey={`03-exhibitions-${visibleProjects.length}`}
            options={{ mode: 'scrub', y: 12, start: 'top 94%', end: 'top 64%', scrub: 0.4 }}
            className="font-mono text-[10.5px] tracking-[0.22em] text-[#C46B42] uppercase"
          >
            {`03 / Selected Exhibitions (${String(visibleProjects.length).padStart(2, '0')})`}
          </TypeReveal>
          <TypeReveal
            as="h2"
            variant="manifest"
            contentKey="project-heading"
            options={{
              start: 'top 92%',
              end: 'top 48%',
              scrub: 0.45,
            }}
            className="font-display mt-2 text-[clamp(3.2rem,10vw,8.8rem)] leading-[0.9] tracking-[-0.02em] text-[#E9E5DD] uppercase"
          >
            Project
          </TypeReveal>
        </div>

        {categories.length > 2 && (
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10.5px] tracking-[0.16em] uppercase"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  data-filter-tab
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`cursor-pointer border-b pb-1 transition-colors ${
                    active
                      ? 'border-[#C46B42] text-[#C46B42]'
                      : 'border-transparent text-[#77736D] hover:text-[#E9E5DD]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {usedFallback && (
        <p className="mx-5 mb-6 font-mono text-[10px] tracking-[0.14em] text-[#C46B42] uppercase sm:mx-8 md:mx-10">
          Offline preview — live CMS entries unavailable.
        </p>
      )}

      {loading ? (
        <div className="h-[60vh] w-full animate-pulse bg-[#171715]" />
      ) : visibleProjects.length === 0 ? (
        <p className="px-5 pb-24 font-mono text-xs text-[#77736D] uppercase sm:px-10">
          No entries match this filter.
        </p>
      ) : (
        visibleProjects.map((project, idx) => (
          <FullBleedCollisionPoster
            key={`${project._id || project.slug}-${activeCategory}`}
            project={project}
            index={idx}
          />
        ))
      )}
    </section>
  );
}
