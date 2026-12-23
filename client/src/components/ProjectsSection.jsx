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
 * Balanced display scale based on title length so short words
 * (e.g. VAONIS, PIXEL) carry editorial weight at a slightly more compact height
 * while longer multi-word titles remain clean and legible.
 */
function getTitleSizeClass(title) {
  const len = String(title || '').trim().length;
  if (len <= 6) return 'text-[clamp(3.6rem,15.5vw,15rem)]';
  if (len <= 11) return 'text-[clamp(3rem,12.5vw,12rem)]';
  if (len <= 16) return 'text-[clamp(2.6rem,10vw,9.8rem)]';
  return 'text-[clamp(2.2rem,8.4vw,8.2rem)]';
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

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined;
      const trigger = wrapRef.current;
      const titleStage = titleStageRef.current;
      const titleEl = titleRef.current;
      if (!trigger) return undefined;

      let alive = true;
      let charTl = null;
      let driftTween = null;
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

      // Synchronized subtle opposing image parallax
      if (mediaInnerRef.current) {
        gsap.fromTo(
          mediaInnerRef.current,
          {
            yPercent: -6,
            xPercent: isRight ? 1.4 : -1.4,
            scale: 1.06,
            force3D: true,
          },
          {
            yPercent: 6,
            xPercent: isRight ? -1.4 : 1.4,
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

      if (titleStage && titleEl) {
        // Subtle continuous horizontal parallax drift (restrained so title never flies off from the side)
        const driftPx = () => window.innerWidth * 0.025;
        driftTween = gsap.fromTo(
          titleEl,
          { x: () => (isRight ? -driftPx() : driftPx()), force3D: true },
          {
            x: () => (isRight ? driftPx() : -driftPx()),
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: titleStage,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );

        // Smooth reversible character-by-character rise from slightly below
        const buildCharTimeline = (chars) => {
          charTl?.kill();
          if (!chars?.length) return undefined;

          const ordered = isRight ? [...chars].reverse() : chars;
          const count = ordered.length;
          const staggerSpan = count > 1 ? Math.min(0.54, (count - 1) * 0.085) : 0;
          const dur = 1 - staggerSpan;

          gsap.set(ordered, {
            yPercent: 48,
            scale: 0.94,
            opacity: 0,
            transformOrigin: '50% 80%',
            force3D: true,
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: titleStage,
              start: 'top 95%',
              end: 'top 42%',
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          });

          ordered.forEach((ch, i) => {
            const pos = count > 1 ? (i / (count - 1)) * staggerSpan : 0;

            tl.fromTo(
              ch,
              { yPercent: 48, scale: 0.94 },
              {
                yPercent: 0,
                scale: 1,
                duration: dur,
                ease: 'power2.out',
                immediateRender: false,
              },
              pos
            );
            tl.fromTo(
              ch,
              { opacity: 0 },
              {
                opacity: 1,
                duration: dur * 0.68,
                ease: 'power1.out',
                immediateRender: false,
              },
              pos
            );
          });

          charTl = tl;
          return tl;
        };

        try {
          split = SplitText.create(titleEl, {
            type: 'words,chars',
            autoSplit: true,
            aria: 'auto',
            onSplit(self) {
              return buildCharTimeline(self.chars);
            },
          });
        } catch {
          // Graceful fallback if SplitText fails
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
        driftTween?.kill();
        charTl?.kill();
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
