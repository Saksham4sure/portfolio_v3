import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { api } from '../lib/api.js';
import { applyCardTilt, resetCardTilt } from '../lib/cardTilt.js';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import TechFrame from './TechFrame.jsx';

const BAR_HEIGHTS = [32, 46, 38, 56, 48, 68, 84, 62, 74, 92];

function ProjectPreviewStage({ project, index }) {
  const stack = project.techStack || [];
  const primaryTech = stack[0] || 'Architecture';
  const secondaryTech = stack[1] || 'Interactive';
  const metricValue = `${84 + ((index * 7) % 14)}%`;
  const countValue = `${2 + ((index * 3) % 7)}.${(index + 4) % 9}k`;

  return (
    <div
      className="relative z-10 flex min-h-[240px] items-center justify-center overflow-hidden border-t border-white/[0.07] bg-[#151619]/90 p-5 sm:min-h-[280px] sm:p-7 md:min-h-0 md:border-l md:border-t-0 lg:p-8"
      style={{
        backgroundImage: 'radial-gradient(rgba(242, 239, 233, 0.12) 1px, transparent 1px)',
        backgroundSize: '15px 15px',
      }}
    >
      {project.imageUrl ? (
        <div className="relative flex w-full max-w-[440px] items-center justify-center">
          <div className="w-full overflow-hidden rounded-xl border border-white/[0.14] bg-[#1D1E22] shadow-[0_24px_54px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#DC6C57]" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
              </div>
              <span className="font-mono text-[8.5px] tracking-[0.14em] text-[#A6A19B] uppercase">
                {primaryTech}
              </span>
            </div>
            <img
              src={project.imageUrl}
              alt={project.title}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      ) : (
        /* Static reference-inspired UI preview rendered in website palette */
        <div className="relative w-full max-w-[390px] select-none">
          <div className="ml-auto w-[86%] rounded-xl border border-white/[0.14] bg-[#1B1C20]/95 p-3.5 shadow-[0_24px_56px_rgba(0,0,0,0.65)] sm:p-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded bg-gradient-to-br from-[#DC6C57] to-[#E68875]" />
                <span className="h-1.5 w-16 rounded-full bg-white/30" />
              </div>
              <span className="rounded border border-white/[0.12] px-2 py-0.5 font-mono text-[8px] tracking-[0.12em] text-[#A6A19B] uppercase">
                {String(index + 1).padStart(2, '0')} // LIVE
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-white/[0.08] bg-[#141517]/80 p-2">
                <p className="font-mono text-[7.5px] tracking-wider text-[#8E8983] uppercase">
                  Stack
                </p>
                <p className="mt-0.5 truncate font-display text-xs font-semibold text-[#F2EFE9] sm:text-sm">
                  {countValue}
                </p>
              </div>
              <div className="rounded-lg border border-[#DC6C57]/45 bg-[#141517]/90 p-2">
                <p className="font-mono text-[7.5px] tracking-wider text-[#DC6C57] uppercase">
                  Score
                </p>
                <p className="mt-0.5 font-display text-xs font-semibold text-[#F2EFE9] sm:text-sm">
                  {metricValue}
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.08] bg-[#141517]/80 p-2">
                <p className="font-mono text-[7.5px] tracking-wider text-[#8E8983] uppercase">
                  Build
                </p>
                <p className="mt-0.5 truncate font-display text-xs font-semibold text-[#F2EFE9] sm:text-sm">
                  {stack.length || 4}x
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#141517]/75 px-3 pb-2 pt-2.5">
              <div className="flex h-14 items-end justify-between gap-1.5 sm:h-16">
                {BAR_HEIGHTS.map((h, bIdx) => {
                  const isHighlight = bIdx === 6 || bIdx === 9;
                  return (
                    <span
                      key={bIdx}
                      style={{ height: `${h}%` }}
                      className={`w-full rounded-t-[2px] ${
                        isHighlight
                          ? 'bg-[#DC6C57]'
                          : 'bg-gradient-to-t from-[#DC6C57]/25 to-[#DC6C57]/65'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="absolute -left-2 top-4 w-[42%] rounded-xl border border-white/[0.15] bg-[#1F2024]/95 p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.6)] sm:p-3">
            <p className="font-mono text-[7.5px] tracking-[0.14em] text-[#A6A19B] uppercase">
              Modules
            </p>
            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between rounded bg-[#DC6C57]/20 px-2 py-1">
                <span className="truncate font-mono text-[8px] text-[#F2EFE9]">{primaryTech}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC6C57]" />
              </div>
              <div className="flex items-center justify-between rounded border border-white/[0.08] bg-[#141517]/70 px-2 py-1">
                <span className="truncate font-mono text-[8px] text-[#B8B3AD]">{secondaryTech}</span>
                <span className="h-2 w-4 rounded-full bg-[#DC6C57]" />
              </div>
              <div className="flex items-center gap-1.5 px-0.5">
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded bg-[#DC6C57] text-[8px] font-bold text-[#141517]">
                  ✓
                </span>
                <span className="h-1.5 w-12 rounded-full bg-white/20" />
              </div>
            </div>
          </div>

          <div className="absolute bottom-1 right-1 rounded-xl border border-white/[0.16] bg-[#1F2024]/95 px-3 py-2 shadow-[0_18px_36px_rgba(0,0,0,0.6)]">
            <p className="font-mono text-[7px] tracking-[0.14em] text-[#A6A19B] uppercase">
              Pipeline
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="h-4 w-4 rounded border border-white/25 bg-[#141517]" />
              <span className="h-px w-2.5 border-t border-dashed border-white/35" />
              <span className="h-4 w-4 rounded border border-white/25 bg-[#141517]" />
              <span className="h-px w-2.5 border-t border-dashed border-white/35" />
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#DC6C57] text-[8px] font-bold text-[#141517]">
                ✓
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  idx,
  isFocused,
  isDimmed,
  onHoverChange,
  onViewLive,
  onLearnMore,
}) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const innerRef = useRef(null);
  const sheenRef = useRef(null);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    if (!wrapEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(wrapEl, {
      y: isFocused ? -10 : 0,
      duration: reduced ? 0.01 : isFocused ? 0.65 : 0.78,
      ease: isFocused ? 'expo.out' : 'power3.out',
      overwrite: 'auto',
    });
  }, [isFocused]);

  const handleCardMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.target instanceof Element && e.target.closest('a, button')) return;
    applyCardTilt({
      stage: stageRef.current,
      inner: innerRef.current,
      sheen: sheenRef.current,
      clientX: e.clientX,
      clientY: e.clientY,
      sheenColor: 'rgba(220,108,87,0.16)',
      sheenRadius: 340,
      duration: 0.6,
      innerDuration: 0.7,
    });
  };

  const resetCard = useCallback(() => {
    resetCardTilt(stageRef.current, innerRef.current, 0.85, 0.9);
    if (sheenRef.current) {
      gsap.to(sheenRef.current, { opacity: 0, duration: 0.45, ease: 'power2.out' });
    }
  }, []);

  useEffect(() => {
    const clearHover = () => {
      onHoverChange(idx, false);
      resetCard();
    };
    const onVisibilityChange = () => {
      if (document.hidden) clearHover();
    };
    window.addEventListener('blur', clearHover);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', clearHover);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [idx, onHoverChange, resetCard]);

  const indexNum = String(idx + 1).padStart(2, '0');
  const categoryLabel = project.featured
    ? 'Featured Work'
    : project.techStack?.[0] || 'Case Study';

  return (
    <div
      ref={wrapRef}
      className={`shrink-0 will-change-transform transition-[filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isFocused ? 'brightness-105' : isDimmed ? 'brightness-[0.82]' : 'brightness-100'
      }`}
    >
      <TechFrame
        label={`PROJECT ${indexNum}`}
        color="#F0EDE8"
        specks={16}
        ignoreSelector="a, button"
        onHoverChange={(focused) => {
          onHoverChange(idx, focused);
          if (!focused) resetCard();
        }}
        className="w-[86vw] sm:w-[78vw] md:w-[min(880px,76vw)]"
      >
        <article
          ref={stageRef}
          onPointerMove={handleCardMove}
          onPointerLeave={resetCard}
          className={`relative grid w-full overflow-hidden rounded-2xl border bg-[#191A1D] transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform md:min-h-[clamp(350px,46dvh,450px)] md:grid-cols-[1fr_1.22fr] ${
            isFocused
              ? 'border-[#F2EFE9]/55 shadow-[0_32px_80px_rgba(0,0,0,0.68)]'
              : 'border-[#3E3A38] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
          }`}
        >
          {/* Specular cursor sheen across the card */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 opacity-0 mix-blend-screen"
          />

          {/* Left Content Column (subtle inner parallax matching SkillsSection) */}
          <div
            ref={innerRef}
            className="relative z-10 flex flex-col justify-between p-5 will-change-transform sm:p-7 lg:p-8"
          >
            <div>
              <span className="block font-serif text-3xl leading-none font-normal text-[#F2EFE9]/20 italic transition-colors duration-300 sm:text-4xl">
                {indexNum}
              </span>

              <p className="mt-3 font-mono text-[10px] font-normal tracking-[0.16em] text-[#DC6C57] uppercase">
                {categoryLabel}
              </p>

              <h3 className="font-display mt-1.5 text-xl font-bold tracking-tight text-[#F2EFE9] sm:text-2xl md:text-[1.75rem]">
                {project.title}
              </h3>

              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#B8B3AD] sm:text-[13.5px]">
                {project.summary}
              </p>
            </div>

            <div className="mt-5">
              {project.techStack?.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[#3E3A38] bg-[#141517] px-2.5 py-0.5 font-mono text-[9.5px] font-normal text-[#B8B3AD]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <DirectionalFlipButton
                  label="View Live"
                  showArrow
                  variant="dark"
                  onClick={() => onViewLive(project)}
                  ariaLabel={`View live project: ${project.title}`}
                  className="h-[34px] px-3.5"
                  textClassName="text-[11.5px] font-normal"
                />
                <DirectionalFlipButton
                  label="Learn More"
                  showArrow
                  variant="light"
                  onClick={() => onLearnMore(project)}
                  ariaLabel={`Learn more about ${project.title}`}
                  className="h-[34px] px-3.5"
                  textClassName="text-[11.5px] font-medium"
                />
              </div>
            </div>
          </div>

          {/* Right Project Preview Stage (kept flat for crisp project imagery) */}
          <ProjectPreviewStage project={project} index={idx} />
        </article>
      </TechFrame>
    </div>
  );
}

export default function ProjectsSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const barFillRefs = useRef([]);
  const scrollDistRef = useRef(0);
  const scrollStartRef = useRef(0);

  const { scrollTo } = useLenis();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredCardIdx, setHoveredCardIdx] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const handleCardHoverChange = useCallback((idx, focused) => {
    setHoveredCardIdx((prev) => {
      if (focused) return idx;
      return prev === idx ? null : prev;
    });
  }, []);

  useEffect(() => {
    let active = true;
    api.projects
      .list()
      .then((data) => {
        if (active) setProjects(data.projects || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load projects');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      if (!section || !stage || !track || loading || projects.length === 0) return undefined;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const computeDimensions = () => {
        const dist = Math.max(0, track.scrollWidth - stage.clientWidth);
        scrollDistRef.current = dist;
        section.style.height = dist > 0 ? `calc(100dvh + ${dist}px)` : 'auto';
        return dist;
      };

      let dist = computeDimensions();

      if (prefersReducedMotion || dist <= 0) {
        gsap.set(track, { x: 0 });
        barFillRefs.current.forEach((bar) => {
          if (bar) bar.style.transform = 'scaleX(1)';
        });
        return undefined;
      }

      const updateSegments = (progress) => {
        const count = projects.length;
        const step = 1 / count;
        const nextActive =
          count <= 1 ? 0 : Math.min(count - 1, Math.round(progress * (count - 1)));
        setActiveIdx((prev) => (prev === nextActive ? prev : nextActive));

        for (let i = 0; i < count; i += 1) {
          const bar = barFillRefs.current[i];
          if (!bar) continue;
          const local = Math.max(0, Math.min(1, (progress - i * step) / step));
          bar.style.transform = `scaleX(${local})`;
        }
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.75,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          dist = computeDimensions();
          scrollStartRef.current = self.start;
        },
        onUpdate: (self) => {
          scrollStartRef.current = self.start;
          const tx = -self.progress * scrollDistRef.current;
          track.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
          updateSegments(self.progress);
        },
      });

      scrollStartRef.current = st.start;
      updateSegments(st.progress || 0);
      requestAnimationFrame(() => ScrollTrigger.refresh());

      const onResize = () => {
        computeDimensions();
        ScrollTrigger.refresh();
      };
      window.addEventListener('resize', onResize);

      return () => {
        window.removeEventListener('resize', onResize);
        st.kill();
        section.style.height = '';
        track.style.transform = '';
      };
    },
    { scope: sectionRef, dependencies: [loading, projects.length] }
  );

  const jumpToProject = (idx) => {
    if (!projects.length) return;
    const targetProgress = projects.length === 1 ? 0 : idx / (projects.length - 1);
    const targetScroll = scrollStartRef.current + targetProgress * scrollDistRef.current;
    scrollTo(targetScroll, { offset: 0 });
  };

  const handleViewLive = (project) => {
    if (project.liveUrl) {
      window.open(project.liveUrl, '_blank', 'noopener,noreferrer');
    } else if (project.repoUrl) {
      window.open(project.repoUrl, '_blank', 'noopener,noreferrer');
    } else {
      setSelectedProject(project);
    }
  };

  if (loading || error || projects.length === 0) {
    return (
      <section
        id="projects"
        ref={sectionRef}
        className="mx-auto max-w-[1440px] border-t border-[#3E3A38] px-6 py-24 sm:px-10 md:px-12"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase">
              Selected Works
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl">
              A RECORD OF THINGS BUILT.
            </h2>
          </div>
          <p className="font-mono text-[11px] font-normal tracking-[0.16em] text-[#ACA7A1] uppercase">
            <span className="text-[#F2EFE9] tabular-nums">
              {String(projects.length).padStart(2, '0')}
            </span>{' '}
            ARCHIVED PROJECTS
          </p>
        </div>

        {loading && (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-[#3E3A38] bg-[#191A1D]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 rounded-xl border border-rose-500/30 bg-rose-950/30 p-6 text-sm text-rose-300">
            {error}. Make sure the Express backend and MongoDB are running.
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="mt-10 rounded-xl border border-dashed border-[#3E3A38] p-8 text-center">
            <p className="text-sm text-[#B8B3AD]">
              No projects in MongoDB yet. Sign in via{' '}
              <Link
                to="/admin"
                className="font-medium text-[#F2EFE9] underline decoration-[#DC6C57] underline-offset-4 hover:text-[#DC6C57]"
              >
                Admin
              </Link>{' '}
              or run <code className="bg-[#242529] px-1.5 py-0.5 font-mono text-xs text-[#F2EFE9]">npm run seed</code>.
            </p>
          </div>
        )}
      </section>
    );
  }

  return (
    <>
      <section
        id="projects"
        ref={sectionRef}
        className="relative border-t border-[#3E3A38] bg-[#141517]"
      >
        <div className="sticky top-0 flex h-[100dvh] min-h-[580px] w-full flex-col justify-between overflow-hidden px-6 pb-5 pt-[66px] sm:px-10 sm:pb-7 sm:pt-[76px] md:px-12 md:pt-[80px]">
          {/* Section Header */}
          <div className="mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-2 pb-1 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase">
                Selected Works
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl">
                A RECORD OF THINGS BUILT.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-[11px] font-normal tracking-[0.16em] text-[#ACA7A1] uppercase">
                <span className="text-[#F2EFE9] tabular-nums">
                  {String(projects.length).padStart(2, '0')}
                </span>{' '}
                ARCHIVED PROJECTS
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => jumpToProject(Math.max(0, activeIdx - 1))}
                  disabled={activeIdx <= 0}
                  aria-label="Previous project"
                  className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-lg border border-[#3E3A38] bg-[#18191B] text-[#F2EFE9] transition-colors duration-200 hover:border-[#DC6C57] hover:text-[#DC6C57] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#3E3A38] disabled:hover:text-[#F2EFE9]"
                >
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
                    <path
                      d="M10 3.5L5.5 8L10 12.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => jumpToProject(Math.min(projects.length - 1, activeIdx + 1))}
                  disabled={activeIdx >= projects.length - 1}
                  aria-label="Next project"
                  className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-lg border border-[#3E3A38] bg-[#18191B] text-[#F2EFE9] transition-colors duration-200 hover:border-[#DC6C57] hover:text-[#DC6C57] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#3E3A38] disabled:hover:text-[#F2EFE9]"
                >
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
                    <path
                      d="M6 3.5L10.5 8L6 12.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal Scroll Track (no inner overflow-hidden so TechFrame border, specks & shadow never clip) */}
          <div ref={stageRef} className="mx-auto flex w-full max-w-[1440px] flex-1 items-center">
            <div
              ref={trackRef}
              className="flex w-max items-stretch gap-7 py-7 pr-[12vw] will-change-transform sm:gap-9"
            >
              {projects.map((project, idx) => (
                <ProjectCard
                  key={project._id || project.slug || idx}
                  project={project}
                  idx={idx}
                  isFocused={hoveredCardIdx === idx}
                  isDimmed={hoveredCardIdx !== null && hoveredCardIdx !== idx}
                  onHoverChange={handleCardHoverChange}
                  onViewLive={handleViewLive}
                  onLearnMore={setSelectedProject}
                />
              ))}
            </div>
          </div>

          {/* Bottom Reference-Style Segmented Progress Stepper */}
          <div className="mx-auto w-full max-w-[1440px] pt-2">
            <div
              className="grid gap-3 sm:gap-4"
              style={{ gridTemplateColumns: `repeat(${projects.length}, minmax(0, 1fr))` }}
            >
              {projects.map((project, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={project._id || idx}
                    type="button"
                    onClick={() => jumpToProject(idx)}
                    className="group cursor-pointer text-left focus-visible:outline-none"
                  >
                    <div className="h-[2px] w-full overflow-hidden bg-white/[0.12]">
                      <div
                        ref={(el) => {
                          barFillRefs.current[idx] = el;
                        }}
                        style={{ transform: 'scaleX(0)' }}
                        className="h-full w-full origin-left bg-[#DC6C57] will-change-transform"
                      />
                    </div>
                    <p
                      className={`mt-2 truncate font-sans text-[11px] transition-colors duration-200 ${
                        isActive
                          ? 'font-medium text-[#F2EFE9]'
                          : 'text-[#8E8983] group-hover:text-[#B8B3AD]'
                      }`}
                    >
                      {project.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Case Study Modal opened by "Learn More" */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-2xl border border-[#3E3A38] bg-[#18191B] p-6 shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-[#DC6C57] uppercase">
                  {selectedProject.featured ? 'Featured Case Study' : 'Project Case Study'}
                </p>
                <h3 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F2EFE9]">
                  {selectedProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg border border-[#3E3A38] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#B8B3AD] uppercase transition-colors hover:border-[#F2EFE9] hover:text-[#F2EFE9]"
              >
                ESC
              </button>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#F2EFE9]">
              {selectedProject.summary}
            </p>

            {selectedProject.description && (
              <p className="mt-3 text-sm leading-relaxed text-[#B8B3AD]">
                {selectedProject.description}
              </p>
            )}

            {selectedProject.techStack?.length > 0 && (
              <div className="mt-6">
                <p className="font-mono text-[10px] tracking-[0.15em] text-[#A6A19B] uppercase">
                  Technologies
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {selectedProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[#3E3A38] bg-[#141517] px-2.5 py-1 font-mono text-[10px] text-[#F0EDE8]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
              {selectedProject.liveUrl && (
                <DirectionalFlipButton
                  label="View Live"
                  showArrow
                  variant="light"
                  onClick={() => window.open(selectedProject.liveUrl, '_blank', 'noopener,noreferrer')}
                  className="h-[34px] px-4"
                  textClassName="text-[11.5px] font-medium"
                />
              )}
              {selectedProject.repoUrl && (
                <DirectionalFlipButton
                  label="Source Code"
                  showArrow
                  variant="dark"
                  onClick={() => window.open(selectedProject.repoUrl, '_blank', 'noopener,noreferrer')}
                  className="h-[34px] px-4"
                  textClassName="text-[11.5px] font-normal"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
