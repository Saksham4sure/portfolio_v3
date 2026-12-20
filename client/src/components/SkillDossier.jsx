import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

function CloseIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3 3L11 11M11 3L3 11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

function SkillDossierCard({ skill, visible, onClose, variant = 'desktop' }) {
  const isDesktop = variant === 'desktop';
  const contentRef = useRef(null);
  const scanRuleRef = useRef(null);
  const prevSkillIdRef = useRef(skill?.id ?? null);

  useEffect(() => {
    if (!visible || !skill?.id) {
      prevSkillIdRef.current = skill?.id ?? null;
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const switched = prevSkillIdRef.current !== null && prevSkillIdRef.current !== skill.id;
    prevSkillIdRef.current = skill.id;

    if (reduced || !switched) return;

    if (contentRef.current) {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 7 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out', overwrite: 'auto' }
      );
    }
    if (scanRuleRef.current) {
      gsap.fromTo(
        scanRuleRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.44, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }, [skill?.id, visible]);

  const titleText = skill ? skill.title.filter(Boolean).join(' ') : '';

  return (
    <div
      className={`relative overflow-hidden border border-[#F2EFE9]/30 bg-[#161719]/95 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-md transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isDesktop ? 'px-4 py-3.5' : 'px-3.5 py-2.5'
      } ${
        visible ? 'pointer-events-auto' : 'pointer-events-none'
      } ${
        isDesktop
          ? visible
            ? 'translate-x-0 opacity-100'
            : 'translate-x-3 opacity-0'
          : visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-2.5 opacity-0'
      }`}
    >
      {/* Top terracotta scan rule */}
      <span
        ref={scanRuleRef}
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[1.5px] ${
          isDesktop
            ? 'origin-right bg-gradient-to-l from-[#DC6C57] via-[#DC6C57]/75 to-transparent'
            : 'origin-left bg-gradient-to-r from-[#DC6C57] via-[#DC6C57]/75 to-transparent'
        } transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'scale-x-100 delay-75' : 'scale-x-0 delay-0'
        }`}
      />

      {/* Architectural corner L-ticks mirroring TechFrame */}
      <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l border-t border-[#F2EFE9]/75" />
      <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r border-t border-[#F2EFE9]/75" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b border-l border-[#F2EFE9]/75" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b border-r border-[#F2EFE9]/75" />

      {/* Top minimal dossier header */}
      <div
        className={`flex items-center justify-between gap-2 border-b border-white/[0.10] ${
          isDesktop ? 'pb-2' : 'pb-1.5'
        } transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-75' : 'translate-y-1 opacity-0 delay-0'
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate font-mono text-[7.5px] tracking-[0.14em] text-[#F2EFE9]/95 uppercase lg:text-[8px]">
          <span className="inline-block h-1.5 w-1.5 shrink-0 bg-[#DC6C57]" />
          {skill?.badge || 'SKILL'}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close skill dossier"
          className="group inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-white/[0.12] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[7.5px] tracking-[0.12em] text-[#B8B3AD] uppercase transition-colors duration-200 hover:border-[#DC6C57]/80 hover:text-[#F2EFE9] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DC6C57]"
        >
          <span className="hidden sm:inline">ESC</span>
          <CloseIcon className="h-2.5 w-2.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90" />
        </button>
      </div>

      {/* Swappable minimal skill payload */}
      <div ref={contentRef} className="will-change-[transform,opacity]">
        {/* Name & minimal role */}
        <div
          className={`${isDesktop ? 'mt-2.5' : 'mt-2'} transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            visible ? 'translate-y-0 opacity-100 delay-100' : 'translate-y-1.5 opacity-0 delay-0'
          }`}
        >
          <p
            className={`font-serif leading-[0.98] tracking-[-0.015em] text-[#F2EFE9] ${
              isDesktop ? 'text-[26px] lg:text-[29px]' : 'text-[22px]'
            }`}
          >
            {titleText}
          </p>
          <p className="mt-1 font-mono text-[7.5px] tracking-[0.14em] text-[#DC6C57] uppercase lg:text-[8px]">
            {skill?.role}
          </p>
        </div>

        {/* Minimal description of what it does */}
        <p
          className={`${isDesktop ? 'mt-2.5 text-[11.5px] leading-[1.52] lg:text-[12px]' : 'mt-1.5 text-[11px] leading-[1.46]'} text-[#C8C3BD] transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            visible ? 'translate-y-0 opacity-100 delay-150' : 'translate-y-1.5 opacity-0 delay-0'
          }`}
        >
          {skill?.summary}
        </p>

        {/* Minimal hairline spec footer */}
        <div
          className={`${isDesktop ? 'mt-2.5 pt-2' : 'mt-2 pt-1.5'} grid grid-cols-[0.85fr_1.15fr] border-t border-white/[0.10] transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            visible ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-1 opacity-0 delay-0'
          }`}
        >
          <div className="pr-2">
            <p className="font-mono text-[6.5px] tracking-[0.14em] text-[#9E9993] uppercase">
              LAYER
            </p>
            <p className="mt-0.5 truncate font-mono text-[9.5px] text-[#F2EFE9]">
              {skill?.layer}
            </p>
          </div>
          <div className="border-l border-white/[0.10] pl-2.5">
            <p className="font-mono text-[6.5px] tracking-[0.14em] text-[#9E9993] uppercase">
              FOCUS
            </p>
            <p className="mt-0.5 truncate font-mono text-[9.5px] text-[#DC6C57]">
              {skill?.focus}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Minimal editorial dossier revealed when a skill card is clicked and centered.
 * Desktop: side callout bridged by an animated 45° stepped SVG leader line.
 * Mobile: compact dossier docked above the centered-lowered card with a vertical stem pin.
 */
export default function SkillDossier({ skill, visible, onClose }) {
  return (
    <>
      {/* Desktop: left-side minimal dossier bridged to the centered card via animated SVG leader line */}
      <aside
        aria-hidden={!visible}
        className="pointer-events-none absolute right-[calc(100%+8px)] top-[14%] hidden items-start md:flex"
      >
        <div className="w-[228px] shrink-0 lg:w-[272px] xl:w-[294px]">
          <SkillDossierCard skill={skill} visible={visible} onClose={onClose} variant="desktop" />
        </div>

        {/* Stepped Awwwards SVG leader line (draws right-to-left from centered card to dossier) */}
        <div className="relative h-[56px] w-10 shrink-0 lg:w-14 xl:w-16">
          <svg
            viewBox="0 0 80 56"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-full w-full overflow-visible"
          >
            <path
              d="M 80 34 L 44 34 L 22 12 L 0 12"
              stroke="rgba(242, 239, 233, 0.22)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              className={`transition-opacity duration-300 motion-reduce:transition-none ${
                visible ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <path
              d="M 80 34 L 44 34 L 22 12 L 0 12"
              pathLength="1"
              stroke="#F2EFE9"
              strokeOpacity="0.88"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="1"
              strokeDashoffset={visible ? 0 : 1}
              className="transition-[stroke-dashoffset] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            />
          </svg>

          <span
            aria-hidden="true"
            className={`absolute right-2.5 top-[18px] hidden font-mono text-[7px] tracking-[0.15em] text-[#DC6C57] uppercase transition-all duration-300 motion-reduce:transition-none lg:block ${
              visible ? 'translate-x-0 opacity-100 delay-150' : 'translate-x-1.5 opacity-0 delay-0'
            }`}
          >
            SPEC
          </span>

          {/* Dossier terminal square */}
          <span
            aria-hidden="true"
            className={`absolute -left-[2.5px] top-[9.5px] h-[5px] w-[5px] bg-[#F2EFE9] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              visible ? 'scale-100 delay-200' : 'scale-0 delay-0'
            }`}
          />

          {/* Card anchor reticle */}
          <span
            aria-hidden="true"
            className={`absolute -right-[5.5px] top-[28.5px] flex h-[11px] w-[11px] items-center justify-center border border-[#DC6C57]/80 bg-[#141517] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              visible ? 'scale-100' : 'scale-0'
            }`}
          >
            <span className="h-[4px] w-[4px] bg-[#DC6C57]" />
          </span>
        </div>
      </aside>

      {/* Mobile: compact minimal dossier positioned UP above the lowered center card */}
      <div
        aria-hidden={!visible}
        className="pointer-events-none absolute bottom-[calc(100%-4.5px)] left-1/2 z-40 w-[min(324px,calc(100vw-36px))] -translate-x-1/2 md:hidden"
      >
        <SkillDossierCard skill={skill} visible={visible} onClose={onClose} variant="mobile" />
        <div
          className={`flex origin-bottom flex-col items-center transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            visible ? 'scale-y-100 opacity-100 delay-100' : 'scale-y-50 opacity-0 delay-0'
          }`}
        >
          <span className="h-[18px] w-px bg-gradient-to-b from-[#F2EFE9]/65 to-[#DC6C57]" />
          <span className="flex h-[9px] w-[9px] items-center justify-center border border-[#DC6C57]/80 bg-[#141517]">
            <span className="h-[3px] w-[3px] bg-[#DC6C57]" />
          </span>
        </div>
      </div>
    </>
  );
}
