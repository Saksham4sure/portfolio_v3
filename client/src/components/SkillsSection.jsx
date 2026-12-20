import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLenis } from '../context/LenisContext.jsx';
import { applyCardTilt, resetCardTilt } from '../lib/cardTilt.js';
import { animateCursorFill } from '../lib/cursorFill.js';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import ScrollRevealWords from './ScrollRevealWords.jsx';
import SkillDossier from './SkillDossier.jsx';
import TechFrame from './TechFrame.jsx';

const SKILL_CARDS = [
  {
    id: 'git',
    frameLabel: 'GIT',
    title: ['Git', ''],
    caption: ['BRANCHING WORKFLOW &', 'VERSION CONTROL'],
    badge: 'VCS // BRANCH',
    role: 'Distributed Version Control',
    summary:
      'Tracks every code change, isolates feature branches cleanly, and keeps releases reversible.',
    layer: 'Tooling',
    focus: 'Branching & History',
    gradient: 'linear-gradient(152deg, #FF7B5E 0%, #F05032 52%, #F6C1AB 100%)',
    textColor: '#1B0D0A',
    subColor: 'rgba(27, 13, 10, 0.8)',
    borderColor: 'rgba(255, 236, 230, 0.56)',
    sheenColor: 'rgba(255, 244, 238, 0.36)',
    fanOffsetDesktop: -30,
    fanOffsetMobile: -18,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <defs>
          <mask id="git-logo-cutout">
            <rect width="120" height="120" fill="white" />
            <path
              d="M44 26L76 58M60 42V76"
              stroke="black"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <circle cx="60" cy="42" r="9.5" fill="black" />
            <circle cx="60" cy="76" r="9.5" fill="black" />
            <circle cx="76" cy="58" r="9.5" fill="black" />
          </mask>
        </defs>
        <rect
          x="22"
          y="22"
          width="76"
          height="76"
          rx="11"
          transform="rotate(45 60 60)"
          fill="currentColor"
          mask="url(#git-logo-cutout)"
        />
      </svg>
    ),
  },
  {
    id: 'gsap',
    frameLabel: 'GSAP',
    title: ['GSAP', ''],
    caption: ['TIMELINE PHYSICS &', 'SCROLL CHOREOGRAPHY'],
    badge: 'FX // MOTION',
    role: 'Choreographed Web Motion',
    summary:
      'Drives 60fps timelines, scroll-linked triggers, and physics-eased interface transitions.',
    layer: 'Animation',
    focus: 'Timelines & Scroll',
    gradient: 'linear-gradient(154deg, #F4F8AE 0%, #C6E73D 54%, #88CE02 100%)',
    textColor: '#151B07',
    subColor: 'rgba(21, 27, 7, 0.78)',
    borderColor: 'rgba(255, 255, 224, 0.7)',
    sheenColor: 'rgba(255, 255, 232, 0.44)',
    fanOffsetDesktop: -20,
    fanOffsetMobile: -12,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        {/* GreenSock GSAP dynamic ribbon & wordmark */}
        <path
          d="M22 44C32 22 58 14 82 24C98 30.5 106 44 102 58"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M98 76C88 98 62 106 38 96C22 89.5 14 76 18 62"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <text
          x="60"
          y="67"
          textAnchor="middle"
          fill="currentColor"
          fontFamily='"Manrope", sans-serif'
          fontWeight="800"
          fontStyle="italic"
          fontSize="26"
          letterSpacing="-1"
        >
          GSAP
        </text>
      </svg>
    ),
  },
  {
    id: 'tailwind',
    frameLabel: 'TAILWIND',
    title: ['Tailwind', 'CSS'],
    caption: ['UTILITY DESIGN', 'SYSTEMS AT SPEED'],
    badge: 'CSS // UTILITY',
    role: 'Utility Design Systems',
    summary:
      'Shapes responsive interfaces and consistent visual tokens with zero unused CSS overhead.',
    layer: 'Styling',
    focus: 'Layout & Tokens',
    gradient: 'linear-gradient(155deg, #EDF9FF 0%, #BEEFFF 52%, #47C5F4 100%)',
    textColor: '#0C2330',
    subColor: 'rgba(12, 35, 48, 0.76)',
    borderColor: 'rgba(255, 255, 255, 0.78)',
    sheenColor: 'rgba(255, 255, 255, 0.5)',
    fanOffsetDesktop: -10,
    fanOffsetMobile: -6,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        {/* Official Tailwind CSS double-wave path */}
        <g transform="translate(12, 31) scale(1.78)">
          <path
            d="M27 0c-7.2 0-11.7 3.6-13.5 10.8 2.7-3.6 5.85-4.95 9.45-4.05 2.054.513 3.522 2.004 5.147 3.653C30.744 13.09 33.808 16.2 40.5 16.2c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C36.756 3.11 33.692 0 27 0zM13.5 16.2C6.3 16.2 1.8 19.8 0 27c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C17.244 29.29 20.308 32.4 27 32.4c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C23.256 19.31 20.192 16.2 13.5 16.2z"
            fill="currentColor"
          />
        </g>
      </svg>
    ),
  },
  {
    id: 'mongodb',
    frameLabel: 'MONGODB',
    title: ['MongoDB', ''],
    caption: ['DOCUMENT SCHEMAS &', 'DATA AGGREGATION'],
    badge: 'DB // DOCUMENT',
    role: 'Flexible Document Store',
    summary:
      'Models application data as structured documents with fast indexing and aggregation queries.',
    layer: 'Database',
    focus: 'Schemas & Queries',
    gradient: 'linear-gradient(154deg, #0E3B2B 0%, #0E6D46 52%, #19B861 100%)',
    textColor: '#ECFFF4',
    subColor: 'rgba(236, 255, 244, 0.84)',
    borderColor: 'rgba(180, 255, 212, 0.36)',
    sheenColor: 'rgba(120, 255, 180, 0.25)',
    fanOffsetDesktop: 0,
    fanOffsetMobile: 0,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        {/* Official MongoDB leaf silhouette + center stem */}
        <path
          d="M60 13C60 13 83 36 83 64C83 84.5 69.5 96.5 62 100.5L61.5 108H58.5L58 100.5C50.5 96.5 37 84.5 37 64C37 36 60 13 60 13Z"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <line x1="60" y1="22" x2="60" y2="106" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'nodejs',
    frameLabel: 'NODE.JS',
    title: ['Node.js', ''],
    caption: ['EVENT-DRIVEN', 'SERVER RUNTIME'],
    badge: 'JS // RUNTIME',
    role: 'Asynchronous Server Runtime',
    summary:
      'Executes non-blocking server logic for fast APIs, background tasks, and real-time services.',
    layer: 'Backend',
    focus: 'Event-Driven I/O',
    gradient: 'linear-gradient(152deg, #EBF5B6 0%, #BAE15E 54%, #6DB53B 100%)',
    textColor: '#131D0D',
    subColor: 'rgba(19, 29, 13, 0.78)',
    borderColor: 'rgba(255, 255, 232, 0.6)',
    sheenColor: 'rgba(244, 255, 214, 0.38)',
    fanOffsetDesktop: 10,
    fanOffsetMobile: 6,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <path
          d="M60 14L99 36.5V81.5L60 104L21 81.5V36.5L60 14Z"
          stroke="currentColor"
          strokeWidth="4.8"
          strokeLinejoin="round"
        />
        {/* JS monogram inside Node hexagon */}
        <path
          d="M50 45V68C50 73.5 46.5 77 41 77C37.5 77 34.5 75 33 72"
          stroke="currentColor"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M84 50C82 46.5 78.5 44.5 74 44.5C68.5 44.5 64.5 47.8 64.5 52.2C64.5 57.5 69.5 59.2 75 60.8C81 62.5 85.5 64.5 85.5 70C85.5 74.8 81 78 74.5 78C69 78 64.5 75.5 62.5 71.5"
          stroke="currentColor"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'express',
    frameLabel: 'EXPRESS',
    title: ['Express', ''],
    caption: ['RESTFUL APIS &', 'MIDDLEWARE ROUTING'],
    badge: 'API // SERVER',
    role: 'Minimalist HTTP Framework',
    summary:
      'Structures REST endpoints, authentication middleware, validation, and clean error handling.',
    layer: 'API Layer',
    focus: 'Routing & Security',
    gradient: 'linear-gradient(155deg, #F6F4EE 0%, #E3E6EC 52%, #C2C9D4 100%)',
    textColor: '#16181D',
    subColor: 'rgba(22, 24, 29, 0.74)',
    borderColor: 'rgba(255, 255, 255, 0.72)',
    sheenColor: 'rgba(255, 255, 255, 0.45)',
    fanOffsetDesktop: 20,
    fanOffsetMobile: 12,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        {/* Official minimalist geometric 'ex' mark */}
        <path
          d="M55 64C55 48 45.5 39 34 39C21.5 39 13 49 13 62.5C13 76.5 22 86 35 86C44.5 86 51.5 81 54 74.5"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line x1="14.5" y1="61" x2="54" y2="61" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
        <path
          d="M66 40L104 85M104 40L66 85"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'react',
    frameLabel: 'REACT',
    title: ['React', ''],
    caption: ['COMPONENT UI &', 'STATE ARCHITECTURE'],
    badge: 'FE // LIBRARY',
    role: 'Declarative UI Engine',
    summary:
      'Composes interactive interfaces from reusable state-driven components and custom hooks.',
    layer: 'Frontend',
    focus: 'Components & State',
    gradient: 'linear-gradient(150deg, #0E435D 0%, #176A8F 50%, #32B3DC 100%)',
    textColor: '#F2FBFF',
    subColor: 'rgba(242, 251, 255, 0.84)',
    borderColor: 'rgba(255, 255, 255, 0.34)',
    sheenColor: 'rgba(130, 232, 255, 0.28)',
    fanOffsetDesktop: 30,
    fanOffsetMobile: 18,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <circle cx="60" cy="60" r="8.5" fill="currentColor" />
        <ellipse cx="60" cy="60" rx="46" ry="17.5" stroke="currentColor" strokeWidth="4.5" />
        <ellipse
          cx="60"
          cy="60"
          rx="46"
          ry="17.5"
          transform="rotate(60 60 60)"
          stroke="currentColor"
          strokeWidth="4.5"
        />
        <ellipse
          cx="60"
          cy="60"
          rx="46"
          ry="17.5"
          transform="rotate(120 60 60)"
          stroke="currentColor"
          strokeWidth="4.5"
        />
      </svg>
    ),
  },
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function easeInOutSine(t) {
  return 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
}

function getCardAngle(idx, total, progress, fanOffset) {
  const leadOrder = total - 1 - idx;
  const enterStart = leadOrder * 0.022;
  const enterSpan = 0.35;
  const exitStart = 0.66 + leadOrder * 0.02;
  const exitSpan = 0.22;

  const startDeg = -76 + fanOffset * 0.35;
  const exitDeg = 82 + fanOffset * 0.35;

  if (progress <= enterStart + enterSpan) {
    const t = easeInOutSine((progress - enterStart) / enterSpan);
    return startDeg + (fanOffset - startDeg) * t;
  }

  if (progress < exitStart) {
    return fanOffset;
  }

  const t = easeInOutSine((progress - exitStart) / exitSpan);
  return fanOffset + (exitDeg - fanOffset) * t;
}

function getBaseCardDimensions(vw) {
  if (vw >= 1024) return { width: 214, height: Math.round(214 * 1.4) };
  if (vw >= 768) return { width: 196, height: Math.round(196 * 1.4) };
  if (vw >= 640) return { width: 178, height: Math.round(178 * 1.4) };
  return { width: 152, height: Math.round(152 * 1.4) };
}

function ArrowVector({ direction = 'next', className = '' }) {
  const isPrev = direction === 'prev';
  return (
    <svg viewBox="0 0 28 14" fill="none" aria-hidden="true" className={className}>
      {isPrev ? (
        <>
          <path d="M24.5 7H4.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path
            d="M10 2L4 7L10 12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path d="M3.5 7H23.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path
            d="M18 2L24 7L18 12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}

/**
 * Smooth Awwwards-style directional arrow control with cursor-entry radial fill
 * and kinetic one-way arrow shoot animation on hover/tap.
 */
function SkillArrowButton({ direction = 'next', onClick, ariaLabel }) {
  const btnRef = useRef(null);
  const fillRef = useRef(null);
  const primaryRef = useRef(null);
  const incomingRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const dirSign = direction === 'prev' ? -1 : 1;

  useEffect(() => {
    const reset = () => {
      animateCursorFill(btnRef.current, fillRef.current, null, false);
      setHovered(false);
    };
    const onVis = () => {
      if (document.hidden) reset();
    };
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const triggerArrowShoot = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!primaryRef.current || !incomingRef.current) return;

    gsap.killTweensOf([primaryRef.current, incomingRef.current]);
    gsap.fromTo(
      primaryRef.current,
      { x: 0, opacity: 1 },
      { x: dirSign * 26, opacity: 0, duration: 0.34, ease: 'power3.in' }
    );
    gsap.fromTo(
      incomingRef.current,
      { x: -dirSign * 26, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.44, delay: 0.04, ease: 'expo.out' }
    );
  };

  const handlePointerEnter = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    animateCursorFill(btnRef.current, fillRef.current, e, true);
    setHovered(true);
    triggerArrowShoot();
  };

  const handlePointerLeave = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    animateCursorFill(btnRef.current, fillRef.current, e, false);
    setHovered(false);
  };

  const handleClick = (e) => {
    triggerArrowShoot();
    if (btnRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        btnRef.current,
        { scale: 0.92 },
        { scale: 1, duration: 0.36, ease: 'back.out(2)', overwrite: 'auto' }
      );
    }
    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      aria-label={ariaLabel}
      className={`group isolate relative flex h-10 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border backdrop-blur-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57] sm:w-16 ${
        hovered
          ? 'border-[#F2EFE9] bg-[#18191B] text-[#141517]'
          : 'border-[#3E3A38] bg-[#18191B]/95 text-[#F2EFE9] hover:border-[#DC6C57]/80'
      }`}
    >
      <span
        ref={fillRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-0 rounded-full bg-[#F2EFE9] will-change-transform"
        style={{ transform: 'translate(-50%, -50%) scale(0)' }}
      />

      <span className="relative z-10 flex h-4 w-7 items-center justify-center overflow-hidden">
        <span
          ref={primaryRef}
          className={`flex items-center justify-center opacity-0 will-change-transform transition-colors duration-250 ${
            hovered ? 'text-[#141517]' : 'text-[#F2EFE9]'
          }`}
        >
          <ArrowVector direction={direction} className="h-3.5 w-7" />
        </span>
        <span
          ref={incomingRef}
          className={`absolute inset-0 flex items-center justify-center will-change-transform transition-colors duration-250 ${
            hovered ? 'text-[#141517]' : 'text-[#F2EFE9]'
          }`}
        >
          <ArrowVector direction={direction} className="h-3.5 w-7" />
        </span>
      </span>
    </button>
  );
}

export default function SkillsSection() {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const stageAreaRef = useRef(null);
  const stageWidthRef = useRef(0);
  const orbitRefs = useRef([]);
  const cardStageRefs = useRef([]);
  const cardInnerRefs = useRef([]);
  const cardSheenRefs = useRef([]);
  const cardWrapRefs = useRef([]);
  const controlsWrapRef = useRef(null);

  const arcPosesRef = useRef(SKILL_CARDS.map(() => ({ x: 0, y: 0, thetaDeg: 0, opacity: 1 })));
  const gsapControlledRef = useRef(new Set());
  const prevSelectedIdxRef = useRef(null);
  const selectedIdxRef = useRef(null);
  const lastSkillRef = useRef(SKILL_CARDS[3]);
  const openScrollYRef = useRef(0);
  const scrollGraceUntilRef = useRef(0);
  const progressRef = useRef(0);

  const { scrollTo } = useLenis();
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [touchFocusedIdx, setTouchFocusedIdx] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [layoutMetrics, setLayoutMetrics] = useState({
    isMobile: false,
    focusY: 0,
    focusScale: 1.15,
    scaledW: 246,
    scaledH: 344,
    deckControlsY: 120,
    focusControlsY: 194,
  });

  selectedIdxRef.current = selectedIdx;
  if (selectedIdx !== null) {
    lastSkillRef.current = SKILL_CARDS[selectedIdx];
  }

  const activeDeckIdx = hoveredIdx !== null ? hoveredIdx : touchFocusedIdx;
  const indicatorIdx = selectedIdx !== null ? selectedIdx : touchFocusedIdx !== null ? touchFocusedIdx : -1;

  const computeLayoutMetrics = useCallback(() => {
    const stickyEl = stickyRef.current;
    const stageEl = stageAreaRef.current;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = stickyEl?.offsetHeight || (typeof window !== 'undefined' ? window.innerHeight : 800);
    const isMobile = vw < 768;
    const { width: baseW, height: baseH } = getBaseCardDimensions(vw);

    let stageCenterYInSticky = vh * 0.52;
    if (stickyEl && stageEl) {
      const stickyRect = stickyEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      stageCenterYInSticky = stageRect.top - stickyRect.top + stageRect.height * 0.5;
    }

    let focusScale;
    if (isMobile) {
      const rawMobileScale = vw >= 640 ? 1.02 : 1.04;
      const maxFitScale = Math.max(0.76, (vh - 256 - 84) / baseH);
      focusScale = Math.min(rawMobileScale, maxFitScale);
    } else {
      const rawDesktopScale = vw >= 1024 ? 1.16 : 1.08;
      const maxFitScale = Math.max(0.8, (vh - 58 - 102) / baseH);
      focusScale = Math.min(rawDesktopScale, maxFitScale);
    }

    const scaledW = Math.round(baseW * focusScale);
    const scaledH = Math.round(baseH * focusScale);

    let desiredViewportY;
    if (isMobile) {
      const minCenterY = 256 + scaledH * 0.5;
      const maxCenterY = vh - 84 - scaledH * 0.5;
      desiredViewportY =
        minCenterY <= maxCenterY
          ? clamp(vh * 0.585, minCenterY, maxCenterY)
          : (minCenterY + maxCenterY) * 0.5;
    } else {
      const minCenterY = 56 + 16 + scaledH * 0.5;
      const maxCenterY = vh - 88 - scaledH * 0.5;
      desiredViewportY = clamp(vh * 0.5, minCenterY, Math.max(minCenterY, maxCenterY));
    }

    const focusY = Math.round(desiredViewportY - stageCenterYInSticky);
    const deckBaseYMobile = vw >= 640 ? -26 : -24;
    const rad18 = (18 * Math.PI) / 180;
    const rotatedHalfH = baseW * 0.5 * Math.sin(rad18) + baseH * 0.5 * Math.cos(rad18);
    // Position top edge of controls cleanly below the lowest tilted card corner + TechFrame margin
    const deckControlsY = Math.round(deckBaseYMobile + 12 + rotatedHalfH + 32);
    const focusControlsY = Math.round(focusY + scaledH * 0.5 + (isMobile ? 28 : 32));

    const next = {
      isMobile,
      focusY,
      focusScale,
      scaledW,
      scaledH,
      deckControlsY,
      focusControlsY,
    };
    setLayoutMetrics(next);
    return next;
  }, []);

  useLayoutEffect(() => {
    computeLayoutMetrics();
  }, [computeLayoutMetrics]);

  const updateArcPositions = useCallback((progress) => {
    progressRef.current = progress;
    const stageArea = stageAreaRef.current;
    if (!stageArea) return;

    const w = stageWidthRef.current || stageArea.offsetWidth || window.innerWidth;
    stageWidthRef.current = w;
    const isMobile = (typeof window !== 'undefined' ? window.innerWidth : w) < 768;
    const radius = isMobile
      ? Math.max(240, Math.min(320, w * 0.64))
      : Math.min(820, Math.max(520, w * 0.58));
    const baseY = isMobile ? (w >= 640 ? -26 : -24) : -26;
    const total = SKILL_CARDS.length;

    for (let i = 0; i < total; i += 1) {
      const orbitEl = orbitRefs.current[i];
      if (!orbitEl) continue;

      const fanOffset = isMobile ? SKILL_CARDS[i].fanOffsetMobile : SKILL_CARDS[i].fanOffsetDesktop;
      const thetaDeg = getCardAngle(i, total, progress, fanOffset);
      const thetaRad = (thetaDeg * Math.PI) / 180;

      const x = radius * Math.sin(thetaRad);
      const y = baseY + radius * (1 - Math.cos(thetaRad));
      const absDeg = Math.abs(thetaDeg);
      const opacity = absDeg <= 56 ? 1 : clamp(1 - (absDeg - 56) / 24, 0, 1);

      arcPosesRef.current[i] = { x, y, thetaDeg, opacity };

      if (gsapControlledRef.current.has(i)) {
        if (selectedIdxRef.current !== i) {
          gsap.to(orbitEl, {
            x,
            y,
            rotation: thetaDeg,
            scale: 1,
            opacity,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto',
            onComplete: () => {
              if (selectedIdxRef.current === i) return;
              gsapControlledRef.current.delete(i);
              const latest = arcPosesRef.current[i] || { x, y, thetaDeg, opacity };
              const tf = `translate3d(${latest.x.toFixed(1)}px, ${latest.y.toFixed(1)}px, 0) rotate(${latest.thetaDeg.toFixed(2)}deg)`;
              const op = latest.opacity.toFixed(3);
              gsap.set(orbitEl, { clearProps: 'transform,opacity' });
              orbitEl.style.transform = tf;
              orbitEl.style.opacity = op;
              orbitEl.__lastTf = tf;
              orbitEl.__lastOp = op;
            },
          });
        }
        continue;
      }

      const nextTransform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${thetaDeg.toFixed(2)}deg)`;
      const nextOpacity = opacity.toFixed(3);
      if (orbitEl.__lastTf !== nextTransform) {
        orbitEl.__lastTf = nextTransform;
        orbitEl.style.transform = nextTransform;
      }
      if (orbitEl.__lastOp !== nextOpacity) {
        orbitEl.__lastOp = nextOpacity;
        orbitEl.style.opacity = nextOpacity;
      }
    }
  }, []);

  // Ultra-smooth upward card glide on hover/focus (both in deck and when centered)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const hoverLiftY = isMobile ? -26 : -48;

    SKILL_CARDS.forEach((_, idx) => {
      const wrapEl = cardWrapRefs.current[idx];
      if (!wrapEl) return;
      const isDeckFocused = selectedIdx === null && activeDeckIdx === idx;
      const isCenterHovered = selectedIdx === idx && hoveredIdx === idx;
      gsap.to(wrapEl, {
        y: isDeckFocused ? hoverLiftY : isCenterHovered ? -6 : 0,
        scale: isCenterHovered ? 1.015 : 1,
        duration: reduced ? 0.01 : isCenterHovered ? 0.52 : 0.72,
        ease: isDeckFocused || isCenterHovered ? 'expo.out' : 'power3.out',
        overwrite: 'auto',
      });
    });
  }, [activeDeckIdx, hoveredIdx, selectedIdx]);

  // Smooth GSAP choreography when clicking, switching, or dismissing a focused card
  useEffect(() => {
    const prevIdx = prevSelectedIdxRef.current;
    prevSelectedIdxRef.current = selectedIdx;

    if (prevIdx === selectedIdx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const metrics = computeLayoutMetrics();
    const dur = reduced ? 0.01 : 0.72;

    // Glide previously selected card smoothly back to its arc slot
    if (prevIdx !== null && prevIdx !== selectedIdx) {
      const prevOrbit = orbitRefs.current[prevIdx];
      const pose = arcPosesRef.current[prevIdx] || { x: 0, y: 0, thetaDeg: 0, opacity: 1 };
      resetCardTilt(cardStageRefs.current[prevIdx], cardInnerRefs.current[prevIdx], 0.45, 0.5);

      if (prevOrbit) {
        gsapControlledRef.current.add(prevIdx);
        prevOrbit.__lastTf = null;
        prevOrbit.__lastOp = null;
        gsap.to(prevOrbit, {
          x: pose.x,
          y: pose.y,
          rotation: pose.thetaDeg,
          scale: 1,
          opacity: pose.opacity,
          duration: reduced ? 0.01 : 0.68,
          ease: 'expo.out',
          overwrite: 'auto',
          onComplete: () => {
            if (selectedIdxRef.current === prevIdx) return;
            gsapControlledRef.current.delete(prevIdx);
            const latest = arcPosesRef.current[prevIdx] || pose;
            const tf = `translate3d(${latest.x.toFixed(1)}px, ${latest.y.toFixed(1)}px, 0) rotate(${latest.thetaDeg.toFixed(2)}deg)`;
            const op = latest.opacity.toFixed(3);
            gsap.set(prevOrbit, { clearProps: 'transform,opacity' });
            prevOrbit.style.transform = tf;
            prevOrbit.style.opacity = op;
            prevOrbit.__lastTf = tf;
            prevOrbit.__lastOp = op;
          },
        });
      }
    }

    // Bring newly clicked card smoothly into center & front
    if (selectedIdx !== null) {
      const nextOrbit = orbitRefs.current[selectedIdx];
      if (nextOrbit) {
        const wasControlled = gsapControlledRef.current.has(selectedIdx);
        gsapControlledRef.current.add(selectedIdx);

        if (!wasControlled) {
          const pose = arcPosesRef.current[selectedIdx] || { x: 0, y: 0, thetaDeg: 0, opacity: 1 };
          gsap.set(nextOrbit, {
            x: pose.x,
            y: pose.y,
            rotation: pose.thetaDeg,
            scale: 1,
            opacity: pose.opacity,
          });
        }

        nextOrbit.__lastTf = null;
        nextOrbit.__lastOp = null;

        gsap.to(nextOrbit, {
          x: 0,
          y: metrics.focusY,
          rotation: 0,
          scale: metrics.focusScale,
          opacity: 1,
          duration: dur,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      }
    }

    // Synchronize below-card arrow navigation vertically with the card
    const controlsEl = controlsWrapRef.current;
    if (controlsEl) {
      if (metrics.isMobile) {
        gsap.to(controlsEl, {
          y: selectedIdx !== null ? metrics.focusControlsY : metrics.deckControlsY,
          opacity: 1,
          duration: dur,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      } else if (selectedIdx !== null) {
        if (prevIdx === null) {
          gsap.fromTo(
            controlsEl,
            { y: metrics.focusControlsY + 14, opacity: 0 },
            {
              y: metrics.focusControlsY,
              opacity: 1,
              duration: reduced ? 0.01 : 0.56,
              delay: reduced ? 0 : 0.1,
              ease: 'expo.out',
              overwrite: 'auto',
            }
          );
        } else {
          gsap.to(controlsEl, {
            y: metrics.focusControlsY,
            opacity: 1,
            duration: dur,
            ease: 'expo.out',
            overwrite: 'auto',
          });
        }
      } else {
        gsap.to(controlsEl, {
          y: metrics.focusControlsY + 10,
          opacity: 0,
          duration: reduced ? 0.01 : 0.3,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    }
  }, [selectedIdx, computeLayoutMetrics]);

  // Keep centered card and below-card arrows aligned on layout / resize / font load
  useLayoutEffect(() => {
    const syncControlsOnLayout = () => {
      const metrics = computeLayoutMetrics();
      const controlsEl = controlsWrapRef.current;

      if (selectedIdxRef.current !== null) {
        const orbitEl = orbitRefs.current[selectedIdxRef.current];
        if (orbitEl) {
          gsap.set(orbitEl, {
            x: 0,
            y: metrics.focusY,
            rotation: 0,
            scale: metrics.focusScale,
            opacity: 1,
          });
        }
      }

      if (controlsEl) {
        if (metrics.isMobile) {
          gsap.set(controlsEl, {
            y: selectedIdxRef.current !== null ? metrics.focusControlsY : metrics.deckControlsY,
            opacity: 1,
          });
        } else if (selectedIdxRef.current !== null) {
          gsap.set(controlsEl, {
            y: metrics.focusControlsY,
            opacity: 1,
          });
        } else {
          gsap.set(controlsEl, {
            y: metrics.focusControlsY + 10,
            opacity: 0,
          });
        }
      }
    };

    syncControlsOnLayout();
    let lastW = stageAreaRef.current?.offsetWidth || 0;
    let lastH = stageAreaRef.current?.offsetHeight || 0;
    const ro =
      typeof ResizeObserver !== 'undefined' && stageAreaRef.current
        ? new ResizeObserver((entries) => {
            const cr = entries[0]?.contentRect;
            if (!cr) return;
            if (Math.abs(cr.width - lastW) > 1 || Math.abs(cr.height - lastH) > 1) {
              lastW = cr.width;
              lastH = cr.height;
              syncControlsOnLayout();
            }
          })
        : null;
    if (ro && stageAreaRef.current) ro.observe(stageAreaRef.current);
    window.addEventListener('resize', syncControlsOnLayout);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncControlsOnLayout);
    };
  }, [computeLayoutMetrics]);

  // Keyboard navigation + Escape close + scroll-away auto-dismiss when dossier is open
  useEffect(() => {
    if (selectedIdx === null) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedIdx(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev === null ? 3 : (prev - 1 + SKILL_CARDS.length) % SKILL_CARDS.length));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev === null ? 3 : (prev + 1) % SKILL_CARDS.length));
      }
    };

    const onScroll = () => {
      if (performance.now() < scrollGraceUntilRef.current) return;
      if (Math.abs(window.scrollY - openScrollYRef.current) > 110) {
        setSelectedIdx(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [selectedIdx]);

  useEffect(() => {
    if (touchFocusedIdx === null) return undefined;
    const onOutsidePointerDown = (e) => {
      if (e.target instanceof Element && e.target.closest('[data-skill-nav-controls]')) return;
      const cardEl = cardWrapRefs.current[touchFocusedIdx];
      if (cardEl && !cardEl.contains(e.target)) {
        setTouchFocusedIdx(null);
      }
    };
    window.addEventListener('pointerdown', onOutsidePointerDown);
    return () => window.removeEventListener('pointerdown', onOutsidePointerDown);
  }, [touchFocusedIdx]);

  useEffect(() => {
    const clearFocus = () => {
      setHoveredIdx(null);
      setTouchFocusedIdx(null);
      SKILL_CARDS.forEach((_, idx) => {
        resetCardTilt(cardStageRefs.current[idx], cardInnerRefs.current[idx], 0.8, 0.85);
      });
    };
    const onVisibilityChange = () => {
      if (document.hidden) clearFocus();
    };
    window.addEventListener('blur', clearFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', clearFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const headEls = sectionRef.current?.querySelectorAll('[data-skill-head]');
      if (reduced) {
        if (headEls?.length) gsap.set(headEls, { y: 0, opacity: 1 });
        updateArcPositions(0.5);
        return undefined;
      }

      updateArcPositions(0);

      if (headEls?.length) {
        gsap.set(headEls, { y: 20, opacity: 0 });
        gsap.to(headEls, {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            end: 'bottom 16%',
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });
      }

      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 90%',
        end: 'bottom 18%',
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => updateArcPositions(self.progress),
        onRefresh: (self) => updateArcPositions(self.progress),
      });

      const onResize = () => {
        if (stageAreaRef.current) {
          stageWidthRef.current = stageAreaRef.current.offsetWidth || window.innerWidth;
        }
        updateArcPositions(trigger.progress);
      };
      window.addEventListener('resize', onResize);

      return () => {
        window.removeEventListener('resize', onResize);
        trigger.kill();
      };
    },
    { scope: sectionRef, dependencies: [updateArcPositions] }
  );

  const handleCardMove = (idx, e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (selectedIdx !== null && selectedIdx !== idx) return;
    if (hoveredIdx !== idx) setHoveredIdx(idx);
    applyCardTilt({
      stage: cardStageRefs.current[idx],
      inner: cardInnerRefs.current[idx],
      sheen: cardSheenRefs.current[idx],
      clientX: e.clientX,
      clientY: e.clientY,
      sheenColor: SKILL_CARDS[idx].sheenColor,
      sheenRadius: 210,
      duration: 0.72,
      innerDuration: 0.82,
    });
  };

  const resetCardTransform = (idx) => {
    resetCardTilt(cardStageRefs.current[idx], cardInnerRefs.current[idx], 0.8, 0.85);
  };

  const handleCardHoverChange = (idx, focused) => {
    if (selectedIdx !== null && selectedIdx !== idx) {
      if (!focused) resetCardTransform(idx);
      return;
    }
    setHoveredIdx((prev) => {
      if (focused) return idx;
      return prev === idx ? null : prev;
    });
    if (!focused) resetCardTransform(idx);
  };

  const alignStickyForInspection = useCallback(() => {
    const stickyEl = stickyRef.current;
    const sectionEl = sectionRef.current;
    if (!stickyEl || !sectionEl) return;

    const stickyRect = stickyEl.getBoundingClientRect();
    const sectionRect = sectionEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const sectionPageTop = window.scrollY + sectionRect.top;
    const maxStickyTravel = Math.max(0, sectionRect.height - vh);
    let targetScrollY = null;

    if (stickyRect.top > 4) {
      targetScrollY =
        sectionPageTop + Math.min(maxStickyTravel, Math.round(maxStickyTravel * 0.28) + 4);
    } else if (stickyRect.top < -4) {
      targetScrollY = sectionPageTop + Math.max(0, maxStickyTravel - 4);
    }

    if (targetScrollY !== null) {
      openScrollYRef.current = targetScrollY;
      scrollGraceUntilRef.current = performance.now() + 750;
      scrollTo(targetScrollY, { offset: 0, duration: 0.55 });
    } else {
      openScrollYRef.current = window.scrollY;
      scrollGraceUntilRef.current = performance.now() + 120;
    }
  }, [scrollTo]);

  const handleSelectCard = (idx) => {
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      resetCardTransform(idx);
      return;
    }

    alignStickyForInspection();
    setHoveredIdx((prev) => (prev === idx ? idx : null));
    setTouchFocusedIdx(null);
    resetCardTransform(idx);
    setSelectedIdx(idx);
  };

  const handleCloseSelected = useCallback(() => {
    setSelectedIdx(null);
  }, []);

  const handleArrowStep = (step) => {
    if (selectedIdx === null) {
      // Starting from resting deck: right arrow brings first card from left (0), left arrow brings card from right (last)
      const entryIdx = step > 0 ? 0 : SKILL_CARDS.length - 1;
      alignStickyForInspection();
      setHoveredIdx(null);
      setTouchFocusedIdx(null);
      resetCardTransform(entryIdx);
      setSelectedIdx(entryIdx);
      return;
    }

    setSelectedIdx((prev) => {
      const base = prev !== null ? prev : 0;
      return (base + step + SKILL_CARDS.length) % SKILL_CARDS.length;
    });
  };

  const handleDotSelect = (idx) => {
    if (selectedIdx === null) {
      alignStickyForInspection();
      setHoveredIdx(null);
      setTouchFocusedIdx(null);
      resetCardTransform(idx);
    }
    setSelectedIdx(idx);
  };

  const isInspecting = selectedIdx !== null;
  const displayDossierSkill = isInspecting ? SKILL_CARDS[selectedIdx] : lastSkillRef.current;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative h-[168vh] border-t border-[#3E3A38] bg-[#141517] md:h-[205vh]"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex h-[100dvh] min-h-[590px] w-full flex-col justify-between overflow-hidden px-5 pb-6 pt-[74px] sm:px-10 sm:pb-9 sm:pt-[86px] md:px-12 md:pb-10 md:pt-[90px]"
      >
        {/* Soft ambient radial illumination & subtle architectural hairlines behind the circular deck */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_62%,rgba(220,108,87,0.14),transparent_60%),radial-gradient(circle_at_20%_25%,rgba(242,239,233,0.045),transparent_50%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 mx-auto max-w-[1440px]"
        >
          <div className="absolute inset-y-0 left-5 w-px bg-white/[0.045] md:hidden" />
          <div className="absolute inset-y-0 right-5 w-px bg-white/[0.045] md:hidden" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/[0.04] md:hidden" />
        </div>

        {/* Header Row */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-2.5 sm:flex-row sm:items-end">
          <div>
            <p
              data-skill-head
              className="gsap-pre-hide font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase"
            >
              Skills
            </p>
            <h2
              data-skill-head
              className="gsap-pre-hide font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl"
            >
              Technologies I Build With
            </h2>
          </div>
          <ScrollRevealWords
            text="Motion-driven interfaces paired with resilient full-stack architecture."
            className="max-w-lg text-xs leading-relaxed text-[#B8B3AD] sm:text-right sm:text-[13px]"
            start="top 88%"
            end="top 58%"
          />
        </div>

        {/* Smooth dimming backdrop scrim when a card is clicked & brought to center */}
        <div
          aria-hidden="true"
          onClick={handleCloseSelected}
          className={`absolute inset-0 z-20 bg-[#0A0B0D]/80 backdrop-blur-[5px] transition-opacity duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isInspecting
              ? 'pointer-events-auto opacity-100'
              : 'pointer-events-none opacity-0'
          }`}
        />

        {/* Circular Arc Stage (intentionally no z-index so selected card zIndex:40 sits above z-20 dim backdrop) */}
        <div
          ref={stageAreaRef}
          className="relative mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center"
        >
          {SKILL_CARDS.map((card, idx) => {
            const isSelected = selectedIdx === idx;
            const isCardHovered = hoveredIdx === idx;
            const isFocused = isSelected || (!isInspecting && activeDeckIdx === idx);
            const cardName = card.title.filter(Boolean).join(' ');

            return (
              <div
                key={card.id}
                style={{ zIndex: isSelected ? 40 : 11 + idx }}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  ref={(el) => {
                    orbitRefs.current[idx] = el;
                  }}
                  className="pointer-events-auto will-change-[transform,opacity]"
                >
                  <div
                    ref={(el) => {
                      cardWrapRefs.current[idx] = el;
                    }}
                    className="will-change-transform"
                  >
                    <TechFrame
                      label={card.frameLabel}
                      color="#F0EDE8"
                      specks={16}
                      targetSelector="[data-skill-stage]"
                      onHoverChange={(focused) => handleCardHoverChange(idx, focused)}
                      className="w-[152px] sm:w-[178px] md:w-[196px] lg:w-[214px]"
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        aria-expanded={isSelected}
                        aria-label={`${cardName} — ${isSelected ? 'close dossier' : 'inspect skill dossier'}`}
                        onClick={() => handleSelectCard(idx)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectCard(idx);
                          }
                        }}
                        onPointerMove={(e) => handleCardMove(idx, e)}
                        onPointerLeave={() => resetCardTransform(idx)}
                        className="relative cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57]"
                      >
                        {/* Invisible hover cushion below lifted card so upward glide never bounces under pointer */}
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 -bottom-12 h-12 ${
                            !isInspecting && isFocused ? 'pointer-events-auto' : 'pointer-events-none'
                          }`}
                        />

                        {/* 3D parallax stage matching Hero's portrait stage */}
                        <div
                          ref={(el) => {
                            cardStageRefs.current[idx] = el;
                          }}
                          data-skill-stage="true"
                          style={{
                            background: card.gradient,
                            color: card.textColor,
                          }}
                          className={`relative aspect-[5/7] w-full overflow-hidden rounded-[14px] will-change-transform transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isSelected
                              ? 'shadow-[0_28px_72px_rgba(0,0,0,0.78)]'
                              : isFocused
                                ? 'shadow-[0_18px_40px_rgba(0,0,0,0.56)]'
                                : 'shadow-[0_10px_24px_rgba(0,0,0,0.42)]'
                          }`}
                        >
                          {/* Subtle woven card-stock texture */}
                          <div
                            aria-hidden="true"
                            className="skill-card-weave pointer-events-none absolute inset-0 opacity-50"
                          />

                          {/* Embossed inner card frame matching the reference deck */}
                          <div
                            aria-hidden="true"
                            style={{ borderColor: card.borderColor }}
                            className="pointer-events-none absolute inset-[7px] rounded-[9px] border"
                          />

                          {/* Inner parallax emblem & content layer */}
                          <div
                            ref={(el) => {
                              cardInnerRefs.current[idx] = el;
                            }}
                            className="relative flex h-full w-full flex-col justify-between p-4 will-change-transform sm:p-5"
                          >
                            {/* Top-left bold title */}
                            <h3 className="font-display relative z-10 text-[15.5px] leading-[1.08] font-bold tracking-[-0.02em] sm:text-[18px] md:text-[20px]">
                              {card.title[0]}
                              {card.title[1] ? (
                                <>
                                  <br />
                                  {card.title[1]}
                                </>
                              ) : null}
                            </h3>

                            {/* Tilted watermark official technology mark */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.22] -rotate-6 scale-110"
                            >
                              {card.icon}
                            </div>

                            {/* Bottom metadata row */}
                            <div className="relative z-10 flex items-end justify-between gap-2">
                              <p
                                style={{ color: card.subColor }}
                                className="font-mono text-[6.8px] leading-[1.35] font-bold tracking-[0.06em] uppercase sm:text-[7.5px]"
                              >
                                {card.caption[0]}
                                <br />
                                {card.caption[1]}
                              </p>
                              <span
                                style={{ color: card.subColor }}
                                className="shrink-0 font-mono text-[7px] font-bold tracking-[0.08em] uppercase sm:text-[7.5px]"
                              >
                                {card.badge}
                              </span>
                            </div>
                          </div>

                          {/* Cursor-following specular sheen active on hover */}
                          <div
                            ref={(el) => {
                              cardSheenRefs.current[idx] = el;
                            }}
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 transition-opacity duration-600 ease-out ${
                              isCardHovered ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                        </div>
                      </div>
                    </TechFrame>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Centered 1:1 HUD anchor for crisp Dossier positioning (desktop left callout / mobile top callout) */}
          <div
            style={{
              zIndex: 42,
              width: `${layoutMetrics.scaledW}px`,
              height: `${layoutMetrics.scaledH}px`,
              transform: `translate3d(-50%, calc(-50% + ${layoutMetrics.focusY}px), 0)`,
            }}
            className="pointer-events-none absolute left-1/2 top-1/2"
          >
            <SkillDossier
              skill={displayDossierSkill}
              visible={isInspecting}
              onClose={handleCloseSelected}
            />
          </div>

          {/* Smooth Awwwards-style Prev / Next arrows positioned right below the card (no index/name) */}
          <div
            data-skill-nav-controls="true"
            style={{ zIndex: isInspecting ? 42 : 19 }}
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2"
          >
            <div
              ref={controlsWrapRef}
              className={`flex items-center justify-center gap-4 opacity-0 will-change-[transform,opacity] sm:gap-5 ${
                isInspecting || layoutMetrics.isMobile
                  ? 'pointer-events-auto'
                  : 'pointer-events-none'
              }`}
            >
              <SkillArrowButton
                direction="prev"
                onClick={() => handleArrowStep(-1)}
                ariaLabel="Previous skill card"
              />

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Select skill card">
                {SKILL_CARDS.map((card, idx) => {
                  const isCurrent = indicatorIdx === idx;
                  const cardName = card.title.filter(Boolean).join(' ');
                  return (
                    <button
                      key={card.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Select ${cardName}`}
                      onClick={() => handleDotSelect(idx)}
                      className={`h-[3px] cursor-pointer rounded-full transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCurrent ? 'w-5 bg-[#DC6C57]' : 'w-1.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  );
                })}
              </div>

              <SkillArrowButton
                direction="next"
                onClick={() => handleArrowStep(1)}
                ariaLabel="Next skill card"
              />
            </div>
          </div>
        </div>

        {/* Bottom hairline summary */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[9.5px] tracking-[0.12em] text-[#A6A19B] uppercase">
            <span>Full-Stack Deck &middot; 07 Core Tools</span>
            <span className="hidden sm:inline">
              {activeDeckIdx !== null
                ? `${SKILL_CARDS[activeDeckIdx].badge} · Click to Open Dossier`
                : 'Hover or Click a Card to Inspect'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
