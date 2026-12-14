import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const DOSSIER_SPECS = [
  { label: 'AGE', value: '20' },
  { label: 'ORIGIN', value: 'Kathmandu' },
  { label: 'CRAFT', value: 'Full-Stack', accent: true },
];

function getKathmanduTime() {
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kathmandu',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());
    return `${formatted} NPT`;
  } catch {
    return 'UTC+5:45';
  }
}

function DossierCard({ visible, localTime, variant = 'desktop' }) {
  const isDesktop = variant === 'desktop';

  return (
    <div
      className={`relative overflow-hidden border border-[#F2EFE9]/30 bg-[#161719]/95 px-3.5 py-3 shadow-[0_24px_60px_rgba(0,0,0,0.7)] backdrop-blur-md transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isDesktop
          ? visible
            ? 'translate-x-0 opacity-100'
            : 'translate-x-3 opacity-0'
          : visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-2 opacity-0'
      }`}
    >
      {/* Top terracotta scan rule drawing from portrait side */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[1.5px] origin-right bg-gradient-to-l from-[#DC6C57] via-[#DC6C57]/75 to-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'scale-x-100 delay-75' : 'scale-x-0 delay-0'
        }`}
      />

      {/* Architectural corner L-ticks mirroring TechFrame */}
      <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l border-t border-[#F2EFE9]/75" />
      <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r border-t border-[#F2EFE9]/75" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b border-l border-[#F2EFE9]/75" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b border-r border-[#F2EFE9]/75" />

      {/* Top informative header: label & live Kathmandu local time */}
      <div
        className={`flex items-center justify-between gap-2 border-b border-white/[0.10] pb-2 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-75' : 'translate-y-1 opacity-0 delay-0'
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate font-mono text-[7.5px] tracking-[0.14em] text-[#F2EFE9]/95 uppercase lg:text-[8px]">
          <span className="inline-block h-1.5 w-1.5 shrink-0 bg-[#DC6C57]" />
          INFO
        </span>
        <span className="shrink-0 font-mono text-[7.5px] tabular-nums tracking-[0.1em] text-[#B8B3AD] uppercase lg:text-[8px]">
          {localTime}
        </span>
      </div>

      {/* Name & role headline */}
      <div
        className={`mt-2.5 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-125' : 'translate-y-1.5 opacity-0 delay-0'
        }`}
      >
        <p className="font-serif text-[25px] leading-[0.98] tracking-[-0.015em] text-[#F2EFE9] lg:text-[29px]">
          Saksham <span className="italic text-white">Shrestha</span>
        </p>
        <p className="mt-1 font-mono text-[8px] tracking-[0.14em] text-[#DC6C57] uppercase lg:text-[8.5px]">
          Creative Full-Stack Developer
        </p>
      </div>

      {/* Hairline spec cells */}
      <div
        className={`mt-2.5 grid grid-cols-[0.65fr_1.2fr_1.15fr] border-y border-white/[0.10] py-2 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-175' : 'translate-y-1.5 opacity-0 delay-0'
        }`}
      >
        {DOSSIER_SPECS.map((spec, idx) => (
          <div
            key={spec.label}
            className={
              idx === 0
                ? 'pr-2'
                : idx === 1
                  ? 'border-x border-white/[0.10] px-2'
                  : 'pl-2'
            }
          >
            <p className="font-mono text-[7px] tracking-[0.14em] text-[#A6A19B] uppercase">
              {spec.label}
            </p>
            <p
              className={`mt-0.5 truncate font-mono text-[10px] leading-tight ${
                spec.accent ? 'text-[#DC6C57]' : 'text-[#F2EFE9]'
              }`}
            >
              {spec.value}
            </p>
          </div>
        ))}
      </div>

      {/* Editorial description */}
      <p
        className={`mt-2.5 text-[11px] leading-[1.52] text-[#C8C3BD] transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:text-[11.5px] ${
          visible ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-1.5 opacity-0 delay-0'
        }`}
      >
        I turn ambitious ideas into expressive digital experiences, blending thoughtful design, motion,
        and engineering.
      </p>

      {/* Bottom dossier tags */}
      <div
        className={`mt-2.5 flex items-center justify-between border-t border-white/[0.08] pt-2 font-mono text-[7.5px] tracking-[0.12em] text-[#A6A19B] uppercase transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-250' : 'translate-y-1 opacity-0 delay-0'
        }`}
      >
        <span>Current Status</span>
        <span className="text-[#DC6C57]">&bull; Available</span>
      </div>
    </div>
  );
}

/**
 * Awwwards-style editorial dossier and stepped architectural leader line
 * revealed on the left side when hovering the hero portrait.
 */
export default function PortraitDossier({ visible }) {
  const mobileWrapRef = useRef(null);
  const [mobileShiftY, setMobileShiftY] = useState(0);
  const [localTime, setLocalTime] = useState(getKathmanduTime);

  useEffect(() => {
    if (!visible) return undefined;
    setLocalTime(getKathmanduTime());
    const id = setInterval(() => setLocalTime(getKathmanduTime()), 15000);
    return () => clearInterval(id);
  }, [visible]);

  useLayoutEffect(() => {
    if (!visible) return undefined;

    const updateMobileShift = () => {
      const wrap = mobileWrapRef.current;
      const anchor = wrap?.offsetParent;
      if (!wrap || !anchor || window.innerWidth >= 768) {
        setMobileShiftY(0);
        return;
      }
      const anchorTop = anchor.getBoundingClientRect().top;
      const dossierHeight = wrap.offsetHeight || 248;
      const naturalTop = anchorTop - dossierHeight - 2;
      setMobileShiftY(Math.max(0, Math.round(60 - naturalTop)));
    };

    updateMobileShift();
    window.addEventListener('resize', updateMobileShift);
    window.addEventListener('scroll', updateMobileShift, { passive: true });
    return () => {
      window.removeEventListener('resize', updateMobileShift);
      window.removeEventListener('scroll', updateMobileShift);
    };
  }, [visible]);

  const showPin = visible && mobileShiftY <= 12;

  return (
    <>
      {/* Desktop: left-side callout bridged to the portrait via an animated 45° leader line */}
      <aside
        aria-hidden={!visible}
        className="pointer-events-none absolute right-[calc(100%+6px)] top-[18%] hidden items-start md:flex"
      >
        <div className="w-[244px] shrink-0 lg:w-[278px] xl:w-[304px]">
          <DossierCard visible={visible} localTime={localTime} variant="desktop" />
        </div>

        {/* Stepped Awwwards SVG leader line (draws right-to-left from portrait frame to dossier) */}
        <div className="relative h-[56px] w-12 shrink-0 lg:w-16 xl:w-20">
          <svg
            viewBox="0 0 80 56"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-full w-full overflow-visible"
          >
            {/* Subtle track hairline */}
            <path
              d="M 80 34 L 44 34 L 22 12 L 0 12"
              stroke="rgba(242, 239, 233, 0.22)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              className={`transition-opacity duration-300 motion-reduce:transition-none ${
                visible ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Animated drawing leader line */}
            <path
              d="M 80 34 L 44 34 L 22 12 L 0 12"
              pathLength="1"
              stroke="#F2EFE9"
              strokeOpacity="0.88"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="1"
              strokeDashoffset={visible ? 0 : 1}
              className="transition-[stroke-dashoffset] duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            />
          </svg>

          {/* Micro telemetry label above horizontal segment */}
          <span
            aria-hidden="true"
            className={`absolute right-2.5 top-[18px] hidden font-mono text-[7px] tracking-[0.15em] text-[#DC6C57] uppercase transition-all duration-300 motion-reduce:transition-none lg:block ${
              visible ? 'translate-x-0 opacity-100 delay-150' : 'translate-x-1.5 opacity-0 delay-0'
            }`}
          >
            BIO
          </span>

          {/* Dossier terminal node at (0, 12) */}
          <span
            aria-hidden="true"
            className={`absolute -left-[2.5px] top-[9.5px] h-[5px] w-[5px] bg-[#F2EFE9] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              visible ? 'scale-100 delay-200' : 'scale-0 delay-0'
            }`}
          />

          {/* Portrait anchor reticle at (80, 34) */}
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

      {/* Mobile: floating overlay docked above the portrait (never pushes image down) */}
      <div
        ref={mobileWrapRef}
        aria-hidden={!visible}
        style={{
          transform: `translate3d(0, ${mobileShiftY}px, 0)`,
        }}
        className="pointer-events-none absolute inset-x-0 bottom-[calc(100%+2px)] z-40 will-change-transform md:hidden"
      >
        <DossierCard visible={visible} localTime={localTime} variant="mobile" />
        <div
          className={`flex origin-bottom flex-col items-center transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            showPin ? 'scale-y-100 opacity-100 delay-100' : 'scale-y-75 opacity-0 delay-0'
          }`}
        >
          <span className="h-3 w-px bg-[#F2EFE9]/55" />
          <span className="h-1.5 w-1.5 bg-[#DC6C57]" />
        </div>
      </div>
    </>
  );
}
