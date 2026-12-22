import { useEffect, useMemo, useRef, useState } from 'react';
import { FALLBACK_PROJECTS } from '../data/defaultSite.js';
import { api } from '../lib/api.js';
import { gsap, useGSAP } from '../lib/gsap.js';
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
  const titleRef = useRef(null);
  const mediaInnerRef = useRef(null);
  const isRight = index % 2 === 1;
  const num = String(index + 1).padStart(2, '0');
  const detailPath = `/projects/${encodeURIComponent(project.slug)}`;
  const liveHref = safeUrl(project.liveUrl);
  const repoHref = safeUrl(project.repoUrl);
  const mainTitle = shortTitle(project.title);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const trigger = wrapRef.current;
      if (!trigger) return;

      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { xPercent: isRight ? -4 : 4, y: 24 },
          {
            xPercent: isRight ? 4 : -4,
            y: -12,
            ease: 'none',
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }
      if (mediaInnerRef.current) {
        gsap.fromTo(
          mediaInnerRef.current,
          { scale: 1.07 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    },
    { scope: wrapRef, dependencies: [isRight] }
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
          options={{ mode: 'toggle', x: isRight ? 12 : -12, y: 0, start: 'top 90%', duration: 0.65 }}
          className="text-[#C46B42]"
        >
          {`PROJECT ${num} / ${project.category || 'ARCHIVE'}`}
        </TypeReveal>
        <TypeReveal
          as="span"
          variant="settle"
          contentKey={`${project.slug}-meta`}
          options={{ mode: 'toggle', x: isRight ? -12 : 12, y: 0, start: 'top 90%', duration: 0.65 }}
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
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#171715] sm:aspect-[16/9] lg:h-[78dvh] lg:aspect-auto"
          >
            <div ref={mediaInnerRef} className="h-full w-full">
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

        <h3
          ref={titleRef}
          className={`pointer-events-none relative z-20 -mt-[0.44em] whitespace-nowrap font-display text-[clamp(3.6rem,16vw,15.5rem)] leading-[0.88] tracking-[-0.02em] text-[#E9E5DD] uppercase mix-blend-difference ${
            isRight ? 'pr-4 text-right sm:pr-8' : 'pl-4 text-left sm:pl-8'
          }`}
        >
          <TypeReveal
            as="span"
            variant="word"
            contentKey={mainTitle}
            options={{
              mode: 'toggle',
              start: 'top 92%',
              end: 'bottom 4%',
              duration: 0.96 + (index % 2) * 0.08,
              stagger: 0.08,
              yPercent: 108,
              ease: 'expo.out',
              fromOpacity: 0,
            }}
            className="inline-block"
          >
            {mainTitle}
          </TypeReveal>
        </h3>
      </div>

      {/* Raw bottom hairline metadata bar mirroring title side (left <-> right) */}
      <div
        className={`mt-4 flex flex-col justify-between gap-6 px-5 pb-16 sm:px-8 md:items-end md:px-10 lg:pb-24 ${
          isRight ? 'md:flex-row-reverse' : 'md:flex-row'
        }`}
      >
        <TypeReveal
          as="p"
          variant="line"
          contentKey={`${project.slug}-${cleanSummary(project.summary)}`}
          options={{
            mode: 'toggle',
            start: 'top 92%',
            end: 'bottom 4%',
            duration: 0.74,
            stagger: 0.075,
            yPercent: 100,
            ease: 'power3.out',
            fromOpacity: 0,
          }}
          className={`max-w-xl font-sans text-[14.5px] leading-[1.68] text-[#AAA69E] sm:text-[15.5px] ${
            isRight ? 'md:text-right' : 'md:text-left'
          }`}
        >
          {cleanSummary(project.summary)}
        </TypeReveal>

        <div className="flex flex-wrap items-center gap-6 font-mono text-[11px] tracking-[0.18em] uppercase">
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
            stagger: 0.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              end: 'bottom 8%',
              toggleActions: 'play reverse play reverse',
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
            options={{ mode: 'toggle', y: 12, start: 'top 90%', duration: 0.68 }}
            className="font-mono text-[10.5px] tracking-[0.22em] text-[#C46B42] uppercase"
          >
            {`03 / Selected Exhibitions (${String(visibleProjects.length).padStart(2, '0')})`}
          </TypeReveal>
          <TypeReveal
            as="h2"
            variant="line"
            contentKey="archive-projects-heading"
            options={{
              mode: 'scrub',
              start: 'top 94%',
              end: 'top 46%',
              scrub: 0.3,
              yPercent: 106,
              fromOpacity: 0.06,
            }}
            className="font-display mt-2 text-[clamp(3.2rem,10vw,8.8rem)] leading-[0.9] tracking-[-0.02em] text-[#E9E5DD] uppercase"
          >
            Archive <span className="font-serif font-normal italic text-[#C46B42]">Projects.</span>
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
