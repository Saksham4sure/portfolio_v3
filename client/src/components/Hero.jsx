import { useEffect, useRef, useState } from 'react';
import sakshamJpg from '../assets/saksham.jpg';
import sakshamWebp from '../assets/saksham.webp';
import { useLenis } from '../context/LenisContext.jsx';
import { applyCardTilt, resetCardTilt } from '../lib/cardTilt.js';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import PortraitDossier from './PortraitDossier.jsx';
import TechFrame from './TechFrame.jsx';
import TechText from './TechText.jsx';
import WaveFlipText from './WaveFlipText.jsx';

const EMAIL_ADDRESS = 'sakshamorig123@gmail.com';

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for restricted clipboard contexts
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function MailIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1" stroke="currentColor" strokeWidth="1.25" />
      <path d="M2.25 4.25L8 8.75L13.75 4.25" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
    </svg>
  );
}

function CopyIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <rect x="5.25" y="5.25" width="8.5" height="8.5" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M3.25 10.75H2.75a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3 8.5L6.5 12L13 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export default function Hero({ ready = true, bgReady = true }) {
  const heroRef = useRef(null);
  const bgLayerRef = useRef(null);
  const portraitCardRef = useRef(null);
  const photoStageRef = useRef(null);
  const photoImgRef = useRef(null);
  const sheenRef = useRef(null);
  const copyTimerRef = useRef(null);
  const { scrollTo } = useLenis();
  const [isFrameHovered, setIsFrameHovered] = useState(false);
  const [isTouchFocused, setIsTouchFocused] = useState(false);
  const [isEmailHovered, setIsEmailHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const [techEntered, setTechEntered] = useState(true);

  const headlineReady = ready && techEntered;

  const isImageFocused = isFrameHovered || isTouchFocused;
  const isCardElevated = isImageFocused || isEmailHovered;

  useEffect(() => {
    const clearHover = () => setIsEmailHovered(false);
    const onVisibilityChange = () => {
      if (document.hidden) clearHover();
    };
    window.addEventListener('blur', clearHover);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      window.removeEventListener('blur', clearHover);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!isTouchFocused) return undefined;
    const onOutsidePointerDown = (e) => {
      if (portraitCardRef.current && !portraitCardRef.current.contains(e.target)) {
        setIsTouchFocused(false);
      }
    };
    window.addEventListener('pointerdown', onOutsidePointerDown);
    return () => window.removeEventListener('pointerdown', onOutsidePointerDown);
  }, [isTouchFocused]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTechEntered(true);
      return undefined;
    }

    const trigger = ScrollTrigger.create({
      trigger: heroEl,
      start: 'top bottom',
      end: 'bottom -20px',
      invalidateOnRefresh: true,
      onLeave: () => setTechEntered(false),
      onEnterBack: () => setTechEntered(true),
    });

    return () => trigger.kill();
  }, []);

  useGSAP(
    () => {
      const bgLayer = bgLayerRef.current;
      if (!bgLayer) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set(bgLayer, { opacity: 1, scaleX: 1, scaleY: 1 });
        return;
      }
      if (!bgReady) {
        gsap.set(bgLayer, { scaleY: 0.16, scaleX: 0.86, opacity: 0, transformOrigin: '50% 50%' });
        return;
      }
      gsap.to(bgLayer, {
        scaleY: 1,
        scaleX: 1,
        opacity: 1,
        duration: 0.62,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    },
    { scope: heroRef, dependencies: [bgReady] }
  );

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTechEntered(true);
      return undefined;
    }

    const trigger = ScrollTrigger.create({
      trigger: heroEl,
      start: 'top bottom',
      end: 'bottom -20px',
      invalidateOnRefresh: true,
      onLeave: () => setTechEntered(false),
      onEnterBack: () => setTechEntered(true),
    });

    return () => trigger.kill();
  }, []);

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set('.hero-char', { yPercent: 0, rotate: 0, opacity: 1 });
        gsap.set('.hero-fade', { y: 0, opacity: 1 });
        if (portraitCardRef.current) gsap.set(portraitCardRef.current, { y: 0, opacity: 1 });
        if (photoImgRef.current) gsap.set(photoImgRef.current, { scale: 1 });
        return;
      }
      if (!ready) {
        gsap.set('.hero-char', { yPercent: 115, rotate: 6, opacity: 0 });
        gsap.set('.hero-fade', { y: 16, opacity: 0 });
        if (portraitCardRef.current) {
          gsap.set(portraitCardRef.current, { y: 26, opacity: 0 });
        }
        if (photoImgRef.current) {
          gsap.set(photoImgRef.current, { scale: 1.05 });
        }
        return;
      }

      // 1. Tilted mask character-by-character text reveal for "Exploring"
      gsap.to('.hero-char', {
        yPercent: 0,
        rotate: 0,
        opacity: 1,
        duration: 0.48,
        stagger: 0.012,
        ease: 'power4.out',
        clearProps: 'transform',
      });

      // 2. Portrait image rises gently from the bottom
      if (portraitCardRef.current) {
        gsap.to(portraitCardRef.current, {
          y: 0,
          opacity: 1,
          duration: 0.54,
          delay: 0,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      }

      // 3. Remaining hero metadata reveals briskly right alongside headlines
      gsap.to('.hero-fade', {
        y: 0,
        opacity: 1,
        duration: 0.5,
        delay: 0,
        stagger: 0.03,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      if (photoImgRef.current) {
        gsap.to(photoImgRef.current, {
          scale: 1,
          duration: 0.58,
          delay: 0,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      }
    },
    { scope: heroRef, dependencies: [ready] }
  );

  const handlePhotoMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.target instanceof Element && e.target.closest('[data-email-strip], a, button')) return;
    applyCardTilt({
      stage: photoStageRef.current,
      inner: photoImgRef.current,
      sheen: sheenRef.current,
      clientX: e.clientX,
      clientY: e.clientY,
    });
  };

  const resetPhotoTransform = () => {
    resetCardTilt(photoStageRef.current, photoImgRef.current);
  };

  const handleFrameHoverChange = (focused) => {
    setIsFrameHovered(focused);
    if (!focused) resetPhotoTransform();
  };

  const handleCardPointerUp = (e) => {
    if (!e.pointerType || e.pointerType === 'mouse') return;
    if (e.target instanceof Element && e.target.closest('[data-email-strip], a, button')) return;
    setIsTouchFocused((prev) => !prev);
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(EMAIL_ADDRESS);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const focusDimClass = `transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
    isImageFocused ? 'opacity-50' : 'opacity-100'
  }`;
  const headlineDimClass = `transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
    isImageFocused ? 'opacity-35' : 'opacity-100'
  }`;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip bg-[#141517] pb-3 pt-[50px] text-[#F2EFE9] sm:pb-4"
    >
      {/* Subtle atmospheric film grain & warm ambient spotlight glow expanding from center */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="gsap-pre-hide pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <div className="editorial-grain pointer-events-none absolute inset-0 opacity-[0.035]" />
        <div
          className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_73%_34%,rgba(220,108,87,0.32),transparent_48%),radial-gradient(circle_at_24%_42%,rgba(242,239,233,0.065),transparent_52%)] transition-[transform,opacity] duration-700 ease-out ${
            isImageFocused ? 'scale-105 opacity-100' : 'scale-100 opacity-85'
          }`}
        />
      </div>

      {/* Main Hero Grid Composition */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-6 py-6 sm:px-8 md:px-[9.8%] md:py-4">
        <div className="relative flex w-full flex-col">
          {/* Top-left serif heading */}
          <div className="pointer-events-none relative z-10 order-1 flex items-center justify-between">
            <p
              className={`pointer-events-auto mb-1 pb-2.5 font-serif text-[clamp(2.5rem,11.5vw,4.4rem)] font-normal leading-[0.86] tracking-[-0.015em] text-[#F2EFE9] italic md:pb-3.5 md:text-[clamp(2.4rem,min(5.6vw,9dvh),5.2rem)] ${headlineDimClass}`}
            >
              {'Exploring'.split('').map((char, idx) => (
                <span
                  key={idx}
                  className="-mx-[0.12em] -my-[0.22em] inline-block overflow-hidden px-[0.12em] py-[0.22em] align-bottom"
                >
                  <span className="hero-char gsap-pre-hide inline-block origin-bottom-left leading-[1.05] will-change-transform">
                    {char}
                  </span>
                </span>
              ))}
            </p>
          </div>

          {/* Framed Portrait Card on upper-right (behind overlapping headlines by default, comes forward on hover) */}
          <div
            ref={portraitCardRef}
            className={`gsap-pre-hide relative order-4 mt-4 md:order-2 md:absolute md:right-[6.5%] md:top-[-5%] md:mt-0 ${
              isCardElevated ? 'z-30 [transform:translateZ(0)]' : 'z-30 md:z-0'
            }`}
          >
            <PortraitDossier visible={isImageFocused} />

            <TechFrame
              label="PORTRAIT"
              color="#F0EDE8"
              specks={16}
              ignoreSelector="[data-email-strip], a, button"
              onHoverChange={handleFrameHoverChange}
              className="w-full md:w-[clamp(218px,21vw,272px)]"
            >
              <div
                onPointerMove={handlePhotoMove}
                onPointerLeave={resetPhotoTransform}
                onPointerUp={handleCardPointerUp}
                className={`border bg-[#1B1C1F]/95 p-2.5 text-left transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:p-3 ${
                  isImageFocused
                    ? 'border-[#F2EFE9]/65 shadow-[0_24px_65px_rgba(0,0,0,0.7)]'
                    : 'border-[#45413F]'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[7.5px] tracking-[0.09em] text-[#B8B3AD] uppercase sm:text-[8px]">
                  <span>KATHMANDU</span>
                  <span
                    className={`truncate transition-colors duration-300 ${
                      isImageFocused ? 'text-[#E0745F]' : 'text-[#9E9993]'
                    }`}
                  >
                    {isImageFocused ? '● FOCUS' : 'AVAILABLE FOR PROJECTS'}
                  </span>
                </div>

                {/* Tall portrait crop on mobile (4:5), crisp square on desktop, smooth 3D parallax stage */}
                <div
                  ref={photoStageRef}
                  className="relative aspect-[4/5] w-full overflow-hidden border border-[#383432] bg-[#1E1F22] will-change-transform md:aspect-square"
                >
                  <picture className="block h-full w-full">
                    <source srcSet={sakshamWebp} type="image/webp" />
                    <img
                      ref={photoImgRef}
                      src={sakshamJpg}
                      width={720}
                      height={960}
                      decoding="async"
                      fetchPriority="high"
                      alt="Saksham Shrestha — Independent Creative Full-Stack Developer in Kathmandu, Nepal"
                      className={`h-full w-full object-cover object-center will-change-transform transition-[filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isImageFocused
                          ? 'grayscale-0 brightness-[1.08] contrast-[1.05]'
                          : 'grayscale-[8%] brightness-[1.04] contrast-[1.03]'
                      }`}
                    />
                  </picture>
                  {/* Smooth cursor-following specular sheen active only on hover */}
                  <div
                    ref={sheenRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out ${
                      isImageFocused ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </div>

                {/* Click-to-copy Gmail strip */}
                <div
                  data-email-strip="true"
                  onMouseEnter={() => setIsEmailHovered(true)}
                  onMouseLeave={() => setIsEmailHovered(false)}
                  className="mt-2 border-t border-white/[0.10] pt-2"
                >
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    onFocus={() => setIsEmailHovered(true)}
                    onBlur={() => setIsEmailHovered(false)}
                    aria-label={
                      copied ? `${EMAIL_ADDRESS} copied to clipboard` : `Copy email ${EMAIL_ADDRESS}`
                    }
                    title={copied ? 'Copied!' : `Click to copy ${EMAIL_ADDRESS}`}
                    className={`group flex w-full cursor-pointer items-center justify-between gap-2 px-1 py-0.5 text-left transition-colors duration-200 focus-visible:outline-none ${
                      copied
                        ? 'bg-[#DC6C57]/15 text-[#F2EFE9]'
                        : 'text-[#C4BFBA] hover:bg-white/[0.04] hover:text-[#F2EFE9] focus-visible:bg-white/[0.05] focus-visible:text-[#F2EFE9]'
                    }`}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-1.5">
                      <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
                        <MailIcon
                          className={`h-3 w-3 transition-all duration-250 ${
                            copied
                              ? 'scale-75 opacity-0'
                              : 'scale-100 text-[#DC6C57] opacity-100 group-hover:text-[#E68875]'
                          }`}
                        />
                        <CheckIcon
                          className={`absolute h-3 w-3 text-[#DC6C57] transition-all duration-250 ${
                            copied ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                          }`}
                        />
                      </span>

                      <span className="relative block h-3.5 min-w-0 flex-1 overflow-hidden">
                        <span
                          className={`block truncate font-mono text-[8.5px] leading-3.5 tracking-[0.015em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[9px] ${
                            copied ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                          }`}
                        >
                          {EMAIL_ADDRESS}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`absolute inset-0 flex items-center font-mono text-[8.5px] leading-3.5 tracking-[0.11em] text-[#F2EFE9] uppercase transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            copied ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                          }`}
                        >
                          COPIED TO CLIPBOARD
                        </span>
                      </span>
                    </span>

                    <span className="flex shrink-0 items-center font-mono text-[7.5px] tracking-[0.1em] uppercase">
                      {copied ? (
                        <span className="text-[#DC6C57]">OK</span>
                      ) : (
                        <CopyIcon className="h-3 w-3 text-[#ABA6A0] transition-colors duration-200 group-hover:text-[#F2EFE9]" />
                      )}
                    </span>
                  </button>
                  <span className="sr-only" aria-live="polite">
                    {copied ? `${EMAIL_ADDRESS} copied to clipboard` : ''}
                  </span>
                </div>
              </div>
            </TechFrame>
          </div>

          {/* Dominant Left Headline: CREATIVE (TechText interactive canvas) */}
          <div
            className={`pointer-events-none order-2 relative z-10 mt-2 has-[[data-tech-floating='true']]:z-40 md:mt-2 ${headlineDimClass}`}
          >
            <h1 aria-label="Saksham Shrestha — Creative Full-Stack Developer: Exploring Creative Dimensions" className="pointer-events-none m-0 font-normal">
              <span className="sr-only">
                Saksham Shrestha — Independent Creative Full-Stack Developer: Exploring{' '}
              </span>
              <TechText
                text="CREATIVE"
                fontSize="auto"
                fontWeight={400}
                letterSpacing="0.005em"
                color="#F0EDE8"
                accentColor="#F0EDE8"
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
                introDuration={0.52}
                ready={headlineReady}
                guides={false}
                sweep
                sweepGroup="hero-headline"
                speed={1}
                className="font-condensed w-fit text-[clamp(3.6rem,31vw,9rem)] leading-[0.82] uppercase md:text-[clamp(4.2rem,min(18.5vw,36dvh),18.8rem)]"
              />
              <span className="sr-only"> Dimensions</span>
            </h1>
          </div>

          {/* Bottom Split Row: Left Creative Caption + Overlapping Terracotta DIMENSIONS */}
          <div className="pointer-events-none order-3 relative z-20 -mt-[0.95rem] flex flex-col gap-3 has-[[data-tech-floating='true']]:z-40 md:-mt-[clamp(1.8rem,5.8dvh,3.8rem)] md:flex-row md:items-start md:justify-between md:gap-4">
            <div
              className={`hero-fade gsap-pre-hide pointer-events-auto order-2 border-b border-white/[0.10] pb-2 md:order-1 md:pt-[clamp(2.4rem,7.8dvh,4.8rem)] ${focusDimClass}`}
            >
              <p className="font-mono text-[9px] leading-[1.6] tracking-[0.11em] text-[#B8B3AD] uppercase sm:text-[9.5px]">
                -DIGITAL CRAFT &amp; EXPERIMENTATION
              </p>
            </div>

            <div className={`pointer-events-none order-1 self-end md:order-2 md:self-auto ${headlineDimClass}`}>
              <TechText
                text="DIMENSIONS"
                fontSize="auto"
                fontWeight={400}
                letterSpacing="0.005em"
                color="#DC6C57"
                accentColor="#DC6C57"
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
                introDuration={0.56}
                ready={headlineReady}
                guides={false}
                sweep
                sweepGroup="hero-headline"
                speed={0.95}
                className="font-condensed w-fit text-[clamp(3rem,21.5vw,6.8rem)] leading-[0.82] uppercase md:text-right md:text-[clamp(3.4rem,min(15.8vw,27.5dvh),15.5rem)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-column metadata bar */}
      <div className={`relative z-10 mx-auto w-full max-w-[1600px] px-6 sm:px-8 md:px-7 ${focusDimClass}`}>
        <div className="hero-fade gsap-pre-hide grid grid-cols-2 items-end gap-x-3 gap-y-4 sm:grid-cols-[1fr_auto_1fr]">
          <div className="order-2 flex justify-start sm:order-1">
            <DirectionalFlipButton
              label="Available"
              leadingDot
              onClick={() => scrollTo('#contact')}
              ariaLabel="Available — Jump to contact"
              className="h-[28px] px-3 sm:h-[30px] sm:px-3.5"
              textClassName="font-mono text-[9.5px] font-normal tracking-[0.1em] text-[#E5E1DC] uppercase sm:text-[10px]"
            />
          </div>

          <p className="order-1 col-span-2 max-w-[360px] justify-self-center text-center text-[11px] leading-[1.45] font-normal text-[#B8B3AD] sm:order-2 sm:col-span-1">
            Independent developer passionate about creating meaningful digital experiences that bring
            ideas to life.
          </p>

          <div className="order-3 justify-self-end text-right">
            <p className="whitespace-nowrap font-mono text-[8px] leading-[1.55] font-normal tracking-[0.05em] text-[#ACA7A1] uppercase sm:text-[9.5px] sm:tracking-[0.06em]">
              Based in Nepal &middot; GMT +5:45
              <br />
              <span className="inline-flex items-center justify-end gap-1.5">
                <a
                  href="https://github.com/Saksham4sure"
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Saksham Shrestha on GitHub"
                >
                  <WaveFlipText text="GitHub" flipClassName="text-[#DC6C57]" />
                </a>
                <span aria-hidden="true" className="text-[#ACA7A1]/50">
                  |
                </span>
                <a
                  href="https://www.instagram.com/aintwiz/"
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Saksham Shrestha on Instagram"
                >
                  <WaveFlipText text="Instagram" flipClassName="text-[#DC6C57]" />
                </a>
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
