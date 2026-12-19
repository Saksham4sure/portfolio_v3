import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import DirectionalFlipButton from '../components/DirectionalFlipButton.jsx';
import EditorialProse from '../components/EditorialProse.jsx';
import TechFrame from '../components/TechFrame.jsx';
import WaveFlipText from '../components/WaveFlipText.jsx';
import { useLenis } from '../context/LenisContext.jsx';
import { api } from '../lib/api.js';
import { applyCardTilt } from '../lib/cardTilt.js';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import {
  SITE_PROFILE,
  applyPageSeo,
  buildProjectSchema,
  getSiteOrigin,
  truncateDescription,
} from '../lib/seo.js';

const FALLBACK_BAR_HEIGHTS = [34, 48, 40, 62, 52, 74, 88, 66, 78, 94];

function safeExternalUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function splitParagraphs(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function getFullOptimisticProject(state, slug) {
  const candidate = state?.project;
  if (!candidate || candidate.slug !== slug) return null;
  // Prev/Next links carry slim summary records without detail-only fields; wait for full fetch for those.
  return Object.hasOwn(candidate, 'createdAt') ? candidate : null;
}

function FallbackShowcaseStage({ project }) {
  const stack = project.techStack || [];
  const primaryTech = stack[0] || 'Architecture';
  const secondaryTech = stack[1] || 'Interactive';

  return (
    <div
      className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#16171A] p-6 sm:min-h-[420px] sm:p-10 md:min-h-[480px]"
      style={{
        backgroundImage: 'radial-gradient(rgba(242, 239, 233, 0.12) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      <div className="relative w-full max-w-[640px] select-none">
        <div
          data-stage-fallback-main
          className="ml-auto w-[88%] rounded-2xl border border-white/[0.14] bg-[#1B1C20]/95 p-5 shadow-[0_28px_72px_rgba(0,0,0,0.68)] sm:p-7"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#DC6C57]" />
              <span className="h-3 w-3 rounded-full bg-white/15" />
              <span className="h-3 w-3 rounded-full bg-white/15" />
            </div>
            <span className="rounded border border-white/[0.12] px-2.5 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#A6A19B] uppercase">
              BLUEPRINT // {project.year || '2026'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/[0.08] bg-[#141517]/85 p-3">
              <p className="font-mono text-[8.5px] tracking-wider text-[#8E8983] uppercase">
                Primary
              </p>
              <p className="mt-1 truncate font-display text-sm font-semibold text-[#F2EFE9] sm:text-base">
                {primaryTech}
              </p>
            </div>
            <div className="rounded-xl border border-[#DC6C57]/45 bg-[#141517]/90 p-3">
              <p className="font-mono text-[8.5px] tracking-wider text-[#DC6C57] uppercase">
                Modules
              </p>
              <p className="mt-1 font-display text-sm font-semibold text-[#F2EFE9] sm:text-base">
                {stack.length || 4}x Core
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#141517]/85 p-3">
              <p className="font-mono text-[8.5px] tracking-wider text-[#8E8983] uppercase">
                Status
              </p>
              <p className="mt-1 truncate font-display text-sm font-semibold text-[#F2EFE9] sm:text-base">
                Shipped
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#141517]/80 px-4 pb-3 pt-4">
            <div className="flex h-24 items-end justify-between gap-2 sm:h-28">
              {FALLBACK_BAR_HEIGHTS.map((h, idx) => {
                const isHighlight = idx === 6 || idx === 9;
                return (
                  <span
                    key={idx}
                    data-detail-bar
                    style={{ height: `${h}%` }}
                    className={`w-full origin-bottom rounded-t-[3px] will-change-transform ${
                      isHighlight
                        ? 'bg-[#DC6C57]'
                        : 'bg-gradient-to-t from-[#DC6C57]/25 to-[#DC6C57]/70'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div
          data-stage-fallback-float
          className="absolute -left-2 top-6 w-[44%] rounded-xl border border-white/[0.16] bg-[#1F2024]/95 p-3.5 shadow-[0_20px_48px_rgba(0,0,0,0.65)] sm:p-4"
        >
          <p className="font-mono text-[8.5px] tracking-[0.14em] text-[#A6A19B] uppercase">
            Stack Matrix
          </p>
          <div className="mt-2.5 space-y-2">
            <div className="flex items-center justify-between rounded bg-[#DC6C57]/20 px-2.5 py-1.5">
              <span className="truncate font-mono text-[9.5px] text-[#F2EFE9]">{primaryTech}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC6C57]" />
            </div>
            <div className="flex items-center justify-between rounded border border-white/[0.08] bg-[#141517]/75 px-2.5 py-1.5">
              <span className="truncate font-mono text-[9.5px] text-[#B8B3AD]">{secondaryTech}</span>
              <span className="h-2 w-4 rounded-full bg-[#DC6C57]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Precision drafting reticle rotated via ScrollTrigger along the narrative column.
 */
function DraftingReticle({ reticleRef }) {
  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      className="inline-flex h-40 w-40 items-center justify-center will-change-transform sm:h-48 sm:w-48"
    >
      <svg viewBox="0 0 180 180" fill="none" className="h-full w-full text-[#F2EFE9]">
        <circle
          cx="90"
          cy="90"
          r="76"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="4 5"
        />
        <circle
          cx="90"
          cy="90"
          r="54"
          stroke="#DC6C57"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="24 10"
        />
        <circle cx="90" cy="90" r="26" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
        <line x1="90" y1="6" x2="90" y2="30" stroke="#DC6C57" strokeWidth="1.5" />
        <line x1="90" y1="150" x2="90" y2="174" stroke="#DC6C57" strokeWidth="1.5" />
        <line x1="6" y1="90" x2="30" y2="90" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="150" y1="90" x2="174" y2="90" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
        <rect
          x="85"
          y="85"
          width="10"
          height="10"
          transform="rotate(45 90 90)"
          stroke="#DC6C57"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { getLenis } = useLenis();

  const pageRef = useRef(null);
  const progressBarRef = useRef(null);
  const bgGridRef = useRef(null);
  const heroStageRef = useRef(null);
  const heroSheenRef = useRef(null);
  const heroImgRef = useRef(null);
  const reticleRef = useRef(null);

  const initialOptimistic = getFullOptimisticProject(location.state, slug);

  const [project, setProject] = useState(initialOptimistic);
  const [prevProject, setPrevProject] = useState(null);
  const [nextProject, setNextProject] = useState(null);
  const [loading, setLoading] = useState(!initialOptimistic);
  const [error, setError] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [hoveredTechIdx, setHoveredTechIdx] = useState(null);
  const [nextHovered, setNextHovered] = useState(false);

  // Immediately reset scroll position on slug change so each project opens at top
  useEffect(() => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo(0, 0);
    setLightboxIdx(null);
    setHoveredTechIdx(null);
    setNextHovered(false);
  }, [slug, getLenis]);

  useEffect(() => {
    let active = true;
    const optimistic = getFullOptimisticProject(location.state, slug);

    if (optimistic) {
      setProject(optimistic);
      setLoading(false);
    } else {
      setProject(null);
      setLoading(true);
    }
    setError('');
    setPrevProject(null);
    setNextProject(null);

    api.projects
      .getBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProject(res.project);
        setPrevProject(res.prevProject || null);
        setNextProject(res.nextProject || null);
      })
      .catch((err) => {
        if (!active) return;
        if (!optimistic) {
          setError(err.message || 'Project not found');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, location.state]);

  useEffect(() => {
    const origin = getSiteOrigin();
    if (project?.title) {
      const seoTitle = project.seoTitle
        ? `${project.seoTitle} — ${SITE_PROFILE.name}`
        : `${project.title} — ${SITE_PROFILE.name} | Project`;
      const seoDescription = truncateDescription(
        project.seoDescription ||
          project.summary ||
          project.description ||
          `${project.title} built by ${SITE_PROFILE.name}.`
      );
      const seoKeywords = [
        project.title,
        project.category,
        ...(Array.isArray(project.techStack) ? project.techStack : []),
        SITE_PROFILE.name,
        'Full-Stack Developer',
        'Portfolio',
      ].filter(Boolean);

      applyPageSeo({
        title: seoTitle,
        ogTitle: `${project.title} — ${SITE_PROFILE.name}`,
        description: seoDescription,
        keywords: seoKeywords,
        path: `/projects/${encodeURIComponent(project.slug || slug)}`,
        type: 'article',
        image: project.imageUrl || SITE_PROFILE.ogImagePath,
        imageAlt: `${project.title} — Project showcase by ${SITE_PROFILE.name}`,
        schema: buildProjectSchema(origin, project),
      });
    } else if (!loading && error) {
      applyPageSeo({
        title: `Project Not Found — ${SITE_PROFILE.name}`,
        description: `The requested project could not be found in ${SITE_PROFILE.name}'s portfolio.`,
        path: `/projects/${encodeURIComponent(slug || '')}`,
        robots: 'noindex, nofollow',
        schema: null,
      });
    } else {
      applyPageSeo({
        title: `Project Details — ${SITE_PROFILE.name}`,
        description: SITE_PROFILE.description,
        path: `/projects/${encodeURIComponent(slug || '')}`,
        schema: null,
      });
    }
  }, [project, loading, error, slug]);

  const gallery = useMemo(
    () => (Array.isArray(project?.gallery) ? project.gallery.filter((g) => g?.imageUrl) : []),
    [project]
  );

  // Keyboard navigation for gallery lightbox
  useEffect(() => {
    if (lightboxIdx === null || gallery.length === 0) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % gallery.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) => (i === null ? null : (i - 1 + gallery.length) % gallery.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, gallery.length]);

  const narrativeSections = useMemo(() => {
    if (!project) return [];
    const sections = [];
    const overviewParas = splitParagraphs(project.description);
    if (overviewParas.length > 0) {
      sections.push({
        id: 'overview',
        index: '01',
        eyebrow: 'The Overview',
        title: 'Context & Vision',
        paragraphs: overviewParas,
      });
    } else if (project.summary) {
      sections.push({
        id: 'overview',
        index: '01',
        eyebrow: 'The Overview',
        title: 'Project Brief',
        paragraphs: [project.summary],
      });
    }

    const challengeParas = splitParagraphs(project.challenge);
    if (challengeParas.length > 0) {
      sections.push({
        id: 'challenge',
        index: String(sections.length + 1).padStart(2, '0'),
        eyebrow: 'The Challenge',
        title: 'Constraints & Problem',
        paragraphs: challengeParas,
      });
    }

    const solutionParas = splitParagraphs(project.solution);
    if (solutionParas.length > 0) {
      sections.push({
        id: 'solution',
        index: String(sections.length + 1).padStart(2, '0'),
        eyebrow: 'Architecture',
        title: 'Execution & Craft',
        paragraphs: solutionParas,
      });
    }

    return sections;
  }, [project]);

  const handleBackToProjects = useCallback(() => {
    navigate('/', { state: { scrollTo: '#projects' } });
  }, [navigate]);

  const handleHeroStageMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    applyCardTilt({
      stage: heroStageRef.current,
      inner: null,
      sheen: heroSheenRef.current,
      clientX: e.clientX,
      clientY: e.clientY,
      sheenColor: 'rgba(220,108,87,0.18)',
      sheenRadius: 420,
      maxTilt: 0,
      innerOffset: 0,
      innerScale: 1,
    });
    if (heroSheenRef.current) {
      gsap.to(heroSheenRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  const resetHeroStage = () => {
    if (heroSheenRef.current) {
      gsap.to(heroSheenRef.current, { opacity: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  // Awwwards-level GSAP ScrollTrigger & entrance choreography
  useGSAP(
    () => {
      const root = pageRef.current;
      if (!root || loading || !project) return undefined;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const topMeta = root.querySelectorAll('[data-detail-top]');
      const titleWords = root.querySelectorAll('[data-detail-title-word]');
      const leadItems = root.querySelectorAll('[data-detail-lead]');
      const specRules = root.querySelectorAll('[data-detail-spec-rule]');
      const specCells = root.querySelectorAll('[data-detail-spec]');
      const mediaCurtain = root.querySelector('[data-detail-media-curtain]');
      const mediaScanBar = root.querySelector('[data-detail-media-scan]');
      const fallbackMain = root.querySelector('[data-stage-fallback-main]');
      const fallbackFloat = root.querySelector('[data-stage-fallback-float]');
      const detailBars = root.querySelectorAll('[data-detail-bar]');
      const narrativeHeaders = root.querySelectorAll('[data-detail-narrative-head]');
      const narrativeRules = root.querySelectorAll('[data-detail-narrative-rule]');
      const highlightRows = root.querySelectorAll('[data-detail-highlight]');
      const highlightRules = root.querySelectorAll('[data-detail-highlight-rule]');
      const techCards = root.querySelectorAll('[data-detail-tech]');
      const galleryFrames = root.querySelectorAll('[data-detail-gallery-curtain]');
      const galleryImgs = root.querySelectorAll('[data-detail-gallery-img]');
      const nextPortal = root.querySelector('[data-detail-next]');

      if (prefersReducedMotion) {
        gsap.set(
          [
            ...topMeta,
            ...titleWords,
            ...leadItems,
            ...specRules,
            ...specCells,
            mediaCurtain,
            heroImgRef.current,
            fallbackMain,
            fallbackFloat,
            ...detailBars,
            ...narrativeHeaders,
            ...narrativeRules,
            ...highlightRows,
            ...highlightRules,
            ...techCards,
            ...galleryFrames,
            ...galleryImgs,
            nextPortal,
          ].filter(Boolean),
          {
            opacity: 1,
            x: 0,
            y: 0,
            yPercent: 0,
            scale: 1,
            scaleX: 1,
            scaleY: 1,
            rotate: 0,
            filter: 'none',
            clipPath: 'inset(0% 0% 0% 0%)',
          }
        );
        if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 1 });
        return undefined;
      }

      // Synchronously prepare initial states before paint
      if (topMeta.length) gsap.set(topMeta, { y: 16, opacity: 0 });
      if (titleWords.length) gsap.set(titleWords, { yPercent: 118, rotate: 2.5, opacity: 0 });
      if (leadItems.length) gsap.set(leadItems, { y: 20, filter: 'blur(8px)', opacity: 0 });
      if (specRules.length) gsap.set(specRules, { scaleX: 0, transformOrigin: '0% 50%' });
      if (specCells.length) gsap.set(specCells, { y: 16, opacity: 0 });
      if (mediaCurtain) gsap.set(mediaCurtain, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 });
      if (mediaScanBar) gsap.set(mediaScanBar, { yPercent: 100, opacity: 0.9 });
      if (heroImgRef.current) gsap.set(heroImgRef.current, { scale: 1.12 });
      if (fallbackMain) gsap.set(fallbackMain, { y: 28, scale: 0.96, opacity: 0 });
      if (fallbackFloat) gsap.set(fallbackFloat, { x: -24, opacity: 0 });
      if (detailBars.length) gsap.set(detailBars, { scaleY: 0, transformOrigin: '50% 100%' });

      // 1. Top reading progress hairline across the entire page
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.15,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2. Atmospheric hero grid drift
      if (bgGridRef.current) {
        gsap.fromTo(
          bgGridRef.current,
          { y: 0 },
          {
            y: -60,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: '+=900',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 3. Kinetic Hero Entrance Timeline
      const heroTl = gsap.timeline({ defaults: { force3D: true } });

      if (topMeta.length) {
        heroTl.to(topMeta, { y: 0, opacity: 1, duration: 0.62, stagger: 0.06, ease: 'power3.out' }, 0.04);
      }
      if (titleWords.length) {
        heroTl.to(
          titleWords,
          {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            duration: 0.92,
            stagger: 0.055,
            ease: 'power4.out',
          },
          0.1
        );
      }
      if (leadItems.length) {
        heroTl.to(
          leadItems,
          {
            y: 0,
            filter: 'blur(0px)',
            opacity: 1,
            duration: 0.78,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'filter',
          },
          0.26
        );
      }
      if (specRules.length) {
        heroTl.to(
          specRules,
          { scaleX: 1, duration: 0.85, stagger: 0.1, ease: 'power3.inOut' },
          0.32
        );
      }
      if (specCells.length) {
        heroTl.to(
          specCells,
          { y: 0, opacity: 1, duration: 0.62, stagger: 0.055, ease: 'power3.out' },
          0.4
        );
      }

      // Hero visual shutter curtain reveal
      if (mediaCurtain) {
        heroTl.to(
          mediaCurtain,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.05,
            ease: 'expo.inOut',
          },
          0.36
        );
      }
      if (mediaScanBar) {
        heroTl.fromTo(
          mediaScanBar,
          { y: '100%', opacity: 0.95 },
          { y: '-120%', opacity: 0, duration: 1.05, ease: 'expo.inOut' },
          0.36
        );
      }
      if (heroImgRef.current) {
        heroTl.to(
          heroImgRef.current,
          {
            scale: 1.05,
            duration: 1.35,
            ease: 'power3.out',
          },
          0.4
        );
      }
      if (fallbackMain) {
        heroTl.to(fallbackMain, { y: 0, scale: 1, opacity: 1, duration: 0.85, ease: 'power3.out' }, 0.42);
      }
      if (fallbackFloat) {
        heroTl.to(fallbackFloat, { x: 0, opacity: 1, duration: 0.72, ease: 'power3.out' }, 0.56);
      }
      if (detailBars.length) {
        heroTl.to(
          detailBars,
          { scaleY: 1, duration: 0.72, stagger: 0.04, ease: 'power3.out' },
          0.54
        );
      }

      // 4. Scrubbed parallax inside Hero Image Frame (bleed exceeds +/-2% shift so edges never expose)
      if (heroImgRef.current && heroStageRef.current) {
        gsap.fromTo(
          heroImgRef.current,
          { yPercent: -2 },
          {
            yPercent: 2,
            ease: 'none',
            scrollTrigger: {
              trigger: heroStageRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 5. Rotating Drafting Reticle alongside narrative (matching AboutSection Arc Reactor)
      if (reticleRef.current) {
        const narrativeWrap = root.querySelector('[data-detail-narrative-wrap]');
        gsap.fromTo(
          reticleRef.current,
          { rotate: 0 },
          {
            rotate: 220,
            ease: 'none',
            transformOrigin: '50% 50%',
            scrollTrigger: {
              trigger: narrativeWrap || reticleRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 6. Narrative sticky section headers & rules
      narrativeHeaders.forEach((el) => {
        gsap.set(el, { y: 20, opacity: 0 });
        gsap.to(el, {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });
      });

      narrativeRules.forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: rule,
              start: 'top 90%',
              end: 'top 62%',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // 7. Key Highlights architectural list reveal
      highlightRules.forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: rule,
              start: 'top 92%',
              end: 'top 72%',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      if (highlightRows.length) {
        gsap.set(highlightRows, { y: 22, opacity: 0 });
        highlightRows.forEach((row) => {
          gsap.to(row, {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: row,
              start: 'top 90%',
              end: 'bottom 12%',
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          });
        });
      }

      // 8. Tech Stack Matrix cards reveal
      if (techCards.length) {
        gsap.set(techCards, { y: 24, scale: 0.96, opacity: 0 });
        gsap.to(techCards, {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.055,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: techCards[0],
            start: 'top 88%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });
      }

      // 9. Gallery curtain reveals (settles at scale 1 so UI frames never crop edges or leave padding)
      galleryFrames.forEach((frame, idx) => {
        gsap.set(frame, { clipPath: 'inset(14% 0% 14% 0%)', opacity: 0.4 });
        gsap.to(frame, {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.95,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: frame,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });

        const img = galleryImgs[idx];
        if (img) {
          gsap.set(img, { scale: 1.05 });
          gsap.to(img, {
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: frame,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          });
        }
      });

      // 10. Next project portal reveal
      if (nextPortal) {
        gsap.set(nextPortal, { y: 32, opacity: 0 });
        gsap.to(nextPortal, {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: nextPortal,
            start: 'top 92%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });
      }

      requestAnimationFrame(() => ScrollTrigger.refresh());
      return undefined;
    },
    { scope: pageRef, dependencies: [loading, project?.slug] }
  );

  if (loading) {
    return (
      <main key="loading" className="mx-auto min-h-[100dvh] max-w-[1440px] px-6 pb-24 pt-28 sm:px-10 md:px-12">
        <div className="h-4 w-36 animate-pulse rounded bg-white/10" />
        <div className="mt-8 h-14 w-3/4 max-w-2xl animate-pulse rounded-lg bg-white/10" />
        <div className="mt-4 h-5 w-1/2 max-w-xl animate-pulse rounded bg-white/[0.06]" />
        <div className="mt-12 grid grid-cols-2 gap-4 border-y border-white/[0.08] py-6 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-16 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-24 animate-pulse rounded bg-white/[0.06]" />
            </div>
          ))}
        </div>
        <div className="mt-12 aspect-[16/9] w-full animate-pulse rounded-2xl border border-[#3E3A38] bg-[#191A1D]" />
      </main>
    );
  }

  if (error || !project) {
    return (
      <main key="error" className="mx-auto flex min-h-[100dvh] max-w-3xl flex-col items-start justify-center px-6 pb-24 pt-28 sm:px-10">
        <p className="font-mono text-[11px] tracking-[0.18em] text-[#DC6C57] uppercase">
          404 // Archive Entry Missing
        </p>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-5xl">
          Project Not Found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#B8B3AD]">
          {error || 'This case study could not be located in the archive or may have been moved.'}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <DirectionalFlipButton
            label="Back to Works"
            showArrow
            variant="light"
            onClick={handleBackToProjects}
            className="h-[36px] px-4"
            textClassName="text-xs font-medium"
          />
          <DirectionalFlipButton
            label="Go Home"
            variant="dark"
            onClick={() => navigate('/')}
            className="h-[36px] px-4"
            textClassName="text-xs font-normal"
          />
        </div>
      </main>
    );
  }

  const liveHref = safeExternalUrl(project.liveUrl);
  const repoHref = safeExternalUrl(project.repoUrl);
  const titleWords = String(project.title || '').trim().split(/\s+/).filter(Boolean);
  const categoryLabel = project.category || (project.featured ? 'Featured Case Study' : 'Case Study');
  const displayYear =
    project.year ||
    (project.createdAt ? String(new Date(project.createdAt).getFullYear()) : '2026');
  const displayRole = project.role || 'Design & Engineering';
  const displayClient = project.client || 'Independent';
  const highlights = Array.isArray(project.highlights) ? project.highlights.filter(Boolean) : [];
  const techStack = Array.isArray(project.techStack) ? project.techStack.filter(Boolean) : [];

  return (
    <main key={project.slug} ref={pageRef} className="relative overflow-x-clip bg-[#141517] pb-20 pt-24 sm:pt-28">
      {/* Persistent Scrubbed Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#DC6C57] via-[#E68875] to-[#F2EFE9] will-change-transform"
        />
      </div>

      {/* Subtle Atmospheric Blueprint Grid & Glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[920px] overflow-hidden">
        <div
          ref={bgGridRef}
          className="absolute inset-0 opacity-[0.22] will-change-transform"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse 85% 75% at 50% 25%, black 25%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 25%, black 25%, transparent 100%)',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_16%,rgba(220,108,87,0.12),transparent_44%),radial-gradient(circle_at_18%_42%,rgba(242,239,233,0.04),transparent_48%)]" />
      </div>

      {/* ACT I: Editorial Hero */}
      <section className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-10 md:px-12">
        {/* Top Navigation Breadcrumb Bar */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            state={{ scrollTo: '#projects' }}
            data-detail-top
            className="group inline-flex cursor-pointer items-center gap-2.5 py-1 font-mono text-[11px] tracking-[0.16em] text-[#B8B3AD] uppercase transition-colors hover:text-[#F2EFE9]"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#3E3A38] bg-[#18191B] text-[#F2EFE9] transition-colors group-hover:border-[#DC6C57] group-hover:text-[#DC6C57]">
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3 transition-transform duration-300 group-hover:-translate-x-0.5">
                <path
                  d="M10.5 3.5L6 8L10.5 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </span>
            <WaveFlipText text="Selected Works" flipClassName="text-[#DC6C57]" />
          </Link>
        </nav>

        {/* Masked Split-Word Kinetic Headline */}
        <div className="mt-10 sm:mt-14">
          <h1
            aria-label={project.title}
            className="font-display flex flex-wrap gap-x-[0.25em] text-4xl leading-[0.98] font-extrabold tracking-tight text-[#F2EFE9] sm:text-5xl md:text-6xl lg:text-[4.4rem]"
          >
            {titleWords.map((word, idx) => (
              <span key={`${word}-${idx}`} className="contents">
                <span className="inline-block overflow-hidden pb-1">
                  <span
                    data-detail-title-word
                    className="inline-block origin-bottom-left will-change-transform"
                  >
                    {word}
                  </span>
                </span>
                {idx < titleWords.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <p
              data-detail-lead
              className="max-w-2xl text-base leading-relaxed text-[#B8B3AD] sm:text-lg"
            >
              {project.summary}
            </p>

            <div data-detail-lead className="flex flex-wrap items-center gap-3">
              {liveHref && (
                <DirectionalFlipButton
                  label="View Live"
                  showArrow
                  variant="light"
                  href={liveHref}
                  ariaLabel={`Open live site for ${project.title}`}
                  className="h-[38px] px-4"
                  textClassName="text-xs font-medium"
                />
              )}
              {repoHref && (
                <DirectionalFlipButton
                  label="Source Code"
                  showArrow
                  variant="dark"
                  href={repoHref}
                  ariaLabel={`Open source repository for ${project.title}`}
                  className="h-[38px] px-4"
                  textClassName="text-xs font-normal"
                />
              )}
            </div>
          </div>
        </div>

        {/* Architectural Spec Strip */}
        <div className="mt-10 sm:mt-12">
          <div
            data-detail-spec-rule
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-[#3E3A38] via-[#DC6C57]/55 to-[#3E3A38]"
          />

          <div className="grid grid-cols-2 gap-6 py-6 sm:grid-cols-4 sm:gap-8">
            <div data-detail-spec>
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#A6A19B] uppercase">
                Role
              </p>
              <p className="mt-1.5 font-display text-sm font-semibold text-[#F2EFE9] sm:text-base">
                {displayRole}
              </p>
            </div>
            <div data-detail-spec>
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#A6A19B] uppercase">
                Client
              </p>
              <p className="mt-1.5 font-display text-sm font-semibold text-[#F2EFE9] sm:text-base">
                {displayClient}
              </p>
            </div>
            <div data-detail-spec>
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#A6A19B] uppercase">
                Discipline
              </p>
              <p className="mt-1.5 font-display text-sm font-semibold text-[#DC6C57] sm:text-base">
                {categoryLabel}
              </p>
            </div>
            <div data-detail-spec>
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#A6A19B] uppercase">
                Year
              </p>
              <p className="mt-1.5 font-mono text-sm font-medium text-[#F2EFE9] tabular-nums sm:text-base">
                {displayYear}
              </p>
            </div>
          </div>

          <div
            data-detail-spec-rule
            aria-hidden="true"
            className="h-px w-full bg-white/[0.08]"
          />
        </div>
      </section>

      {/* ACT II: Hero Visual Stage with Curtain Shutter Reveal & TechFrame */}
      <section className="relative z-10 mx-auto mt-12 max-w-[1440px] px-6 sm:mt-16 sm:px-10 md:px-12">
        <TechFrame
          label="HERO MEDIA"
          color="#F0EDE8"
          specks={18}
          targetSelector={project.imageUrl ? 'img' : '[data-stage-fallback-main]'}
          ignoreSelector="a, button"
        >
          <div
            ref={heroStageRef}
            onPointerMove={handleHeroStageMove}
            onPointerLeave={resetHeroStage}
            className="relative overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#191A1D] shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
          >
            {/* Cursor specular sheen */}
            <div
              ref={heroSheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 opacity-0 mix-blend-screen"
            />

            {project.imageUrl ? (
              <div data-detail-media-curtain className="relative overflow-hidden">
                {/* Leading terracotta shutter scan beam */}
                <div
                  data-detail-media-scan
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-[#DC6C57]/35 via-[#DC6C57]/10 to-transparent"
                />

                {/* Top editorial browser chrome */}
                <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] bg-[#18191C]/95 px-4 py-2.5 sm:px-5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#DC6C57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  </div>
                  <span className="truncate font-mono text-[9.5px] tracking-[0.16em] text-[#A6A19B] uppercase">
                    {project.slug} // showcase
                  </span>
                </div>

                <div className="relative aspect-[16/9] max-h-[680px] w-full overflow-hidden bg-[#111214]">
                  <img
                    ref={heroImgRef}
                    src={project.imageUrl}
                    width={1600}
                    height={900}
                    alt={`${project.title} — showcase by ${SITE_PROFILE.name}`}
                    decoding="async"
                    fetchPriority="high"
                    className="h-full w-full object-cover will-change-transform"
                  />
                </div>
              </div>
            ) : (
              <FallbackShowcaseStage project={project} />
            )}
          </div>
        </TechFrame>
      </section>

      {/* ACT III: Editorial Narrative with Exact About Me Paragraph Scroll Reveal */}
      {narrativeSections.length > 0 && (
        <section
          data-detail-narrative-wrap
          className="relative z-10 mx-auto mt-20 max-w-[1440px] border-t border-white/[0.08] px-6 pt-16 sm:mt-28 sm:px-10 sm:pt-20 md:px-12"
        >
          <div className="grid gap-12 md:grid-cols-12 md:gap-12">
            {/* Left Sticky Drafting Column */}
            <div className="md:col-span-4">
              <div className="space-y-8 md:sticky md:top-28">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#F2EFE9] sm:text-3xl">
                    Story &amp; Craft
                  </h2>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#A6A19B]">
                    Scroll through each chapter or hover a paragraph to isolate focus.
                  </p>
                </div>

                <div className="hidden md:flex md:items-center md:justify-start">
                  <DraftingReticle reticleRef={reticleRef} />
                </div>

                <div className="hidden space-y-2 border-t border-white/[0.08] pt-4 md:block">
                  {narrativeSections.map((sec) => (
                    <div
                      key={sec.id}
                      className="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.14em] text-[#B8B3AD] uppercase"
                    >
                      <span className="text-[#DC6C57]">{sec.index}</span>
                      <span>{sec.eyebrow}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Interactive Narrative Column using AboutSection paragraph animation */}
            <div className="space-y-16 md:col-span-8 md:space-y-20">
              {narrativeSections.map((sec, idx) => (
                <article key={sec.id} className="space-y-6">
                  <div data-detail-narrative-head>
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-2xl italic text-[#DC6C57]">
                        {sec.index}
                      </span>
                      <span className="font-mono text-[10.5px] tracking-[0.18em] text-[#A6A19B] uppercase">
                        {sec.eyebrow} &mdash; {sec.title}
                      </span>
                    </div>
                    <div
                      data-detail-narrative-rule
                      aria-hidden="true"
                      className="mt-3 h-px w-full origin-left bg-gradient-to-r from-[#3E3A38] via-[#DC6C57]/40 to-transparent"
                    />
                  </div>

                  <EditorialProse
                    paragraphs={sec.paragraphs}
                    start="top 84%"
                    end="bottom 74%"
                    baseOpacity={0.16}
                    italicWords={idx === 0 ? titleWords.slice(0, 1) : []}
                  />
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ACT IV: Key Highlights & Technology Architecture */}
      {(highlights.length > 0 || techStack.length > 0) && (
        <section className="relative z-10 mx-auto mt-20 max-w-[1440px] border-t border-white/[0.08] px-6 pt-16 sm:mt-24 sm:px-10 sm:pt-20 md:px-12">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
            {/* Key Highlights */}
            {highlights.length > 0 && (
              <div className={techStack.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#F2EFE9] sm:text-3xl">
                  Key Outcomes &amp; Deliverables
                </h2>

                <div className="mt-8">
                  {highlights.map((item, idx) => (
                    <div key={`${idx}-${item.slice(0, 16)}`} className="group relative">
                      <div
                        data-detail-highlight-rule
                        aria-hidden="true"
                        className="h-px w-full origin-left bg-white/[0.10]"
                      />
                      <div
                        data-detail-highlight
                        className="flex items-start gap-5 py-5 transition-colors duration-300"
                      >
                        <span className="shrink-0 font-serif text-2xl leading-none italic text-[#F2EFE9]/30 transition-colors duration-300 group-hover:text-[#DC6C57]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <p className="text-sm leading-relaxed text-[#E5E1DC] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 sm:text-base">
                          {item}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div
                    data-detail-highlight-rule
                    aria-hidden="true"
                    className="h-px w-full origin-left bg-white/[0.10]"
                  />
                </div>
              </div>
            )}

            {/* Built With Tech Stack */}
            {techStack.length > 0 && (
              <div className={highlights.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#F2EFE9] sm:text-3xl">
                  Built With
                </h2>

                <div
                  className={`mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 ${
                    highlights.length > 0 ? 'lg:grid-cols-2' : 'lg:grid-cols-4'
                  }`}
                >
                  {techStack.map((tech, idx) => {
                    const isFocused = hoveredTechIdx === idx;
                    return (
                      <div
                        key={tech}
                        data-detail-tech
                        className={`relative ${isFocused ? 'z-20' : 'z-0'}`}
                      >
                        <TechFrame
                          label={tech.toUpperCase()}
                          color="#F0EDE8"
                          specks={14}
                          targetSelector="[data-tech-card]"
                          onHoverChange={(focused) =>
                            setHoveredTechIdx((prev) =>
                              focused ? idx : prev === idx ? null : prev
                            )
                          }
                        >
                          <div
                            data-tech-card
                            className={`relative overflow-hidden rounded-xl border bg-[#191A1D] p-4 transition-colors duration-300 ${
                              isFocused ? 'border-[#F2EFE9]/55' : 'border-[#3E3A38]'
                            }`}
                          >
                            <p
                              className={`font-mono text-[9px] tracking-[0.16em] uppercase transition-colors duration-300 ${
                                isFocused ? 'text-[#DC6C57]' : 'text-[#8E8983]'
                              }`}
                            >
                              [{String(idx + 1).padStart(2, '0')}]
                            </p>
                            <div className="mt-1.5 overflow-x-clip py-0.5 font-display text-sm font-semibold text-[#F2EFE9]">
                              <WaveFlipText
                                text={tech}
                                active={isFocused}
                                flipClassName="text-[#DC6C57]"
                              />
                            </div>
                          </div>
                        </TechFrame>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ACT V: Visual Showcase Gallery (when added via Admin) */}
      {gallery.length > 0 && (
        <section className="relative z-10 mx-auto mt-20 max-w-[1440px] border-t border-white/[0.08] px-6 pt-16 sm:mt-24 sm:px-10 sm:pt-20 md:px-12">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#F2EFE9] sm:text-3xl">
              Interface &amp; System Frames
            </h2>
            <p className="font-mono text-[10.5px] tracking-[0.16em] text-[#A6A19B] uppercase">
              Click any frame to inspect
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-12">
            {gallery.map((item, idx) => {
              const isWide = idx % 3 === 0;
              return (
                <div
                  key={`${item.imageUrl}-${idx}`}
                  className={isWide ? 'md:col-span-12' : 'md:col-span-6'}
                >
                  <TechFrame label={`FRAME ${String(idx + 1).padStart(2, '0')}`} color="#F0EDE8" specks={14}>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group block w-full cursor-pointer overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#191A1D] text-left transition-colors duration-300 hover:border-[#F2EFE9]/55 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57]"
                    >
                      <div
                        data-detail-gallery-curtain
                        className={`relative w-full overflow-hidden bg-[#111214] ${
                          isWide ? 'aspect-[16/9]' : 'aspect-[16/10]'
                        }`}
                      >
                        <img
                          data-detail-gallery-img
                          src={item.imageUrl}
                          width={1600}
                          height={isWide ? 900 : 1000}
                          alt={
                            item.caption
                              ? `${project.title} — ${item.caption} by ${SITE_PROFILE.name}`
                              : `${project.title} interface frame ${idx + 1} by ${SITE_PROFILE.name}`
                          }
                          loading="lazy"
                          decoding="async"
                          className="block h-full w-full object-cover will-change-transform"
                        />
                      </div>

                      <div className="flex w-full items-center justify-between gap-4 border-t border-white/[0.08] px-4 py-3 sm:px-5">
                        <span className="truncate font-mono text-[10.5px] tracking-[0.1em] text-[#B8B3AD]">
                          {item.caption || `Frame ${String(idx + 1).padStart(2, '0')}`}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[9.5px] tracking-[0.16em] text-[#DC6C57] uppercase opacity-80 transition-opacity group-hover:opacity-100">
                          <span>Expand</span>
                          <svg
                            viewBox="0 0 12 12"
                            fill="none"
                            aria-hidden="true"
                            className="h-2.5 w-2.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          >
                            <path
                              d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="square"
                            />
                          </svg>
                        </span>
                      </div>
                    </button>
                  </TechFrame>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ACT VI: Next / Previous Project Portal */}
      <section
        data-detail-next
        className="relative z-10 mx-auto mt-24 max-w-[1440px] border-t border-[#3E3A38] px-6 pt-14 sm:mt-28 sm:px-10 sm:pt-16 md:px-12"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#DC6C57] uppercase">
            Continue Exploring
          </p>
          <div className="flex items-center gap-4">
            {prevProject && (
              <Link
                to={`/projects/${prevProject.slug}`}
                state={{ project: prevProject }}
                className="font-mono text-[10.5px] tracking-[0.14em] text-[#B8B3AD] uppercase transition-colors hover:text-[#F2EFE9]"
              >
                &larr; Prev: {prevProject.title}
              </Link>
            )}
            <button
              type="button"
              onClick={handleBackToProjects}
              className="cursor-pointer font-mono text-[10.5px] tracking-[0.14em] text-[#F2EFE9] uppercase underline decoration-[#DC6C57] underline-offset-4 hover:text-[#DC6C57]"
            >
              All Projects
            </button>
          </div>
        </div>

        {nextProject ? (
          <Link
            to={`/projects/${nextProject.slug}`}
            state={{ project: nextProject }}
            onMouseEnter={() => setNextHovered(true)}
            onMouseLeave={() => setNextHovered(false)}
            onFocus={() => setNextHovered(true)}
            onBlur={() => setNextHovered(false)}
            className="group relative mt-6 flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#191A1D] p-6 transition-[border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#DC6C57]/80 hover:bg-[#1D1E22] sm:flex-row sm:items-center sm:p-9"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-[#DC6C57] via-[#E68875] to-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                nextHovered ? 'scale-x-100' : 'scale-x-0'
              }`}
            />

            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#A6A19B] uppercase">
                Next Project &middot; {nextProject.category || (nextProject.featured ? 'Featured' : 'Work')}
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:text-4xl">
                <WaveFlipText
                  text={nextProject.title}
                  active={nextHovered}
                  flipClassName="text-[#DC6C57]"
                />
              </h3>
              {nextProject.summary && (
                <p className="mt-2 line-clamp-2 max-w-xl text-xs leading-relaxed text-[#B8B3AD] sm:text-sm">
                  {nextProject.summary}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-4">
              {nextProject.imageUrl && (
                <div className="hidden h-20 w-32 overflow-hidden rounded-lg border border-white/[0.12] bg-[#141517] sm:block">
                  <img
                    src={nextProject.imageUrl}
                    width={128}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    alt=""
                    aria-hidden="true"
                    className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      nextHovered ? 'scale-108' : 'scale-100'
                    }`}
                  />
                </div>
              )}

              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#3E3A38] bg-[#141517] text-[#F2EFE9] transition-all duration-300 group-hover:border-[#DC6C57] group-hover:bg-[#DC6C57] group-hover:text-[#141517]">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <path
                    d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="square"
                  />
                </svg>
              </span>
            </div>
          </Link>
        ) : (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#3E3A38] bg-[#191A1D] p-6 sm:p-8">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#A6A19B] uppercase">
                Archive Complete
              </p>
              <p className="font-display mt-1 text-xl font-bold text-[#F2EFE9]">
                Return to Selected Works
              </p>
            </div>
            <DirectionalFlipButton
              label="View All Projects"
              showArrow
              variant="light"
              onClick={handleBackToProjects}
              className="h-[36px] px-4"
              textClassName="text-xs font-medium"
            />
          </div>
        )}
      </section>

      {/* Gallery Lightbox Modal */}
      {lightboxIdx !== null && gallery[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery preview"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#18191B] shadow-[0_36px_100px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3 sm:px-6">
              <span className="truncate font-mono text-[10.5px] tracking-[0.14em] text-[#B8B3AD] uppercase">
                Frame {String(lightboxIdx + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
                {gallery[lightboxIdx].caption ? ` — ${gallery[lightboxIdx].caption}` : ''}
              </span>

              <div className="flex items-center gap-2">
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Previous image"
                      className="cursor-pointer rounded-md border border-[#3E3A38] px-2.5 py-1 font-mono text-[10px] text-[#F2EFE9] hover:border-[#DC6C57]"
                    >
                      &larr;
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((i) => (i + 1) % gallery.length)}
                      aria-label="Next image"
                      className="cursor-pointer rounded-md border border-[#3E3A38] px-2.5 py-1 font-mono text-[10px] text-[#F2EFE9] hover:border-[#DC6C57]"
                    >
                      &rarr;
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="cursor-pointer rounded-md border border-[#3E3A38] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#B8B3AD] uppercase hover:border-[#F2EFE9] hover:text-[#F2EFE9]"
                >
                  ESC
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center bg-[#111214] p-2 sm:p-4">
              <img
                src={gallery[lightboxIdx].imageUrl}
                alt={gallery[lightboxIdx].caption || project.title}
                className="max-h-[75vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
