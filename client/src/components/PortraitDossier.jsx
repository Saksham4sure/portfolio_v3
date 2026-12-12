const DOSSIER_SPECS = [
  { label: 'AGE', value: '20' },
  { label: 'ORIGIN', value: 'Kathmandu' },
  { label: 'CRAFT', value: 'Full-Stack', accent: true },
];

function DossierCard({ visible, variant = 'desktop' }) {
  const isDesktop = variant === 'desktop';

  return (
    <div
      className={`relative overflow-hidden border border-[#CBC7C1]/25 bg-[#0E0F10]/94 px-3.5 py-3 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-md transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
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
        className={`absolute inset-x-0 top-0 h-[1.5px] origin-right bg-gradient-to-l from-[#A14636] via-[#A14636]/75 to-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'scale-x-100 delay-75' : 'scale-x-0 delay-0'
        }`}
      />

      {/* Architectural corner L-ticks mirroring TechFrame */}
      <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l border-t border-[#CBC7C1]/70" />
      <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r border-t border-[#CBC7C1]/70" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b border-l border-[#CBC7C1]/70" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b border-r border-[#CBC7C1]/70" />

      {/* Top telemetry bar */}
      <div
        className={`flex items-center justify-between border-b border-white/[0.08] pb-2 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-75' : 'translate-y-1 opacity-0 delay-0'
        }`}
      >
        <span className="flex items-center gap-1.5 font-mono text-[8px] tracking-[0.16em] text-[#CBC7C1]/90 uppercase">
          <span className="inline-block h-1.5 w-1.5 bg-[#A14636]" />
          SUBJECT // 01
        </span>
        <span className="font-mono text-[8px] tracking-[0.12em] text-[#7E7A78] uppercase">
          27&deg;41&apos;N &middot; NP
        </span>
      </div>

      {/* Name & role headline */}
      <div
        className={`mt-2.5 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-125' : 'translate-y-1.5 opacity-0 delay-0'
        }`}
      >
        <p className="font-serif text-[25px] leading-[0.98] tracking-[-0.015em] text-[#CBC7C1] lg:text-[29px]">
          Saksham <span className="italic text-[#E4DFD8]">Shrestha</span>
        </p>
        <p className="mt-1 font-mono text-[8px] tracking-[0.14em] text-[#A14636] uppercase lg:text-[8.5px]">
          Creative Full-Stack Developer
        </p>
      </div>

      {/* Hairline spec cells */}
      <div
        className={`mt-2.5 grid grid-cols-[0.65fr_1.2fr_1.15fr] border-y border-white/[0.08] py-2 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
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
                  ? 'border-x border-white/[0.08] px-2'
                  : 'pl-2'
            }
          >
            <p className="font-mono text-[7px] tracking-[0.14em] text-[#77716E] uppercase">
              {spec.label}
            </p>
            <p
              className={`mt-0.5 truncate font-mono text-[10px] leading-tight ${
                spec.accent ? 'text-[#A14636]' : 'text-[#CBC7C1]'
              }`}
            >
              {spec.value}
            </p>
          </div>
        ))}
      </div>

      {/* Editorial description */}
      <p
        className={`mt-2.5 text-[11px] leading-[1.52] text-[#9A9592] transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:text-[11.5px] ${
          visible ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-1.5 opacity-0 delay-0'
        }`}
      >
        Independent engineer crafting motion-driven interfaces, sharp visual systems, and scalable
        full-stack web experiences.
      </p>

      {/* Bottom dossier tags */}
      <div
        className={`mt-2.5 flex items-center justify-between border-t border-white/[0.06] pt-2 font-mono text-[7.5px] tracking-[0.12em] text-[#77716E] uppercase transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100 delay-250' : 'translate-y-1 opacity-0 delay-0'
        }`}
      >
        <span>Design &middot; Motion &middot; Code</span>
        <span className="text-[#A14636]">&bull; Available</span>
      </div>
    </div>
  );
}

/**
 * Awwwards-style editorial dossier and stepped architectural leader line
 * revealed on the left side when hovering the hero portrait.
 */
export default function PortraitDossier({ visible }) {
  return (
    <>
      {/* Desktop: left-side callout bridged to the portrait via an animated 45° leader line */}
      <aside
        aria-hidden={!visible}
        className="pointer-events-none absolute right-[calc(100%+6px)] top-[18%] hidden items-start md:flex"
      >
        <div className="w-[244px] shrink-0 lg:w-[278px] xl:w-[304px]">
          <DossierCard visible={visible} variant="desktop" />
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
              stroke="rgba(203, 199, 193, 0.16)"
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
              stroke="#CBC7C1"
              strokeOpacity="0.82"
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
            className={`absolute right-2.5 top-[18px] hidden font-mono text-[7px] tracking-[0.15em] text-[#A14636] uppercase transition-all duration-300 motion-reduce:transition-none lg:block ${
              visible ? 'translate-x-0 opacity-100 delay-150' : 'translate-x-1.5 opacity-0 delay-0'
            }`}
          >
            BIO
          </span>

          {/* Dossier terminal node at (0, 12) */}
          <span
            aria-hidden="true"
            className={`absolute -left-[2.5px] top-[9.5px] h-[5px] w-[5px] bg-[#CBC7C1] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              visible ? 'scale-100 delay-200' : 'scale-0 delay-0'
            }`}
          />

          {/* Portrait anchor reticle at (80, 34) */}
          <span
            aria-hidden="true"
            className={`absolute -right-[5.5px] top-[28.5px] flex h-[11px] w-[11px] items-center justify-center border border-[#A14636]/70 bg-[#0E0F10] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              visible ? 'scale-100' : 'scale-0'
            }`}
          >
            <span className="h-[4px] w-[4px] bg-[#A14636]" />
          </span>
        </div>
      </aside>

      {/* Mobile: stacked collapsible dossier connected via vertical architectural hairline */}
      <div
        aria-hidden={!visible}
        className={`pointer-events-none grid transition-[grid-template-rows,margin] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          visible ? 'mb-3 grid-rows-[1fr]' : 'mb-0 grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <DossierCard visible={visible} variant="mobile" />
          <div className="flex flex-col items-center">
            <span className="h-3 w-px bg-[#CBC7C1]/50" />
            <span className="h-1.5 w-1.5 bg-[#A14636]" />
          </div>
        </div>
      </div>
    </>
  );
}
