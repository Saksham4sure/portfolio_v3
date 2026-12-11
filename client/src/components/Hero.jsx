import { useEffect, useMemo, useRef, useState } from 'react';
import heroEditorialImg from '../assets/hero-editorial.jpg';
import { useLenis } from '../context/LenisContext.jsx';
import { api } from '../lib/api.js';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';

const DIGITAL_LETTERS = Array.from('DIGITAL');
const EXPERIENCES_LETTERS = Array.from('EXPERIENCES');

const BASE_SX = 0.82;
const BASE_SY = 1.48;
const PULL_RADIUS_X = 280;
const MAX_STRETCH_Y = 0.28;
const MAX_SQUEEZE_X = 0.035;
const MAX_PULL_Y = 8;
const MAX_PULL_X = 4;
const SPRING_STIFFNESS = 120;
const SPRING_DAMPING = 15;

const REST_TRANSFORM = `scale(${BASE_SX}, ${BASE_SY})`;

function gaussianWindow(normDist) {
  if (normDist >= 1) return 0;
  const edge = 1 - normDist * normDist;
  return Math.exp(-2.6 * normDist * normDist) * edge * edge;
}

export default function Hero() {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const digitalWrapRef = useRef(null);
  const imageBoxRef = useRef(null);
  const xToRef = useRef(null);
  const yToRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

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
      gsap.from('.hero-fade', {
        y: 14,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      if (imageBoxRef.current) {
        xToRef.current = gsap.quickTo(imageBoxRef.current, 'x', {
          duration: 0.55,
          ease: 'power3.out',
        });
        yToRef.current = gsap.quickTo(imageBoxRef.current, 'y', {
          duration: 0.55,
          ease: 'power3.out',
        });
      }

      const charNodes = Array.from(
        digitalWrapRef.current?.querySelectorAll('[data-digital-char]') || []
      );
      const count = charNodes.length;
      const curSy = new Float64Array(count).fill(BASE_SY);
      const curSx = new Float64Array(count).fill(BASE_SX);
      const curTy = new Float64Array(count).fill(0);
      const curTx = new Float64Array(count).fill(0);
      const velSy = new Float64Array(count);
      const velSx = new Float64Array(count);
      const velTy = new Float64Array(count);
      const velTx = new Float64Array(count);
      const tgtSy = new Float64Array(count).fill(BASE_SY);
      const tgtSx = new Float64Array(count).fill(BASE_SX);
      const tgtTy = new Float64Array(count).fill(0);
      const tgtTx = new Float64Array(count).fill(0);

      const tickPull = (_time, deltaTime) => {
        const dt = Math.min((deltaTime || 16.67) / 1000, 0.04);
        const dampFactor = Math.exp(-SPRING_DAMPING * dt);
        const pointer = pointerRef.current;

        if (pointer.active && digitalWrapRef.current) {
          const rects = charNodes.map((el) => el.getBoundingClientRect());
          for (let i = 0; i < count; i += 1) {
            const rect = rects[i];
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const rawDx = pointer.x - cx;
            const rawDy = pointer.y - cy;
            const horizDist = Math.abs(rawDx) / PULL_RADIUS_X;
            const influence = gaussianWindow(horizDist);

            tgtSy[i] = BASE_SY + influence * MAX_STRETCH_Y;
            tgtSx[i] = BASE_SX - influence * MAX_SQUEEZE_X;
            const clampedDy = Math.max(-1, Math.min(1, rawDy / 180));
            tgtTy[i] = clampedDy * influence * MAX_PULL_Y;
            tgtTx[i] = (rawDx / PULL_RADIUS_X) * influence * MAX_PULL_X;
          }
        } else {
          tgtSy.fill(BASE_SY);
          tgtSx.fill(BASE_SX);
          tgtTy.fill(0);
          tgtTx.fill(0);
        }

        for (let i = 0; i < count; i += 1) {
          const dSy = tgtSy[i] - curSy[i];
          const dSx = tgtSx[i] - curSx[i];
          const dTy = tgtTy[i] - curTy[i];
          const dTx = tgtTx[i] - curTx[i];

          const isSettled =
            Math.abs(dSy) < 0.0005 &&
            Math.abs(dSx) < 0.0005 &&
            Math.abs(dTy) < 0.02 &&
            Math.abs(dTx) < 0.02 &&
            Math.abs(velSy[i]) < 0.002 &&
            Math.abs(velTy[i]) < 0.1;

          if (isSettled) {
            if (
              curSy[i] !== tgtSy[i] ||
              curSx[i] !== tgtSx[i] ||
              curTy[i] !== tgtTy[i] ||
              curTx[i] !== tgtTx[i]
            ) {
              curSy[i] = tgtSy[i];
              curSx[i] = tgtSx[i];
              curTy[i] = tgtTy[i];
              curTx[i] = tgtTx[i];
              velSy[i] = 0;
              velSx[i] = 0;
              velTy[i] = 0;
              velTx[i] = 0;
              if (
                curSy[i] === BASE_SY &&
                curSx[i] === BASE_SX &&
                curTy[i] === 0 &&
                curTx[i] === 0
              ) {
                charNodes[i].style.transform = REST_TRANSFORM;
              }
            }
            continue;
          }

          velSy[i] = (velSy[i] + dSy * SPRING_STIFFNESS * dt) * dampFactor;
          velSx[i] = (velSx[i] + dSx * SPRING_STIFFNESS * dt) * dampFactor;
          velTy[i] = (velTy[i] + dTy * SPRING_STIFFNESS * dt) * dampFactor;
          velTx[i] = (velTx[i] + dTx * SPRING_STIFFNESS * dt) * dampFactor;

          curSy[i] += velSy[i] * dt;
          curSx[i] += velSx[i] * dt;
          curTy[i] += velTy[i] * dt;
          curTx[i] += velTx[i] * dt;

          charNodes[i].style.transform = `translate3d(${curTx[i].toFixed(2)}px, ${curTy[i].toFixed(
            2
          )}px, 0) scale(${curSx[i].toFixed(4)}, ${curSy[i].toFixed(4)})`;
        }
      };

      gsap.ticker.add(tickPull);
      return () => {
        gsap.ticker.remove(tickPull);
      };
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

    pointerRef.current.x = e.clientX;
    pointerRef.current.y = e.clientY;
    pointerRef.current.active = true;
  };

  const handleStagePointerLeave = () => {
    xToRef.current?.(0);
    yToRef.current?.(0);
    pointerRef.current.active = false;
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
      className="relative flex min-h-[calc(100dvh-50px)] w-full flex-col justify-between overflow-x-clip bg-[#101010] pb-2 pt-0 text-[#D0CDCC] sm:pb-2.5"
    >
      {/* Subtle atmospheric film grain */}
      <div aria-hidden="true" className="editorial-grain pointer-events-none absolute inset-0 z-0 opacity-[0.045]" />

      {/* Center stage: CREATING / DIGITAL (stretch) / EXPERIENCES / centered floating image */}
      <div
        ref={stageRef}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-0 pt-3 sm:pt-5"
      >
        <div className="hero-fade relative flex w-full max-w-[1440px] flex-col items-center select-none">
          {/* Top eyebrow title */}
          <p className="font-condensed relative z-10 mb-0.5 inline-block origin-bottom scale-x-[0.76] scale-y-[1.24] text-center text-[clamp(2.1rem,min(6.2vw,10dvh),5.4rem)] font-normal leading-[0.78] tracking-[0.01em] text-[#D0CDCC] uppercase sm:mb-1">
            CREATING
          </p>

          {/* Giant interactive DIGITAL layer + EXPERIENCES horizontal overlay + center image */}
          <div className="relative flex w-full items-center justify-center py-0">
            {/* Layer 1: Towering bold DIGITAL with Awwwards pulled stretch per character */}
            <h1
              ref={digitalWrapRef}
              aria-label="Creating Digital Experiences"
              className="font-condensed relative z-10 my-[0.17em] flex items-center justify-center text-[clamp(6.8rem,min(31vw,50dvh),28rem)] font-normal leading-[0.74] tracking-[0.005em] text-[#D0CDCC] uppercase"
              style={{ WebkitTextStroke: '0.006em #D0CDCC', paintOrder: 'stroke fill' }}
            >
              {DIGITAL_LETTERS.map((char, idx) => (
                <span
                  key={idx}
                  data-digital-char
                  className="inline-block origin-center will-change-transform"
                  style={{ transform: REST_TRANSFORM }}
                >
                  {char}
                </span>
              ))}
            </h1>

            {/* Layer 2: Tighter wide-tracked EXPERIENCES across DIGITAL, behind center image */}
            <div
              aria-hidden="true"
              className="font-condensed pointer-events-none absolute inset-x-0 top-1/2 z-20 mx-auto flex w-[90vw] max-w-[min(81.5vw,70rem)] -translate-y-1/2 items-center justify-between text-[clamp(1.6rem,min(7.1vw,11.8dvh),6.3rem)] font-normal leading-none text-[#A96354] uppercase sm:w-[82vw]"
              style={{ WebkitTextStroke: '0.01em #A96354', paintOrder: 'stroke fill' }}
            >
              {EXPERIENCES_LETTERS.map((char, idx) => (
                <span key={idx} className="inline-block scale-x-[0.88] scale-y-[1.64]">
                  {char}
                </span>
              ))}
            </div>

            {/* Layer 3: Centered floating image */}
            <div className="absolute left-1/2 top-[43%] z-30 -translate-x-1/2 -translate-y-1/2">
              <button
                ref={imageBoxRef}
                type="button"
                onClick={handleImageAction}
                aria-label={
                  projectsWithImages.length > 1
                    ? 'Cycle featured project screenshot'
                    : 'Explore projects'
                }
                className="group block aspect-[1.03/1] w-[86px] cursor-pointer overflow-hidden border border-[#C9C5C2]/85 bg-[#101010] p-0 transition-colors duration-200 hover:border-[#A96354] focus-visible:border-[#A96354] focus-visible:outline-none sm:w-[156px] md:w-[184px] lg:w-[208px]"
              >
                <img
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  className="h-full w-full object-cover object-center"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lower introduction + bottom status bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-7">
        <div className="hero-fade mb-3 mt-3 flex flex-col items-center px-4 text-center sm:mb-4 sm:mt-4 sm:px-0">
          <p className="max-w-[350px] text-[11px] leading-[1.5] font-normal text-[#85817F] sm:text-[12px]">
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
            className="h-[28px] border-[#33302F] px-2.5 sm:h-[30px] sm:px-3"
            textClassName="font-mono text-[9.5px] font-normal tracking-[0.1em] text-[#A4A09E] uppercase sm:text-[10px]"
          />

          <p className="font-mono text-[9.5px] leading-none font-normal tracking-[0.06em] text-[#77716E] uppercase sm:text-[10px]">
            Based in Nepal &middot; GMT +5:45
          </p>
        </div>
      </div>
    </section>
  );
}
