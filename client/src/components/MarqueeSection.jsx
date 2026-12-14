const MARQUEE_ITEMS = [
  { text: 'Crafting Interactive Dimensions', variant: 'serif' },
  { text: 'Full-Stack Architecture', variant: 'mono' },
  { text: 'Motion Choreography', variant: 'serif' },
  { text: 'React · GSAP · Lenis · Node', variant: 'mono' },
  { text: 'Designed & Engineered in Kathmandu', variant: 'serif' },
  { text: '60FPS Digital Craft', variant: 'mono' },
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
        <MarqueeSequence />
        <MarqueeSequence ariaHidden />
      </div>
    </section>
  );
}
