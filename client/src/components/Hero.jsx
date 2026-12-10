import { useEffect, useMemo, useRef, useState } from 'react';
import heroEditorialImg from '../assets/hero-editorial.jpg';
import { useLenis } from '../context/LenisContext.jsx';
import { api } from '../lib/api.js';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';

const MARQUEE_PHRASE = 'Creating Digital Experiences';
const REPEATS_PER_HALF = 2;

export default function Hero() {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const imageBoxRef = useRef(null);
  const xToRef = useRef(null);
  const yToRef = useRef(null);

  const { scrollTo } = useLenis();
  const [projectsWithImages, setProjectsWithImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    let active = true;
    api.projects
      .list()
      .then((data) => {
        if (!active) return;
        const withShots = (data.projects || []).filter((p) => Boolean(p.imageUrl?.trim()));
        setProjectsWithImages(withShots);
      })
      .catch(() => {
        // Fallback editorial image remains active if projects API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const activeMedia = useMemo(() => {
    if (projectsWithImages.length > 0) {
      const current = projectsWithImages[activeImageIndex % projectsWithImages.length];
      return {
        src: current.imageUrl,
        alt: `${current.title} project screenshot`,
      };
    }
    return {
      src: heroEditorialImg,
      alt: 'Minimalist studio desk in warm daylight with mechanical keyboard and ceramic cup',
    };
  }, [projectsWithImages, activeImageIndex]);

  useGSAP(
    () => {
      gsap.to(marqueeTrackRef.current, {
        xPercent: -50,
        duration: 24,
        ease: 'none',
        repeat: -1,
      });

      gsap.from('.hero-fade', {
        y: 16,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      if (imageBoxRef.current) {
        xToRef.current = gsap.quickTo(imageBoxRef.current, 'x', {
          duration: 0.5,
          ease: 'power3.out',
        });
        yToRef.current = gsap.quickTo(imageBoxRef.current, 'y', {
          duration: 0.5,
          ease: 'power3.out',
        });
      }
    },
    { scope: heroRef }
  );

  const handleStagePointerMove = (e) => {
    if (e.pointerType === 'touch' || !stageRef.current || !xToRef.current || !yToRef.current) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    xToRef.current(nx * 14);
    yToRef.current(ny * 10);
  };

  const handleStagePointerLeave = () => {
    xToRef.current?.(0);
    yToRef.current?.(0);
  };

  const handleImageAction = () => {
    if (projectsWithImages.length > 1) {
      setActiveImageIndex((prev) => (prev + 1) % projectsWithImages.length);
      return;
    }
    scrollTo('#projects');
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative flex min-h-[calc(100dvh-70px)] w-full flex-col justify-between overflow-x-clip bg-[#F2F0EB] pb-6 pt-4 text-[#202326]"
    >
      {/* Center stage: endless GSAP marquee behind centered floating image */}
      <div
        ref={stageRef}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        className="relative flex flex-1 items-center justify-center py-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 overflow-hidden py-4 select-none"
        >
          <div ref={marqueeTrackRef} className="flex w-max will-change-transform">
            {[0, 1].map((halfIndex) => (
              <div key={halfIndex} className="flex shrink-0 items-center">
                {Array.from({ length: REPEATS_PER_HALF }).map((_, idx) => (
                  <span
                    key={`${halfIndex}-${idx}`}
                    className="font-display whitespace-nowrap pr-[0.42em] text-[clamp(3.75rem,8.5vw,7.75rem)] font-medium leading-[1.18] tracking-[-0.035em] text-[#202326]"
                  >
                    {MARQUEE_PHRASE}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="hero-fade relative z-20">
          <button
            ref={imageBoxRef}
            type="button"
            onClick={handleImageAction}
            aria-label={
              projectsWithImages.length > 1
                ? 'Cycle featured project screenshot'
                : 'Explore projects'
            }
            className="group block aspect-square w-[162px] cursor-pointer overflow-hidden border border-[#DCD8D0] bg-[#E8E4DC] p-0.5 transition-colors duration-200 hover:border-[#C47A50] focus-visible:border-[#C47A50] focus-visible:outline-none sm:w-[182px] md:w-[190px] lg:w-[202px]"
          >
            <img
              src={activeMedia.src}
              alt={activeMedia.alt}
              className="h-full w-full object-cover object-center"
            />
          </button>
        </div>
      </div>

      {/* Lower introduction + bottom status bar */}
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-10 md:px-12">
        <div className="hero-fade mb-16 flex flex-col items-center px-5 text-center sm:mb-12 sm:px-0">
          <p className="max-w-sm text-[12px] leading-[1.6] font-normal text-[#696761] sm:text-[13px]">
            Independent developer passionate about creating meaningful digital experiences that bring
            ideas to life.
          </p>
        </div>

        <div className="hero-fade flex items-center justify-between gap-4">
          <DirectionalFlipButton
            label="Available"
            leadingDot
            onClick={() => scrollTo('#contact')}
            ariaLabel="Available — Jump to contact"
            className="h-[32px] border-[#DCD8D0] px-3 sm:h-[34px] sm:px-3.5"
            textClassName="font-mono text-[10.5px] font-normal tracking-[0.08em] uppercase sm:text-[11px]"
          />

          <p className="font-mono text-[10.5px] leading-none font-normal tracking-[0.06em] text-[#696761] uppercase sm:text-[11px]">
            Based in Nepal &middot; GMT +5:45
          </p>
        </div>
      </div>
    </section>
  );
}
