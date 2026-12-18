import { useCallback, useEffect, useRef, useState } from 'react';
import { applyCardTilt, resetCardTilt } from '../lib/cardTilt.js';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import ScrollRevealWords from './ScrollRevealWords.jsx';
import TechFrame from './TechFrame.jsx';

const SKILL_CARDS = [
  {
    id: 'git',
    frameLabel: 'GIT',
    title: ['Git', ''],
    caption: ['BRANCHING WORKFLOW &', 'VERSION CONTROL'],
    badge: 'VCS // BRANCH',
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

export default function SkillsSection() {
  const sectionRef = useRef(null);
  const stageAreaRef = useRef(null);
  const stageWidthRef = useRef(0);
  const orbitRefs = useRef([]);
  const cardStageRefs = useRef([]);
  const cardInnerRefs = useRef([]);
  const cardSheenRefs = useRef([]);
  const cardWrapRefs = useRef([]);

  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [touchFocusedIdx, setTouchFocusedIdx] = useState(null);
  const activeIdx = hoveredIdx !== null ? hoveredIdx : touchFocusedIdx;
  const displayIdx = activeIdx !== null ? activeIdx : 3;

  const updateArcPositions = useCallback((progress) => {
    const stageArea = stageAreaRef.current;
    if (!stageArea) return;

    const w = stageWidthRef.current || stageArea.offsetWidth || window.innerWidth;
    stageWidthRef.current = w;
    const isMobile = w < 768;
    const radius = isMobile
      ? Math.max(240, Math.min(320, w * 0.64))
      : Math.min(820, Math.max(520, w * 0.58));
    const baseY = isMobile ? -4 : -26;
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

      const nextTransform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${thetaDeg.toFixed(2)}deg)`;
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

  // Ultra-smooth upward card glide on hover/tap while preserving deck z-order
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = (stageAreaRef.current?.offsetWidth || window.innerWidth) < 768;
    const hoverLiftY = isMobile ? -34 : -48;

    SKILL_CARDS.forEach((_, idx) => {
      const wrapEl = cardWrapRefs.current[idx];
      if (!wrapEl) return;
      const isHoverFocused = activeIdx === idx;
      gsap.to(wrapEl, {
        y: isHoverFocused ? hoverLiftY : 0,
        duration: reduced ? 0.01 : isHoverFocused ? 0.72 : 0.82,
        ease: isHoverFocused ? 'expo.out' : 'power3.out',
        overwrite: 'auto',
      });
    });
  }, [activeIdx]);

  useEffect(() => {
    if (touchFocusedIdx === null) return undefined;
    const onOutsidePointerDown = (e) => {
      if (e.target instanceof Element && e.target.closest('[data-mobile-switcher]')) return;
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
    setHoveredIdx((prev) => {
      if (focused) return idx;
      return prev === idx ? null : prev;
    });
    if (!focused) resetCardTransform(idx);
  };

  const handleCardPointerUp = (idx, e) => {
    if (!e.pointerType || e.pointerType === 'mouse') return;
    setTouchFocusedIdx((prev) => (prev === idx ? null : idx));
  };

  const handleMobileSwitch = (step) => {
    setTouchFocusedIdx((prev) => {
      const current = prev !== null ? prev : 3;
      return (current + step + SKILL_CARDS.length) % SKILL_CARDS.length;
    });
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative h-[168vh] border-t border-[#3E3A38] bg-[#141517] md:h-[205vh]"
    >
      <div className="sticky top-0 flex h-[100dvh] min-h-[590px] w-full flex-col justify-between overflow-hidden px-5 pb-6 pt-[74px] sm:px-10 sm:pb-9 sm:pt-[86px] md:px-12 md:pb-10 md:pt-[90px]">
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

        {/* Circular Arc Stage */}
        <div
          ref={stageAreaRef}
          className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center"
        >
          {SKILL_CARDS.map((card, idx) => {
            const isFocused = activeIdx === idx;

            return (
              <div
                key={card.id}
                ref={(el) => {
                  orbitRefs.current[idx] = el;
                }}
                style={{ zIndex: idx + 1 }}
                className="absolute left-1/2 top-1/2 will-change-[transform,opacity]"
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
                      onPointerMove={(e) => handleCardMove(idx, e)}
                      onPointerLeave={() => resetCardTransform(idx)}
                      onPointerUp={(e) => handleCardPointerUp(idx, e)}
                      className="relative select-none"
                    >
                      {/* Invisible hover cushion below lifted card so upward glide never bounces under pointer */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 -bottom-12 h-12 ${
                          isFocused ? 'pointer-events-auto' : 'pointer-events-none'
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
                          isFocused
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

                        {/* Inner parallax emblem & content layer (moves opposite pointer like Hero photoImgRef) */}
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

                        {/* Cursor-following specular sheen active only on focus */}
                        <div
                          ref={(el) => {
                            cardSheenRefs.current[idx] = el;
                          }}
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 transition-opacity duration-600 ease-out ${
                            isFocused ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </div>
                    </div>
                  </TechFrame>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom mobile card switcher + hairline summary */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] space-y-2.5">
          <div
            data-mobile-switcher="true"
            className="flex items-center justify-between gap-2 border border-[#3E3A38] bg-[#18191B]/95 p-1.5 md:hidden"
          >
            <button
              type="button"
              onClick={() => handleMobileSwitch(-1)}
              aria-label="Previous skill card"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#3E3A38] bg-[#141517] text-[#F2EFE9] transition-colors duration-200 active:border-[#DC6C57] active:text-[#DC6C57]"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
                <path
                  d="M10 3.5L5.5 8L10 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </button>

            <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 px-1">
              <p className="truncate font-mono text-[9.5px] tracking-[0.12em] text-[#F2EFE9] uppercase">
                <span className="text-[#DC6C57]">{String(displayIdx + 1).padStart(2, '0')}</span>
                {' / 07 · '}
                {SKILL_CARDS[displayIdx].title.filter(Boolean).join(' ')}
              </p>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Select skill card">
                {SKILL_CARDS.map((card, idx) => {
                  const isCurrent = displayIdx === idx;
                  const cardName = card.title.filter(Boolean).join(' ');
                  return (
                    <button
                      key={card.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Select ${cardName}`}
                      onClick={() => setTouchFocusedIdx(idx)}
                      className={`h-1 cursor-pointer transition-all duration-300 ${
                        isCurrent ? 'w-4 bg-[#DC6C57]' : 'w-1.5 bg-[#4E4A47]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleMobileSwitch(1)}
              aria-label="Next skill card"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#3E3A38] bg-[#141517] text-[#F2EFE9] transition-colors duration-200 active:border-[#DC6C57] active:text-[#DC6C57]"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
                <path
                  d="M6 3.5L10.5 8L6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[9.5px] tracking-[0.12em] text-[#A6A19B] uppercase">
            <span>Full-Stack Deck &middot; 07 Core Tools</span>
            <span className="hidden sm:inline">
              {activeIdx !== null
                ? `${SKILL_CARDS[activeIdx].badge} · ${SKILL_CARDS[activeIdx].title.filter(Boolean).join(' ')}`
                : 'Hover a Card to Explore'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
