import { useCallback, useEffect, useRef, useState } from 'react';
import { applyCardTilt, resetCardTilt } from '../lib/cardTilt.js';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import TechFrame from './TechFrame.jsx';

const SKILL_CARDS = [
  {
    id: 'ui-systems',
    frameLabel: '01',
    title: ['Design', 'Systems'],
    caption: ['ARCHITECTURAL GRIDS &', 'VISUAL HIERARCHY'],
    badge: 'SYS // 01',
    gradient: 'linear-gradient(150deg, #166584 0%, #1F7E9F 52%, #319EC1 100%)',
    textColor: '#F3F7F9',
    subColor: 'rgba(243, 247, 249, 0.82)',
    borderColor: 'rgba(255, 255, 255, 0.34)',
    sheenColor: 'rgba(255, 255, 255, 0.24)',
    fanOffsetDesktop: -30,
    fanOffsetMobile: -18,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <rect x="18" y="20" width="84" height="80" rx="8" stroke="currentColor" strokeWidth="4.5" />
        <line x1="18" y1="44" x2="102" y2="44" stroke="currentColor" strokeWidth="4.5" />
        <line x1="52" y1="44" x2="52" y2="100" stroke="currentColor" strokeWidth="4.5" />
        <rect x="64" y="56" width="26" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
        <line x1="64" y1="84" x2="90" y2="84" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'frontend',
    frameLabel: '02',
    title: ['Frontend', 'Craft'],
    caption: ['REACT · VITE · TAILWIND', 'COMPONENT CRAFT'],
    badge: 'FE // 02',
    gradient: 'linear-gradient(155deg, #F6E2CD 0%, #D9E6D8 52%, #A4D1CE 100%)',
    textColor: '#16181A',
    subColor: 'rgba(22, 24, 26, 0.74)',
    borderColor: 'rgba(255, 255, 255, 0.65)',
    sheenColor: 'rgba(255, 255, 255, 0.42)',
    fanOffsetDesktop: -20,
    fanOffsetMobile: -12,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <path
          d="M44 38L20 60L44 82M76 38L100 60L76 82M66 28L54 92"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'motion',
    frameLabel: '03',
    title: ['Motion', 'Physics'],
    caption: ['GSAP · SCROLLTRIGGER', 'LENIS SMOOTH FLOW'],
    badge: 'ANI // 03',
    gradient: 'linear-gradient(152deg, #F5C62E 0%, #F29C1F 56%, #E66D19 100%)',
    textColor: '#181410',
    subColor: 'rgba(24, 20, 16, 0.78)',
    borderColor: 'rgba(255, 244, 214, 0.55)',
    sheenColor: 'rgba(255, 250, 232, 0.34)',
    fanOffsetDesktop: -10,
    fanOffsetMobile: -6,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <path
          d="M20 84C36 84 36 36 58 36C80 36 80 84 100 36"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="20" cy="84" r="6" stroke="currentColor" strokeWidth="4.5" />
        <circle cx="58" cy="36" r="6" stroke="currentColor" strokeWidth="4.5" />
        <circle cx="100" cy="36" r="6" stroke="currentColor" strokeWidth="4.5" />
      </svg>
    ),
  },
  {
    id: 'canvas',
    frameLabel: '04',
    title: ['Canvas', '& 2D'],
    caption: ['VECTOR CONTOURS', 'HIT-TESTING & FX'],
    badge: '2D // 04',
    gradient: 'linear-gradient(155deg, #EFF0FF 0%, #DFECF6 55%, #C5E4E8 100%)',
    textColor: '#16181B',
    subColor: 'rgba(22, 24, 27, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.78)',
    sheenColor: 'rgba(255, 255, 255, 0.52)',
    fanOffsetDesktop: 0,
    fanOffsetMobile: 0,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <rect x="26" y="26" width="68" height="68" stroke="currentColor" strokeWidth="4" strokeDasharray="8 6" />
        <circle cx="60" cy="60" r="20" stroke="currentColor" strokeWidth="4.5" />
        <path d="M60 16V34M60 86V104M16 60H34M86 60H104" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'backend',
    frameLabel: '05',
    title: ['Backend', 'APIs'],
    caption: ['NODE.JS · EXPRESS', 'JWT & BCRYPT AUTH'],
    badge: 'API // 05',
    gradient: 'linear-gradient(154deg, #F0F5BA 0%, #EBE57C 56%, #E2C747 100%)',
    textColor: '#181812',
    subColor: 'rgba(24, 24, 18, 0.76)',
    borderColor: 'rgba(255, 254, 232, 0.72)',
    sheenColor: 'rgba(255, 255, 240, 0.44)',
    fanOffsetDesktop: 10,
    fanOffsetMobile: 6,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <rect x="22" y="24" width="76" height="22" rx="5" stroke="currentColor" strokeWidth="4.5" />
        <rect x="22" y="54" width="76" height="22" rx="5" stroke="currentColor" strokeWidth="4.5" />
        <path d="M36 35H38M36 65H38M60 76V96M42 96H78" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'database',
    frameLabel: '06',
    title: ['Database', 'Schemas'],
    caption: ['MONGODB · MONGOOSE', 'DATA MODELING'],
    badge: 'DB // 06',
    gradient: 'linear-gradient(152deg, #FF656C 0%, #FC958A 54%, #F4D2B7 100%)',
    textColor: '#1B1314',
    subColor: 'rgba(27, 19, 20, 0.76)',
    borderColor: 'rgba(255, 236, 234, 0.56)',
    sheenColor: 'rgba(255, 246, 242, 0.36)',
    fanOffsetDesktop: 20,
    fanOffsetMobile: 12,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <ellipse cx="60" cy="34" rx="34" ry="12" stroke="currentColor" strokeWidth="4.5" />
        <path
          d="M26 34V60C26 66.6 41.2 72 60 72C78.8 72 94 66.6 94 60V34"
          stroke="currentColor"
          strokeWidth="4.5"
        />
        <path
          d="M26 60V86C26 92.6 41.2 98 60 98C78.8 98 94 92.6 94 86V60"
          stroke="currentColor"
          strokeWidth="4.5"
        />
      </svg>
    ),
  },
  {
    id: 'performance',
    frameLabel: '07',
    title: ['Speed &', 'Polish'],
    caption: ['60FPS INTERACTION', 'ACCESSIBLE CRAFT'],
    badge: 'PRF // 07',
    gradient: 'linear-gradient(154deg, #C3C9F8 0%, #DCDFF5 54%, #F2E3C2 100%)',
    textColor: '#16171C',
    subColor: 'rgba(22, 23, 28, 0.74)',
    borderColor: 'rgba(255, 255, 255, 0.7)',
    sheenColor: 'rgba(255, 255, 255, 0.45)',
    fanOffsetDesktop: 30,
    fanOffsetMobile: 18,
    icon: (
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="h-28 w-28 sm:h-32 sm:w-32">
        <circle cx="60" cy="60" r="36" stroke="currentColor" strokeWidth="4.5" />
        <path d="M60 60L79 41M60 32V24M88 60H96M24 60H32" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="60" cy="60" r="5" fill="currentColor" />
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
  const orbitRefs = useRef([]);
  const cardStageRefs = useRef([]);
  const cardInnerRefs = useRef([]);
  const cardSheenRefs = useRef([]);
  const cardWrapRefs = useRef([]);
  const centeredRef = useRef(false);

  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [touchFocusedIdx, setTouchFocusedIdx] = useState(null);
  const [isDeckCentered, setIsDeckCentered] = useState(false);
  const activeIdx = hoveredIdx !== null ? hoveredIdx : touchFocusedIdx;
  const displayIdx = activeIdx !== null ? activeIdx : isDeckCentered ? 3 : null;

  const updateArcPositions = useCallback((progress) => {
    const stageArea = stageAreaRef.current;
    if (!stageArea) return;

    const nextCentered = progress >= 0.34 && progress <= 0.72;
    if (centeredRef.current !== nextCentered) {
      centeredRef.current = nextCentered;
      setIsDeckCentered(nextCentered);
    }

    const w = stageArea.offsetWidth || window.innerWidth;
    const isMobile = w < 768;
    const radius = isMobile
      ? Math.max(240, Math.min(320, w * 0.64))
      : Math.min(820, Math.max(520, w * 0.58));
    const baseY = isMobile ? -6 : -28;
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

      gsap.set(orbitEl, {
        xPercent: -50,
        yPercent: -50,
        x,
        y,
        rotation: thetaDeg,
        opacity,
      });
    }
  }, []);

  // Ultra-smooth upward card glide on hover/focus (and subtle center-card focus when idle) while preserving deck z-order
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = (stageAreaRef.current?.offsetWidth || window.innerWidth) < 768;
    const hoverLiftY = isMobile ? -32 : -48;
    const centerLiftY = isMobile ? -12 : -18;

    SKILL_CARDS.forEach((_, idx) => {
      const wrapEl = cardWrapRefs.current[idx];
      if (!wrapEl) return;
      const isHoverFocused = activeIdx === idx;
      const isIdleCenter = activeIdx === null && isDeckCentered && idx === 3;
      const targetY = isHoverFocused ? hoverLiftY : isIdleCenter ? centerLiftY : 0;
      gsap.to(wrapEl, {
        y: targetY,
        duration: reduced ? 0.01 : isHoverFocused || isIdleCenter ? 0.72 : 0.82,
        ease: isHoverFocused || isIdleCenter ? 'expo.out' : 'power3.out',
        overwrite: 'auto',
      });
    });
  }, [activeIdx, isDeckCentered]);

  useEffect(() => {
    if (touchFocusedIdx === null) return undefined;
    const onOutsidePointerDown = (e) => {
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
      if (reduced) {
        updateArcPositions(0.5);
        return undefined;
      }

      updateArcPositions(0);

      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 90%',
        end: 'bottom 18%',
        scrub: 1.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => updateArcPositions(self.progress),
        onRefresh: (self) => updateArcPositions(self.progress),
      });

      const onResize = () => updateArcPositions(trigger.progress);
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

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative h-[168vh] border-t border-[#3E3A38] bg-[#141517] md:h-[205vh]"
    >
      <div className="sticky top-[50px] flex h-[calc(100dvh-50px)] min-h-[540px] w-full flex-col justify-between overflow-hidden px-5 py-6 sm:px-10 sm:py-9 md:px-12 md:py-10">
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
            <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase">
              Skills &amp; Craft
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl">
              Engineering Capabilities
            </h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#B8B3AD] sm:hidden">
              Core full-stack disciplines spanning interface architecture, smooth motion physics,
              and resilient backend systems.
            </p>
          </div>
          <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#A6A19B] uppercase sm:text-[10px]">
            Scroll to glide &bull; <span className="md:hidden">Tap</span>
            <span className="hidden md:inline">Hover</span> to inspect
          </p>
        </div>

        {/* Circular Arc Stage */}
        <div
          ref={stageAreaRef}
          className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center"
        >
          {SKILL_CARDS.map((card, idx) => {
            const isFocused = activeIdx === idx;
            const isIdleCenter = activeIdx === null && isDeckCentered && idx === 3;
            const isElevated = isFocused || isIdleCenter;
            const isDimmed = activeIdx !== null && activeIdx !== idx;

            return (
              <div
                key={card.id}
                ref={(el) => {
                  orbitRefs.current[idx] = el;
                }}
                style={{ zIndex: idx + 1 }}
                className="absolute left-1/2 top-1/2 will-change-transform"
              >
                <div
                  ref={(el) => {
                    cardWrapRefs.current[idx] = el;
                  }}
                  className={`will-change-transform transition-[filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isElevated
                      ? 'brightness-105'
                      : isDimmed
                        ? 'brightness-[0.82]'
                        : 'brightness-100'
                  }`}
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
                        className={`relative aspect-[5/7] w-full overflow-hidden rounded-[14px] will-change-transform transition-shadow duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isFocused
                            ? 'shadow-[0_28px_70px_rgba(0,0,0,0.62)]'
                            : isIdleCenter
                              ? 'shadow-[0_24px_54px_rgba(0,0,0,0.56)]'
                              : 'shadow-[0_18px_42px_rgba(0,0,0,0.48)]'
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
                            <br />
                            {card.title[1]}
                          </h3>

                          {/* Tilted watermark line-art icon */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.17] -rotate-12 scale-110"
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

        {/* Bottom hairline, active discipline readout on mobile & stack summary */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] space-y-2.5">
          {displayIdx !== null && (
            <div className="flex items-center justify-between border border-[#3E3A38] bg-[#18191B]/90 px-3.5 py-2 md:hidden">
              <span className="font-mono text-[9.5px] tracking-[0.12em] text-[#F2EFE9] uppercase">
                <span className="text-[#DC6C57]">{SKILL_CARDS[displayIdx].frameLabel}</span>
                {' · '}
                {SKILL_CARDS[displayIdx].title.join(' ')}
              </span>
              <span className="font-mono text-[8.5px] tracking-[0.1em] text-[#A6A19B] uppercase">
                {SKILL_CARDS[displayIdx].caption[0]}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[9.5px] tracking-[0.12em] text-[#A6A19B] uppercase">
            <span>Full-Stack Deck &middot; 07 Core Disciplines</span>
            <span className="hidden sm:inline">
              {displayIdx !== null
                ? `${SKILL_CARDS[displayIdx].badge} · ${SKILL_CARDS[displayIdx].title.join(' ')}`
                : 'Interactive Blueprint Frame'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
