import { useRef, useState } from 'react';
import heroEditorialImg from '../assets/hero-editorial.jpg';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import { SOCIAL_LINKS } from './Navbar.jsx';
import TechFrame from './TechFrame.jsx';
import TechText from './TechText.jsx';

function Crosshair({ className = '' }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={`h-3 w-3 text-white/35 ${className}`}
    >
      <path d="M6 0.5V11.5M0.5 6H11.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export default function Hero() {
  const heroRef = useRef(null);
  const photoStageRef = useRef(null);
  const photoImgRef = useRef(null);
  const sheenRef = useRef(null);
  const { scrollTo } = useLenis();
  const [isImageFocused, setIsImageFocused] = useState(false);

  useGSAP(
    () => {
      gsap.from('.hero-fade', {
        y: 12,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: heroRef }
  );

  const handlePhotoMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.target instanceof Element && e.target.closest('[data-social-strip], a')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stage = photoStageRef.current;
    const img = photoImgRef.current;
    const sheen = sheenRef.current;
    if (!stage || !img) return;

    const r = stage.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;

    gsap.to(stage, {
      rotateX: -ny * 9,
      rotateY: nx * 9,
      transformPerspective: 900,
      duration: 0.55,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    gsap.to(img, {
      x: -nx * 10,
      y: -ny * 10,
      scale: 1.06,
      duration: 0.65,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    if (sheen) {
      sheen.style.background = `radial-gradient(220px circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, rgba(255,245,238,0.16), transparent 65%)`;
    }
  };

  const resetPhotoTransform = () => {
    const stage = photoStageRef.current;
    const img = photoImgRef.current;
    if (stage) {
      gsap.to(stage, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (img) {
      gsap.to(img, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.65,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const handleFrameHoverChange = (focused) => {
    setIsImageFocused(focused);
    if (!focused) resetPhotoTransform();
  };

  const focusDimClass = `transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
    isImageFocused ? 'opacity-35' : 'opacity-100'
  }`;
  const headlineDimClass = `transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
    isImageFocused ? 'opacity-25' : 'opacity-100'
  }`;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative flex min-h-[calc(100dvh-50px)] w-full flex-col justify-between overflow-x-clip bg-[#0E0F10] pb-3 pt-0 text-[#CBC7C1] sm:pb-4"
    >
      {/* Subtle atmospheric film grain & warm ambient spotlight glow behind portrait card */}
      <div
        aria-hidden="true"
        className="editorial-grain pointer-events-none absolute inset-0 z-0 opacity-[0.045]"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_73%_34%,rgba(161,70,54,0.24),transparent_40%)] transition-all duration-700 ease-out ${
          isImageFocused ? 'scale-105 opacity-100' : 'scale-100 opacity-65'
        }`}
      />

      {/* Subtle architectural hairline grid & corner crosshairs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 mx-auto w-full max-w-[1600px]"
      >
        {/* Vertical grid lines */}
        <div className="absolute inset-y-0 left-3.5 w-px bg-white/[0.05] md:left-[9.8%]" />
        <div className="absolute inset-y-0 left-1/2 hidden w-px bg-white/[0.04] md:block" />
        <div className="absolute inset-y-0 right-3.5 w-px bg-white/[0.05] md:right-[9.8%]" />

        {/* Horizontal grid lines */}
        <div className="absolute inset-x-0 top-3.5 h-px bg-white/[0.05] md:top-[14%]" />
        <div className="absolute inset-x-0 top-[53%] hidden h-px bg-white/[0.05] md:block" />
        <div className="absolute inset-x-0 bottom-[7.25rem] h-px bg-white/[0.05] sm:bottom-24 md:bottom-[12%]" />

        {/* Four corner registration crosshairs */}
        <Crosshair className="absolute left-3.5 top-3.5 -translate-x-1/2 -translate-y-1/2 md:left-[9.8%] md:top-[14%]" />
        <Crosshair className="absolute right-3.5 top-3.5 translate-x-1/2 -translate-y-1/2 md:right-[9.8%] md:top-[14%]" />
        <Crosshair className="absolute bottom-[7.25rem] left-3.5 -translate-x-1/2 translate-y-1/2 sm:bottom-24 md:bottom-[12%] md:left-[9.8%]" />
        <Crosshair className="absolute bottom-[7.25rem] right-3.5 translate-x-1/2 translate-y-1/2 sm:bottom-24 md:bottom-[12%] md:right-[9.8%]" />
      </div>

      {/* Main Hero Grid Composition */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-6 py-6 sm:px-8 md:px-[9.8%] md:py-4">
        <div className="relative flex w-full flex-col">
          {/* Top-left serif heading */}
          <div className="hero-fade pointer-events-none relative z-10 order-1 flex items-center justify-between">
            <p
              className={`pointer-events-auto mb-1 pb-2.5 font-serif text-[clamp(2.5rem,11.5vw,4.4rem)] font-normal leading-[0.86] tracking-[-0.015em] text-[#CBC7C1] italic md:pb-3.5 md:text-[clamp(2.4rem,min(5.6vw,9dvh),5.2rem)] ${headlineDimClass}`}
            >
              Exploring
            </p>
          </div>

          {/* Framed Portrait Card on upper-right (behind overlapping headlines by default, comes forward on hover) */}
          <div
            className={`hero-fade order-4 mt-4 md:order-2 md:absolute md:right-[6.5%] md:top-[-5%] md:mt-0 ${
              isImageFocused ? 'z-30' : 'z-0'
            }`}
          >
            <TechFrame
              label="PORTRAIT"
              color="#CBC7C1"
              specks={16}
              onHoverChange={handleFrameHoverChange}
              className="w-full md:w-[min(21vw,272px)]"
            >
              <div
                onPointerMove={handlePhotoMove}
                onPointerLeave={resetPhotoTransform}
                className={`border bg-[#111010]/95 p-2.5 text-left transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:p-3 ${
                  isImageFocused
                    ? 'border-[#CBC7C1]/50 shadow-[0_24px_65px_rgba(0,0,0,0.75)]'
                    : 'border-[#2E2A29]'
                }`}
              >
                <div className="mb-2 flex items-center justify-between font-mono text-[8px] tracking-[0.11em] text-[#7E7A78] uppercase">
                  <span>KATHMANDU &bull; 27&deg; 41&apos;N</span>
                  <span
                    className={`transition-colors duration-300 ${
                      isImageFocused ? 'text-[#A14636]' : 'text-[#5C5856]'
                    }`}
                  >
                    {isImageFocused ? '● FOCUS' : "85° 19'E"}
                  </span>
                </div>

                {/* Tall portrait crop on mobile (4:5), crisp square on desktop, smooth 3D parallax stage */}
                <div
                  ref={photoStageRef}
                  className="relative aspect-[4/5] w-full overflow-hidden border border-[#252221] bg-[#161515] will-change-transform md:aspect-square"
                >
                  <img
                    ref={photoImgRef}
                    src={heroEditorialImg}
                    alt="Saksham portrait preview"
                    className={`h-full w-full object-cover object-center will-change-transform transition-[filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isImageFocused
                        ? 'grayscale-0 brightness-100 contrast-[1.04]'
                        : 'grayscale-[42%] brightness-[0.88] contrast-[1.02]'
                    }`}
                  />
                  {/* Smooth cursor-following specular sheen active only on hover */}
                  <div
                    ref={sheenRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out ${
                      isImageFocused ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </div>

                {/* Social links strip replacing project archive caption */}
                <div
                  data-social-strip="true"
                  className="mt-2 flex items-center justify-between border-t border-white/[0.06] pt-2"
                >
                  <span className="font-mono text-[8px] tracking-[0.12em] text-[#7E7A78] uppercase">
                    CONNECT
                  </span>
                  <div className="flex items-center gap-3 sm:gap-2.5">
                    {SOCIAL_LINKS.map((item) => (
                      <a
                        key={item.name}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.name}
                        title={item.name}
                        className="text-[#85817F] transition-all duration-200 hover:-translate-y-0.5 hover:text-[#CBC7C1] focus-visible:text-[#CBC7C1] focus-visible:outline-none"
                      >
                        {item.icon}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </TechFrame>
          </div>

          {/* Dominant Left Headline: DIGITAL (TechText interactive canvas) */}
          <div
            className={`hero-fade pointer-events-none order-2 relative z-10 mt-2 has-[[data-tech-floating='true']]:z-40 md:mt-2 ${headlineDimClass}`}
          >
            <h1 aria-label="EXPLORING CREATIVE DIMENSIONS" className="pointer-events-none m-0 font-normal">
              <TechText
                text="CREATIVE"
                fontSize="auto"
                fontWeight={400}
                letterSpacing="0.005em"
                color="#C8C5BF"
                accentColor="#C8C5BF"
                align="left"
                reach={175}
                softness={0.7}
                dashLength={5}
                dashGap={3}
                strokeWidth={1.5}
                reveal="letter"
                specks={15}
                selection
                labels
                draggable
                bounce={0.45}
                clickKick
                intro="metrics"
                introDuration={1.0}
                guides={false}
                sweep
                speed={1}
                className="font-condensed w-fit text-[clamp(3.6rem,31vw,9rem)] leading-[0.82] uppercase md:text-[clamp(4.2rem,min(18.5vw,36dvh),18.8rem)]"
              />
            </h1>
          </div>

          {/* Bottom Split Row: Left Creative Caption + Overlapping Terracotta EXPERIENCES */}
          <div className="hero-fade pointer-events-none order-3 relative z-20 -mt-[0.95rem] flex flex-col gap-3 has-[[data-tech-floating='true']]:z-40 md:-mt-[clamp(1.8rem,5.8dvh,3.8rem)] md:flex-row md:items-start md:justify-between md:gap-4">
            <div
              className={`pointer-events-auto order-2 border-y border-white/[0.06] py-2 md:order-1 md:border-y-0 md:py-0 md:pt-[clamp(2.4rem,7.8dvh,4.8rem)] ${focusDimClass}`}
            >
              <p className="font-mono text-[9px] leading-[1.6] tracking-[0.11em] text-[#7E7A78] uppercase sm:text-[9.5px]">
                FULL-STACK CREATIVE DEVELOPMENT &bull;
                <br className="hidden md:inline" />{' '}
                INTERACTIVE CRAFT
              </p>
            </div>

            <div className={`pointer-events-none order-1 self-end md:order-2 md:self-auto ${headlineDimClass}`}>
              <TechText
                text="DIMENSIONS"
                fontSize="auto"
                fontWeight={400}
                letterSpacing="0.005em"
                color="#A14636"
                accentColor="#A14636"
                align="right"
                reach={155}
                softness={0.7}
                dashLength={5}
                dashGap={3}
                strokeWidth={1.5}
                reveal="letter"
                specks={12}
                selection
                labels
                draggable
                bounce={0.45}
                clickKick
                intro="metrics"
                introDuration={1.15}
                guides={false}
                sweep
                speed={0.95}
                className="font-condensed w-fit text-[clamp(3rem,21.5vw,6.8rem)] leading-[0.82] uppercase md:text-right md:text-[clamp(3.4rem,min(15.8vw,27.5dvh),15.5rem)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-column metadata bar */}
      <div className={`relative z-10 mx-auto w-full max-w-[1600px] px-6 sm:px-8 md:px-7 ${focusDimClass}`}>
        <div className="hero-fade grid grid-cols-2 items-end gap-x-3 gap-y-4 sm:grid-cols-[1fr_auto_1fr]">
          <div className="order-2 flex justify-start sm:order-1">
            <DirectionalFlipButton
              label="Available"
              leadingDot
              onClick={() => scrollTo('#contact')}
              ariaLabel="Available — Jump to contact"
              className="h-[28px] border-[#2B2828] px-3 sm:h-[30px] sm:px-3.5"
              textClassName="font-mono text-[9.5px] font-normal tracking-[0.1em] text-[#A4A09E] uppercase sm:text-[10px]"
            />
          </div>

          <p className="order-1 col-span-2 max-w-[360px] justify-self-center text-center text-[11px] leading-[1.45] font-normal text-[#7E7A78] sm:order-2 sm:col-span-1">
            Independent developer passionate about creating meaningful digital experiences that bring
            ideas to life.
          </p>

          <div className="order-3 justify-self-end text-right">
            <p className="whitespace-nowrap font-mono text-[8px] leading-[1.55] font-normal tracking-[0.05em] text-[#77716E] uppercase sm:text-[9.5px] sm:tracking-[0.06em]">
              Based in Nepal &middot; GMT +5:45
              <br />
              27&deg; 43&apos; N | 85&deg; 19&apos; E
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
