import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { api } from '../lib/api.js';
import { applyCardTilt } from '../lib/cardTilt.js';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import TechFrame from './TechFrame.jsx';

const BAR_HEIGHTS = [32, 46, 38, 56, 48, 68, 84, 62, 74, 92];
const HEADLINE_WORDS = ['A', 'RECORD', 'OF', 'THINGS', 'BUILT.'];

function safeExternalUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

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
        <div data-stage-main className="gsap-pre-hide relative flex w-full max-w-[440px] items-center justify-center">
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
            <div data-stage-shutter className="overflow-hidden">
              <img
                data-stage-img
                src={project.imageUrl}
                alt={project.title}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover will-change-transform"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Static reference-inspired UI preview rendered in website palette */
        <div className="relative w-full max-w-[390px] select-none">
          <div
            data-stage-main
            className="gsap-pre-hide ml-auto w-[86%] rounded-xl border border-white/[0.14] bg-[#1B1C20]/95 p-3.5 shadow-[0_24px_56px_rgba(0,0,0,0.65)] will-change-transform sm:p-4"
          >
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
              <div
                data-stage-kpi
                className="rounded-lg border border-white/[0.08] bg-[#141517]/80 p-2"
              >
                <p className="font-mono text-[7.5px] tracking-wider text-[#8E8983] uppercase">
                  Stack
                </p>
                <p className="mt-0.5 truncate font-display text-xs font-semibold text-[#F2EFE9] sm:text-sm">
                  {countValue}
                </p>
              </div>
              <div
                data-stage-kpi
                className="rounded-lg border border-[#DC6C57]/45 bg-[#141517]/90 p-2"
              >
                <p className="font-mono text-[7.5px] tracking-wider text-[#DC6C57] uppercase">
                  Score
                </p>
                <p className="mt-0.5 font-display text-xs font-semibold text-[#F2EFE9] sm:text-sm">
                  {metricValue}
                </p>
              </div>
              <div
                data-stage-kpi
                className="rounded-lg border border-white/[0.08] bg-[#141517]/80 p-2"
              >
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
                      data-stage-bar
                      style={{ height: `${h}%` }}
                      className={`w-full origin-bottom rounded-t-[2px] will-change-transform ${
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

          <div
            data-stage-float-a
            className="gsap-pre-hide absolute -left-2 top-4 w-[42%] rounded-xl border border-white/[0.15] bg-[#1F2024]/95 p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.6)] will-change-transform sm:p-3"
          >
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

          <div
            data-stage-float-b
            className="gsap-pre-hide absolute bottom-1 right-1 rounded-xl border border-white/[0.16] bg-[#1F2024]/95 px-3 py-2 shadow-[0_18px_36px_rgba(0,0,0,0.6)] will-change-transform"
          >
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

const ProjectCard = memo(function ProjectCard({
  project,
  idx,
  cardRef,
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
      y: isFocused ? -8 : 0,
      duration: reduced ? 0.01 : isFocused ? 0.55 : 0.68,
      ease: isFocused ? 'expo.out' : 'power3.out',
      force3D: false,
      overwrite: 'auto',
    });
  }, [isFocused]);

  const handleCardMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.target instanceof Element && e.target.closest('a, button')) return;
    applyCardTilt({
      stage: stageRef.current,
      inner: null,
      sheen: sheenRef.current,
      clientX: e.clientX,
      clientY: e.clientY,
      sheenColor: 'rgba(220,108,87,0.16)',
      sheenRadius: 340,
      maxTilt: 0,
      innerOffset: 0,
      innerScale: 1,
    });
    if (sheenRef.current) {
      gsap.to(sheenRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  const resetCard = useCallback(() => {
    if (sheenRef.current) {
      gsap.to(sheenRef.current, { opacity: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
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
    <div ref={cardRef} data-proj-card className="gsap-pre-hide shrink-0">
      <div
        ref={wrapRef}
        className={`transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDimmed ? 'opacity-75' : 'opacity-100'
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
            className={`relative grid w-full overflow-hidden rounded-2xl border bg-[#191A1D] transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:min-h-[clamp(350px,46dvh,450px)] md:grid-cols-[1fr_1.22fr] ${
              isFocused
                ? 'border-[#F2EFE9]/55 shadow-[0_22px_48px_rgba(0,0,0,0.58)]'
                : 'border-[#3E3A38] shadow-[0_14px_30px_rgba(0,0,0,0.38)]'
            }`}
          >
            {/* Specular cursor sheen across the card */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 opacity-0 mix-blend-screen"
            />

            {/* Left Content Column kept free of 3D tilt/scale transforms so text stays sharp */}
            <div
              ref={innerRef}
              className="relative z-10 flex flex-col justify-between p-5 sm:p-7 lg:p-8"
            >
              <div>
                <span className="block overflow-hidden">
                  <span
                    data-proj-num
                    className="gsap-pre-hide inline-block origin-bottom-left font-serif text-3xl leading-none font-normal text-[#F2EFE9]/20 italic transition-colors duration-300 will-change-transform sm:text-4xl"
                  >
                    {indexNum}
                  </span>
                </span>

                <div data-proj-body className="gsap-pre-hide">
                  <p
                    data-proj-meta
                    className="mt-3 font-mono text-[10px] font-normal tracking-[0.16em] text-[#DC6C57] uppercase"
                  >
                    {categoryLabel}
                  </p>

                  <h3
                    data-proj-meta
                    className="font-display mt-1.5 text-xl font-bold tracking-tight text-[#F2EFE9] sm:text-2xl md:text-[1.75rem]"
                  >
                    {project.title}
                  </h3>

                  <p
                    data-proj-meta
                    className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#B8B3AD] sm:text-[13.5px]"
                  >
                    {String(project.summary || '')
                      .split(' ')
                      .map((word, wIdx, arr) => (
                        <span key={wIdx}>
                          <span
                            data-proj-summary-word
                            style={{ opacity: 0.16 }}
                            className="inline-block"
                          >
                            {word}
                          </span>
                          {wIdx < arr.length - 1 ? ' ' : ''}
                        </span>
                      ))}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                {project.techStack?.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        data-proj-chip
                        className="rounded border border-[#3E3A38] bg-[#141517] px-2.5 py-0.5 font-mono text-[9.5px] font-normal text-[#B8B3AD]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div data-proj-actions className="flex flex-wrap items-center gap-2.5">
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
    </div>
  );
});

function setCardPreRevealState(cardEl) {
  if (!cardEl) return;
  const numEl = cardEl.querySelector('[data-proj-num]');
  const leftBody = cardEl.querySelector('[data-proj-body]');
  const summaryWords = cardEl.querySelectorAll('[data-proj-summary-word]');
  const stageMain = cardEl.querySelector('[data-stage-main]');
  const stageFloatA = cardEl.querySelector('[data-stage-float-a]');
  const stageFloatB = cardEl.querySelector('[data-stage-float-b]');

  gsap.killTweensOf([cardEl, numEl, leftBody, ...summaryWords, stageMain, stageFloatA, stageFloatB].filter(Boolean));
  gsap.set(cardEl, { y: 40, opacity: 0 });
  if (numEl) gsap.set(numEl, { y: 20, opacity: 0 });
  if (leftBody) gsap.set(leftBody, { y: 18, opacity: 0 });
  if (summaryWords.length) gsap.set(summaryWords, { opacity: 0.16 });
  if (stageMain) gsap.set(stageMain, { y: 18, scale: 0.96, opacity: 0 });
  if (stageFloatA) gsap.set(stageFloatA, { x: -14, opacity: 0 });
  if (stageFloatB) gsap.set(stageFloatB, { x: 14, opacity: 0 });
}

function animateCardReveal(cardEl, delay = 0, onReadyForParallax) {
  if (!cardEl) return null;
  const numEl = cardEl.querySelector('[data-proj-num]');
  const leftBody = cardEl.querySelector('[data-proj-body]');
  const summaryWords = cardEl.querySelectorAll('[data-proj-summary-word]');
  const stageMain = cardEl.querySelector('[data-stage-main]');
  const stageFloatA = cardEl.querySelector('[data-stage-float-a]');
  const stageFloatB = cardEl.querySelector('[data-stage-float-b]');

  const tl = gsap.timeline({ delay, defaults: { force3D: true } });

  tl.to(cardEl, {
    y: 0,
    opacity: 1,
    duration: 0.72,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  if (numEl) {
    tl.to(numEl, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, 0.06);
  }
  if (leftBody) {
    tl.to(leftBody, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform' }, 0.1);
  }
  if (summaryWords.length) {
    tl.to(summaryWords, { opacity: 1, duration: 0.45, stagger: 0.025, ease: 'power2.out' }, 0.18);
  }
  if (stageMain) {
    tl.to(stageMain, { y: 0, scale: 1, opacity: 1, duration: 0.68, ease: 'power3.out' }, 0.12);
  }
  if (stageFloatA) {
    tl.to(stageFloatA, { x: 0, opacity: 1, duration: 0.62, ease: 'power3.out' }, 0.2);
  }
  if (stageFloatB) {
    tl.to(stageFloatB, { x: 0, opacity: 1, duration: 0.62, ease: 'power3.out', onComplete: onReadyForParallax }, 0.24);
  } else {
    tl.call(() => onReadyForParallax?.());
  }

  return tl;
}

export default function ProjectsSection() {
  const sectionRef = useRef(null);
  const bgGlowRef = useRef(null);
  const headerRuleRef = useRef(null);
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const barFillRefs = useRef([]);
  const scrollDistRef = useRef(0);
  const scrollStartRef = useRef(0);
  const cardMetricsRef = useRef([]);
  const stageWidthRef = useRef(0);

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
      if (!section) return undefined;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const headWords = section.querySelectorAll('[data-proj-word]');
      const headItems = section.querySelectorAll('[data-proj-head]');
      const ctrlItems = section.querySelectorAll('[data-proj-ctrl]');
      const stepItems = section.querySelectorAll('[data-proj-step]');

      const stage = stageRef.current;
      const track = trackRef.current;

      if (loading || error || projects.length === 0 || !stage || !track) {
        if (prefersReducedMotion) {
          gsap.set([...headWords, ...headItems], { y: 0, rotate: 0, opacity: 1 });
          return undefined;
        }
        if (headWords.length) {
          gsap.set(headWords, { y: 34, rotate: 2, opacity: 0 });
          gsap.to(headWords, {
            y: 0,
            rotate: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.045,
            ease: 'power4.out',
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              end: 'bottom 16%',
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          });
        }
        if (headItems.length) {
          gsap.set(headItems, { y: 18, opacity: 0 });
          gsap.to(headItems, {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              end: 'bottom 16%',
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          });
        }
        requestAnimationFrame(() => ScrollTrigger.refresh());
        return undefined;
      }

      const computeDimensions = () => {
        const sw = stage.clientWidth || window.innerWidth;
        stageWidthRef.current = sw;
        const dist = Math.max(0, track.scrollWidth - sw);
        scrollDistRef.current = dist;
        section.style.height = dist > 0 ? `calc(100dvh + ${dist}px)` : 'auto';
        cardMetricsRef.current = projects.map((_, idx) => {
          const el = cardRefs.current[idx];
          return {
            left: el ? el.offsetLeft : idx * sw,
            width: el ? el.offsetWidth : sw * 0.76,
            floatA: el?.querySelector('[data-stage-float-a]') || null,
            floatB: el?.querySelector('[data-stage-float-b]') || null,
          };
        });
        return dist;
      };

      let dist = computeDimensions();

      if (prefersReducedMotion) {
        gsap.set(track, { x: 0 });
        if (headerRuleRef.current) gsap.set(headerRuleRef.current, { scaleX: 1 });
        gsap.set([...headWords, ...headItems, ...ctrlItems, ...stepItems], {
          y: 0,
          rotate: 0,
          scale: 1,
          opacity: 1,
        });
        section
          .querySelectorAll(
            '[data-proj-card], [data-proj-num], [data-proj-body], [data-proj-summary-word], [data-stage-main], [data-stage-float-a], [data-stage-float-b]'
          )
          .forEach((el) => gsap.set(el, { x: 0, y: 0, scale: 1, opacity: 1 }));
        barFillRefs.current.forEach((bar) => {
          if (bar) bar.style.transform = 'scaleX(1)';
        });
        return undefined;
      }

      const setPreRevealHeaderState = () => {
        gsap.killTweensOf([...headWords, ...headItems, ...ctrlItems, ...stepItems]);
        if (headWords.length) gsap.set(headWords, { y: 34, rotate: 2, opacity: 0 });
        if (headItems.length) gsap.set(headItems, { y: 18, opacity: 0 });
        if (ctrlItems.length) gsap.set(ctrlItems, { y: 14, scale: 0.88, opacity: 0 });
        if (stepItems.length) gsap.set(stepItems, { y: 16, opacity: 0 });
      };

      setPreRevealHeaderState();
      projects.forEach((_, idx) => setCardPreRevealState(cardRefs.current[idx]));

      let headerRevealed = false;
      const revealedCards = new Set();
      const parallaxReadyCards = new Set();
      let headerTl = null;
      let cardTimelines = [];

      const resetSectionReveals = () => {
        headerRevealed = false;
        revealedCards.clear();
        parallaxReadyCards.clear();
        headerTl?.kill();
        headerTl = null;
        cardTimelines.forEach((tl) => tl.kill());
        cardTimelines = [];
        setPreRevealHeaderState();
        projects.forEach((_, idx) => setCardPreRevealState(cardRefs.current[idx]));
      };

      const revealCard = (idx, delay = 0) => {
        if (revealedCards.has(idx)) return;
        const cardEl = cardRefs.current[idx];
        if (!cardEl) return;
        revealedCards.add(idx);
        const tl = animateCardReveal(cardEl, delay, () => {
          parallaxReadyCards.add(idx);
        });
        if (tl) cardTimelines.push(tl);
      };

      const checkVisibleCards = (tx) => {
        const sw = stageWidthRef.current || window.innerWidth;
        let visibleCount = 0;
        for (let i = 0; i < projects.length; i += 1) {
          if (revealedCards.has(i)) continue;
          const m = cardMetricsRef.current[i];
          const leftInStage = (m ? m.left : i * sw) + tx;
          if (leftInStage < sw * 0.92) {
            revealCard(i, visibleCount * 0.12);
            visibleCount += 1;
          }
        }
      };

      const revealHeaderAndVisibleCards = (tx = 0) => {
        if (!headerRevealed) {
          headerRevealed = true;
          headerTl?.kill();
          headerTl = gsap.timeline({ defaults: { force3D: true } });
          if (headItems.length) {
            headerTl.to(
              headItems,
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
                stagger: 0.08,
                ease: 'power3.out',
              },
              0
            );
          }
          if (headWords.length) {
            headerTl.to(
              headWords,
              {
                y: 0,
                rotate: 0,
                opacity: 1,
                duration: 0.82,
                stagger: 0.04,
                ease: 'power4.out',
              },
              0
            );
          }
          if (ctrlItems.length) {
            headerTl.to(
              ctrlItems,
              {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.62,
                stagger: 0.06,
                ease: 'back.out(1.4)',
              },
              0.16
            );
          }
          if (stepItems.length) {
            headerTl.to(
              stepItems,
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.06,
                ease: 'power3.out',
              },
              0.18
            );
          }
        }
        checkVisibleCards(tx);
      };

      // 1. Scrubbed architectural hairline draw across the header divider
      if (headerRuleRef.current) {
        gsap.fromTo(
          headerRuleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              end: 'top 36%',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      let horizontalTrigger = null;

      // 2. Entry/exit reveal trigger — always replays when scrolling into Projects from above or below
      const entryTrigger = ScrollTrigger.create({
        trigger: section,
        start: 'top 82%',
        end: 'bottom 14%',
        invalidateOnRefresh: true,
        onEnter: () =>
          revealHeaderAndVisibleCards(-((horizontalTrigger?.progress || 0) * scrollDistRef.current)),
        onEnterBack: () =>
          revealHeaderAndVisibleCards(-((horizontalTrigger?.progress || 0) * scrollDistRef.current)),
        onLeave: () => resetSectionReveals(),
        onLeaveBack: () => resetSectionReveals(),
      });

      const updateSegmentsAndParallax = (progress, tx) => {
        const count = projects.length;
        const step = 1 / count;
        const nextActive =
          count <= 1 ? 0 : Math.min(count - 1, Math.round(progress * (count - 1)));
        setActiveIdx((prev) => (prev === nextActive ? prev : nextActive));

        for (let i = 0; i < count; i += 1) {
          const bar = barFillRefs.current[i];
          if (bar) {
            const local = Math.max(0, Math.min(1, (progress - i * step) / step));
            const nextScale = `scaleX(${local.toFixed(3)})`;
            if (bar.__lastScale !== nextScale) {
              bar.__lastScale = nextScale;
              bar.style.transform = nextScale;
            }
          }

          const m = cardMetricsRef.current[i];
          if (m && parallaxReadyCards.has(i) && (m.floatA || m.floatB)) {
            const sw = stageWidthRef.current || 1;
            const centerOffset = m.left + m.width * 0.5 + tx - sw * 0.5;
            const rel = Math.max(-1, Math.min(1, centerOffset / sw));
            if (m.floatA) {
              m.floatA.style.transform = `translate3d(${(rel * -16).toFixed(1)}px, 0, 0)`;
            }
            if (m.floatB) {
              m.floatB.style.transform = `translate3d(${(rel * 20).toFixed(1)}px, 0, 0)`;
            }
          }
        }

        if (bgGlowRef.current) {
          bgGlowRef.current.style.transform = `translate3d(${(-progress * 90).toFixed(1)}px, 0, 0)`;
        }
      };

      // 3. Horizontal scroll choreography + per-card viewport triggers
      horizontalTrigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.3,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          dist = computeDimensions();
          scrollStartRef.current = self.start;
          const tx = -self.progress * scrollDistRef.current;
          if (entryTrigger.isActive || (self.progress > 0 && self.progress < 1)) {
            revealHeaderAndVisibleCards(tx);
          }
        },
        onUpdate: (self) => {
          scrollStartRef.current = self.start;
          const tx = -self.progress * scrollDistRef.current;
          track.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
          if (entryTrigger.isActive) {
            revealHeaderAndVisibleCards(tx);
          }
          updateSegmentsAndParallax(self.progress, tx);
        },
      });

      scrollStartRef.current = horizontalTrigger.start;
      updateSegmentsAndParallax(horizontalTrigger.progress || 0, 0);

      if (dist <= 0) {
        updateSegmentsAndParallax(1, 0);
      }

      requestAnimationFrame(() => ScrollTrigger.refresh());

      const onResize = () => {
        computeDimensions();
        ScrollTrigger.refresh();
      };
      window.addEventListener('resize', onResize);

      return () => {
        window.removeEventListener('resize', onResize);
        entryTrigger.kill();
        horizontalTrigger.kill();
        headerTl?.kill();
        cardTimelines.forEach((tl) => tl.kill());
        section.style.height = '';
        track.style.transform = '';
      };
    },
    { scope: sectionRef, dependencies: [loading, error, projects.length] }
  );

  const jumpToProject = (idx) => {
    if (!projects.length) return;
    const targetProgress = projects.length === 1 ? 0 : idx / (projects.length - 1);
    const targetScroll = scrollStartRef.current + targetProgress * scrollDistRef.current;
    scrollTo(targetScroll, { offset: 0 });
  };

  const handleViewLive = useCallback((project) => {
    const liveHref = safeExternalUrl(project.liveUrl);
    const repoHref = safeExternalUrl(project.repoUrl);
    if (liveHref) {
      window.open(liveHref, '_blank', 'noopener,noreferrer');
    } else if (repoHref) {
      window.open(repoHref, '_blank', 'noopener,noreferrer');
    } else {
      setSelectedProject(project);
    }
  }, []);

  if (loading || error || projects.length === 0) {
    return (
      <section
        id="projects"
        ref={sectionRef}
        className="mx-auto max-w-[1440px] border-t border-[#3E3A38] px-6 py-24 sm:px-10 md:px-12"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              data-proj-head
              className="gsap-pre-hide font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase"
            >
              Selected Works
            </p>
            <h2 className="font-display mt-1.5 flex flex-wrap gap-x-[0.26em] text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl">
              {HEADLINE_WORDS.map((word) => (
                <span key={word} className="inline-block overflow-hidden">
                  <span data-proj-word className="gsap-pre-hide inline-block origin-bottom-left will-change-transform">
                    {word}
                  </span>
                </span>
              ))}
            </h2>
          </div>
          <p
            data-proj-head
            className="gsap-pre-hide font-mono text-[11px] font-normal tracking-[0.16em] text-[#ACA7A1] uppercase"
          >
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
          {/* Atmospheric spotlight with subtle horizontal scroll parallax */}
          <div
            ref={bgGlowRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-28 inset-y-0 z-0 bg-[radial-gradient(circle_at_72%_32%,rgba(220,108,87,0.11),transparent_48%),radial-gradient(circle_at_24%_70%,rgba(242,239,233,0.035),transparent_52%)] will-change-transform"
          />

          {/* Section Header */}
          <div className="relative z-10 mx-auto w-full max-w-[1440px]">
            <div className="flex flex-col justify-between gap-2 pb-1 sm:flex-row sm:items-end">
              <div>
                <p
                  data-proj-head
                  className="gsap-pre-hide inline-flex items-center gap-2 font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DC6C57]" />
                  <span>Selected Works</span>
                </p>
                <h2 className="font-display mt-1.5 flex flex-wrap gap-x-[0.26em] text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl">
                  {HEADLINE_WORDS.map((word) => (
                    <span key={word} className="inline-block overflow-hidden">
                      <span data-proj-word className="gsap-pre-hide inline-block origin-bottom-left will-change-transform">
                        {word}
                      </span>
                    </span>
                  ))}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <p
                  data-proj-head
                  className="gsap-pre-hide font-mono text-[11px] font-normal tracking-[0.16em] text-[#ACA7A1] uppercase"
                >
                  <span className="text-[#F2EFE9] tabular-nums">
                    {String(projects.length).padStart(2, '0')}
                  </span>{' '}
                  ARCHIVED PROJECTS
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-proj-ctrl
                    onClick={() => jumpToProject(Math.max(0, activeIdx - 1))}
                    disabled={activeIdx <= 0}
                    aria-label="Previous project"
                    className="gsap-pre-hide flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-lg border border-[#3E3A38] bg-[#18191B] text-[#F2EFE9] transition-colors duration-200 hover:border-[#DC6C57] hover:text-[#DC6C57] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#3E3A38] disabled:hover:text-[#F2EFE9]"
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
                    data-proj-ctrl
                    onClick={() => jumpToProject(Math.min(projects.length - 1, activeIdx + 1))}
                    disabled={activeIdx >= projects.length - 1}
                    aria-label="Next project"
                    className="gsap-pre-hide flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-lg border border-[#3E3A38] bg-[#18191B] text-[#F2EFE9] transition-colors duration-200 hover:border-[#DC6C57] hover:text-[#DC6C57] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#3E3A38] disabled:hover:text-[#F2EFE9]"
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

            <div
              ref={headerRuleRef}
              aria-hidden="true"
              className="gsap-pre-scale-x mt-3 h-px w-full origin-left bg-gradient-to-r from-[#3E3A38] via-[#DC6C57]/45 to-[#3E3A38]/40 sm:mt-4"
            />
          </div>

          {/* Horizontal Scroll Track (no inner overflow-hidden so TechFrame border, specks & shadow never clip) */}
          <div ref={stageRef} className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center">
            <div
              ref={trackRef}
              className="flex w-max items-stretch gap-7 py-6 pr-[12vw] will-change-transform sm:gap-9 sm:py-7"
            >
              {projects.map((project, idx) => (
                <ProjectCard
                  key={project._id || project.slug || idx}
                  project={project}
                  idx={idx}
                  cardRef={(el) => {
                    cardRefs.current[idx] = el;
                  }}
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
          <div className="relative z-10 mx-auto w-full max-w-[1440px] pt-2">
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
                    data-proj-step
                    onClick={() => jumpToProject(idx)}
                    className="gsap-pre-hide group cursor-pointer text-left focus-visible:outline-none"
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
              {safeExternalUrl(selectedProject.liveUrl) && (
                <DirectionalFlipButton
                  label="View Live"
                  showArrow
                  variant="light"
                  onClick={() =>
                    window.open(safeExternalUrl(selectedProject.liveUrl), '_blank', 'noopener,noreferrer')
                  }
                  className="h-[34px] px-4"
                  textClassName="text-[11.5px] font-medium"
                />
              )}
              {safeExternalUrl(selectedProject.repoUrl) && (
                <DirectionalFlipButton
                  label="Source Code"
                  showArrow
                  variant="dark"
                  onClick={() =>
                    window.open(safeExternalUrl(selectedProject.repoUrl), '_blank', 'noopener,noreferrer')
                  }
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
