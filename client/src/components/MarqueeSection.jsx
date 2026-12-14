const MARQUEE_ITEMS = [
  { text: 'PROMPT ENGINEERING IS ENGINEERING.', variant: 'serif' },
  { text: 'It worked on localhost', variant: 'mono' },
  { text: 'VIBE CODING IS STILL CODING.', variant: 'serif' },
  { text: "IF IT WORKS, IT'S ARCHITECTURE", variant: 'mono' },
];

function MarqueeSequence({ ariaHidden = false }) {
  return (
    <div aria-hidden={ariaHidden} className="flex shrink-0 items-center">
      {MARQUEE_ITEMS.map((item, idx) => (
        <div key={idx} className="flex shrink-0 items-center">
          <span
            className={
              item.variant === 'serif'
                ? 'px-6 font-serif text-[20px] tracking-[-0.01em] text-[#F2EFE9] italic sm:px-8 sm:text-[24px]'
                : 'px-6 font-mono text-[10.5px] tracking-[0.2em] text-[#B8B3AD] uppercase sm:px-8 sm:text-[11px]'
            }
          >
            {item.text}
          </span>
          <span
            aria-hidden="true"
            className="inline-block h-[6px] w-[6px] shrink-0 rotate-45 bg-[#DC6C57]"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Editorial statement marquee positioned immediately below the hero fold.
 */
export default function MarqueeSection() {
  return (
    <section
      aria-label="Creative capabilities ticker"
      className="marquee-band relative w-full overflow-hidden border-y border-[#3E3A38] bg-[#18191B] py-4 sm:py-5"
    >
      <div className="marquee-track flex w-max items-center will-change-transform">
        <div className="flex shrink-0 items-center">
          <MarqueeSequence />
          <MarqueeSequence ariaHidden />
        </div>
        <div aria-hidden="true" className="flex shrink-0 items-center">
          <MarqueeSequence ariaHidden />
          <MarqueeSequence ariaHidden />
        </div>
      </div>
    </section>
  );
}
