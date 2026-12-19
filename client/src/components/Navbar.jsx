import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import WaveFlipText from './WaveFlipText.jsx';

export const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/aintwiz/',
    icon: (
      <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
        <rect x="2.25" y="2.25" width="13.5" height="13.5" rx="3.5" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="9" cy="9" r="3.1" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="12.9" cy="5.1" r="0.85" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/sakshamizhero',
    icon: (
      <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
        <path
          d="M10.4 15.75V9.6h2.05l.31-2.4H10.4V5.68c0-.7.2-1.18 1.2-1.18h1.27V2.35c-.22-.03-.98-.1-1.86-.1-1.84 0-3.11 1.12-3.11 3.19V7.2H5.85v2.4H7.9v6.15h2.5Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/sakshamjsdev/',
    icon: (
      <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
        <rect x="2.25" y="2.25" width="13.5" height="13.5" rx="2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M5.6 7.8v5.1" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
        <circle cx="5.6" cy="5.4" r="0.85" fill="currentColor" />
        <path
          d="M8.5 12.9V7.8m0 1.9c0-1.1.82-1.9 1.92-1.9 1.15 0 1.98.78 1.98 2.1v3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'GitHub',
    href: 'https://github.com/Saksham4sure',
    icon: (
      <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
        <path
          d="M9 2.25a6.75 6.75 0 0 0-2.13 13.15c.34.06.46-.14.46-.32v-1.24c-1.88.4-2.28-.8-2.28-.8-.31-.78-.75-.99-.75-.99-.62-.42.04-.41.04-.41.68.05 1.04.7 1.04.7.6 1.04 1.59.74 1.98.56.06-.44.24-.74.43-.91-1.5-.17-3.08-.75-3.08-3.34 0-.74.26-1.34.7-1.82-.07-.17-.3-.86.07-1.79 0 0 .57-.18 1.86.7a6.4 6.4 0 0 1 3.38 0c1.29-.88 1.86-.7 1.86-.7.37.93.14 1.62.07 1.79.44.48.7 1.08.7 1.82 0 2.6-1.58 3.17-3.09 3.34.24.21.46.62.46 1.25v1.86c0 .18.12.39.46.32A6.75 6.75 0 0 0 9 2.25Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export function SakshamLogo({ className = '', interactive = false, active }) {
  const hasInteractive = interactive || typeof active === 'boolean';
  return (
    <span
      className={`font-display inline-flex items-baseline text-[11px] font-bold tracking-[0.18em] text-[#F2EFE9] uppercase leading-none sm:text-[12px] sm:tracking-[0.22em] ${className}`}
    >
      {hasInteractive ? (
        <WaveFlipText text="SAKSHAM" active={active} flipClassName="text-[#DC6C57]" />
      ) : (
        <span>SAKSHAM</span>
      )}
      <span className="ml-[2px] font-mono text-[8px] font-bold tracking-normal text-[#DC6C57] align-super sm:text-[8.5px]">
        &reg;
      </span>
    </span>
  );
}

/**
 * Architectural cross-matrix icon with staggered GSAP segment swap on hover
 * and stroke-drawn morph into a kinetic close reticle when open.
 */
function AwwwardsMenuGlyph({ isOpen, isHovered }) {
  const tlBarRef = useRef(null);
  const trSqRef = useRef(null);
  const mlDashRef = useRef(null);
  const mrDashRef = useRef(null);
  const blSqRef = useRef(null);
  const brBarRef = useRef(null);
  const diamondRef = useRef(null);
  const closeGroupRef = useRef(null);
  const closeLine1Ref = useRef(null);
  const closeLine2Ref = useRef(null);
  const tlRef = useRef(null);
  const prevOpenRef = useRef(isOpen);

  useEffect(() => {
    const lines = [closeLine1Ref.current, closeLine2Ref.current];
    gsap.set(lines, {
      strokeDasharray: 1,
      strokeDashoffset: isOpen ? 0 : 1,
      opacity: isOpen ? 1 : 0,
    });
    if (diamondRef.current) {
      gsap.set(diamondRef.current, { svgOrigin: '8 8', scale: isOpen ? 0.72 : 1, rotation: 0 });
    }
    if (closeGroupRef.current) {
      gsap.set(closeGroupRef.current, { svgOrigin: '8 8', rotation: 0 });
    }
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    const tlBar = tlBarRef.current;
    const trSq = trSqRef.current;
    const mlDash = mlDashRef.current;
    const mrDash = mrDashRef.current;
    const blSq = blSqRef.current;
    const brBar = brBarRef.current;
    const diamond = diamondRef.current;
    const closeGroup = closeGroupRef.current;
    const closeLine1 = closeLine1Ref.current;
    const closeLine2 = closeLine2Ref.current;
    if (!tlBar || !diamond || !closeLine1 || !closeLine2) return;

    const matrixPieces = [tlBar, trSq, mlDash, mrDash, blSq, brBar];
    const hoverX = [6.5, -9.5, 1.75, -1.75, 9.5, -6.5];
    const hoverOpacity = [1, 1, 0.9, 0.9, 1, 1];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = (val) => (reduced ? 0.01 : val);
    const openChanged = prevOpenRef.current !== isOpen;
    prevOpenRef.current = isOpen;

    tlRef.current?.kill();
    const tl = gsap.timeline({ defaults: { overwrite: 'auto' } });

    const animateMatrixToState = (hovered, startAt = 0, fromOpen = false) => {
      if (fromOpen) {
        tl.to(
          matrixPieces,
          {
            x: (i) => (hovered ? hoverX[i] : 0),
            y: 0,
            scale: 1,
            opacity: (i) => (hovered ? hoverOpacity[i] : 1),
            transformOrigin: '50% 50%',
            duration: dur(0.34),
            stagger: reduced ? 0 : 0.02,
            ease: 'back.out(1.6)',
          },
          startAt
        ).to(
          diamond,
          {
            rotation: hovered ? 90 : 0,
            scale: hovered ? 1.24 : 1,
            svgOrigin: '8 8',
            duration: dur(0.34),
            ease: 'back.out(1.6)',
          },
          startAt
        );
        return;
      }

      if (hovered) {
        const delays = [0, 0.02, 0.03, 0.03, 0.04, 0.02];
        matrixPieces.forEach((piece, i) => {
          tl.to(
            piece,
            {
              x: hoverX[i],
              opacity: hoverOpacity[i],
              duration: dur(i === 2 || i === 3 ? 0.32 : 0.38),
              ease: i === 2 || i === 3 ? 'power3.out' : 'power3.inOut',
            },
            reduced ? 0 : delays[i]
          );
        });
        tl.to(
          diamond,
          {
            rotation: 90,
            scale: 1.24,
            svgOrigin: '8 8',
            duration: dur(0.42),
            ease: 'back.out(1.8)',
          },
          0
        );
      } else {
        tl.to(
          matrixPieces,
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: dur(0.34),
            stagger: reduced ? 0 : 0.015,
            ease: 'power3.out',
          },
          0
        ).to(
          diamond,
          {
            rotation: 0,
            scale: 1,
            svgOrigin: '8 8',
            duration: dur(0.36),
            ease: 'power3.out',
          },
          0
        );
      }
    };

    if (openChanged) {
      if (isOpen) {
        tl.to(matrixPieces, {
          x: (i) => (i === 0 ? 3 : i === 5 ? -3 : i === 1 || i === 3 ? -2 : 2),
          y: (i) => (i < 2 ? 3 : i > 3 ? -3 : 0),
          scale: 0.35,
          opacity: 0,
          transformOrigin: '50% 50%',
          duration: dur(0.2),
          stagger: reduced ? 0 : 0.016,
          ease: 'power2.in',
        })
          .to(
            diamond,
            {
              rotation: isHovered ? 270 : 180,
              scale: isHovered ? 1.02 : 0.72,
              svgOrigin: '8 8',
              duration: dur(0.28),
              ease: 'power3.inOut',
            },
            0
          )
          .set(closeGroup, { rotation: isHovered ? 90 : 0, svgOrigin: '8 8' }, 0)
          .to(
            [closeLine1, closeLine2],
            {
              strokeDashoffset: 0,
              opacity: 1,
              duration: dur(0.26),
              stagger: reduced ? 0 : 0.06,
              ease: 'power3.out',
            },
            reduced ? 0 : 0.12
          );
      } else {
        tl.to([closeLine1, closeLine2], {
          strokeDashoffset: 1,
          opacity: 0,
          duration: dur(0.16),
          stagger: reduced ? 0 : 0.03,
          ease: 'power2.in',
        });
        animateMatrixToState(isHovered, reduced ? 0 : 0.08, true);
      }
      tlRef.current = tl;
      return;
    }

    if (isOpen) {
      tl.to(closeGroup, {
        rotation: isHovered ? 90 : 0,
        svgOrigin: '8 8',
        duration: dur(0.38),
        ease: 'power3.out',
      }).to(
        diamond,
        {
          rotation: isHovered ? 270 : 180,
          scale: isHovered ? 1.02 : 0.72,
          svgOrigin: '8 8',
          duration: dur(0.38),
          ease: 'back.out(1.7)',
        },
        0
      );
    } else {
      animateMatrixToState(isHovered);
    }

    tlRef.current = tl;
  }, [isOpen, isHovered]);

  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4 overflow-visible">
      <rect ref={tlBarRef} x="2" y="2.5" width="5.5" height="1.5" fill="currentColor" />
      <rect ref={trSqRef} x="11.5" y="2.25" width="2.5" height="2.5" fill="currentColor" />
      <rect ref={mlDashRef} x="2" y="7.25" width="2.5" height="1.5" fill="currentColor" />
      <rect ref={mrDashRef} x="11.5" y="7.25" width="2.5" height="1.5" fill="currentColor" />
      <rect ref={blSqRef} x="2" y="11.25" width="2.5" height="2.5" fill="currentColor" />
      <rect ref={brBarRef} x="8.5" y="12" width="5.5" height="1.5" fill="currentColor" />

      <g ref={closeGroupRef}>
        <line
          ref={closeLine1Ref}
          x1="3.5"
          y1="3.5"
          x2="12.5"
          y2="12.5"
          pathLength="1"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <line
          ref={closeLine2Ref}
          x1="12.5"
          y1="3.5"
          x2="3.5"
          y2="12.5"
          pathLength="1"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      </g>

      <g ref={diamondRef}>
        <rect
          x="6.75"
          y="6.75"
          width="2.5"
          height="2.5"
          transform="rotate(45 8 8)"
          fill="#DC6C57"
        />
      </g>
    </svg>
  );
}

export default function Navbar({ ready = true }) {
  const headerRef = useRef(null);
  const introDoneRef = useRef(false);
  const navHiddenRef = useRef(false);

  const { scrollTo } = useLenis();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [hoveredMenuItem, setHoveredMenuItem] = useState(null);
  const [burgerHovered, setBurgerHovered] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);

  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;

  const setNavbarVisible = useCallback((visible) => {
    const el = headerRef.current;
    if (!el) return;
    const nextHidden = !visible;
    if (navHiddenRef.current === nextHidden) return;
    navHiddenRef.current = nextHidden;
    gsap.to(el, {
      y: nextHidden ? -72 : 0,
      duration: 0.36,
      ease: 'power3.out',
      overwrite: 'auto',
      force3D: true,
    });
  }, []);

  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(el, { y: 0, yPercent: 0, opacity: 1, clearProps: 'transform,filter' });
      introDoneRef.current = true;
      return undefined;
    }
    if (!ready) {
      introDoneRef.current = false;
      navHiddenRef.current = false;
      gsap.set(el, { y: -28, yPercent: 0, opacity: 0, filter: 'blur(12px)' });
      return undefined;
    }
    const tween = gsap.to(el, {
      y: 0,
      yPercent: 0,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.42,
      delay: 0.02,
      ease: 'power3.out',
      clearProps: 'transform,filter',
      onComplete: () => {
        introDoneRef.current = true;
      },
    });
    return () => tween.kill();
  }, [ready]);

  useEffect(() => {
    if (!ready) return undefined;
    let lastScrollY = window.scrollY || 0;

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (!introDoneRef.current) return;
        const currY = self.scroll();
        if (menuOpenRef.current || currY < 24) {
          setNavbarVisible(true);
          lastScrollY = currY;
          return;
        }
        if (Math.abs(currY - lastScrollY) < 6) return;
        lastScrollY = currY;

        if (self.direction === 1) {
          setNavbarVisible(false);
        } else if (self.direction === -1) {
          setNavbarVisible(true);
        }
      },
    });

    return () => st.kill();
  }, [ready, setNavbarVisible]);

  useEffect(() => {
    if (menuOpen && introDoneRef.current) {
      setNavbarVisible(true);
    }
  }, [menuOpen, setNavbarVisible]);

  const anchorRef = useRef(null);
  const boxRef = useRef(null);
  const menuContentRef = useRef(null);
  const burgerBtnRef = useRef(null);
  const glyphWrapRef = useRef(null);
  const tlRef = useRef(null);

  const getCollapsedSize = () => (window.innerWidth >= 640 ? 32 : 30);

  const resetBurgerMagnet = useCallback(() => {
    if (!glyphWrapRef.current) return;
    gsap.to(glyphWrapRef.current, {
      x: 0,
      y: 0,
      duration: 0.48,
      ease: 'elastic.out(1, 0.45)',
      overwrite: 'auto',
    });
  }, []);

  const resetBurgerHoverState = useCallback(
    () => {
      setBurgerHovered(false);
      setHoveredMenuItem(null);
      resetBurgerMagnet();
    },
    [resetBurgerMagnet]
  );

  const openBox = useCallback(() => {
    setMenuMounted(true);
    setMenuOpen(true);
  }, []);

  const closeBox = useCallback(() => {
    const stillHovered = Boolean(burgerBtnRef.current?.matches(':hover'));
    setBurgerHovered(stillHovered);
    if (!stillHovered) {
      resetBurgerMagnet();
    }
    setMenuOpen(false);
  }, [resetBurgerMagnet]);

  useEffect(() => {
    const wrap = glyphWrapRef.current;
    const onVisibilityChange = () => {
      if (document.hidden) resetBurgerHoverState();
    };
    window.addEventListener('blur', resetBurgerHoverState);
    window.addEventListener('resize', resetBurgerHoverState);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.documentElement.addEventListener('mouseleave', resetBurgerHoverState);
    return () => {
      tlRef.current?.kill();
      if (wrap) gsap.killTweensOf(wrap);
      window.removeEventListener('blur', resetBurgerHoverState);
      window.removeEventListener('resize', resetBurgerHoverState);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.documentElement.removeEventListener('mouseleave', resetBurgerHoverState);
    };
  }, [resetBurgerHoverState]);

  const handleBurgerEnter = () => {
    setBurgerHovered(true);
  };

  const handleBurgerMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const btn = burgerBtnRef.current;
    const wrap = glyphWrapRef.current;
    if (!btn || !wrap) return;
    const rect = btn.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    gsap.to(wrap, {
      x: Math.max(-1, Math.min(1, nx)) * 2,
      y: Math.max(-1, Math.min(1, ny)) * 2,
      duration: 0.24,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleBurgerLeave = () => {
    resetBurgerHoverState();
  };

  useEffect(() => {
    const box = boxRef.current;
    const content = menuContentRef.current;
    if (!box) return;

    const size = getCollapsedSize();

    if (menuOpen) {
      if (!content) return;
      tlRef.current?.kill();

      const startWidth = box.offsetWidth || size;
      const startHeight = box.offsetHeight || size;
      const targetWidth = Math.min(264, window.innerWidth - 32);
      gsap.set(box, { width: targetWidth, height: 'auto' });
      const targetHeight = box.offsetHeight;
      gsap.set(box, { width: startWidth, height: startHeight });

      const items = content.querySelectorAll('.nav-box-item');
      gsap.set(items, { opacity: 0, y: 8 });

      const tl = gsap.timeline();
      tl.to(box, {
        width: targetWidth,
        height: targetHeight,
        duration: 0.42,
        ease: 'power3.inOut',
      }).to(
        items,
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.04,
          ease: 'power2.out',
        },
        '-=0.18'
      );

      tlRef.current = tl;
    } else if (menuMounted) {
      tlRef.current?.kill();
      const items = content?.querySelectorAll('.nav-box-item') || [];
      const tl = gsap.timeline({
        onComplete: () => {
          setMenuMounted(false);
          gsap.set(box, { clearProps: 'width,height' });
        },
      });
      tl.to(items, {
        opacity: 0,
        y: -4,
        duration: 0.14,
        ease: 'power2.in',
      }).to(
        box,
        {
          width: size,
          height: size,
          duration: 0.34,
          ease: 'power3.inOut',
        },
        '-=0.04'
      );

      tlRef.current = tl;
    }
  }, [menuOpen, menuMounted]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeBox();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, closeBox]);

  const handleSectionLink = (e, target) => {
    if (e) e.preventDefault();
    closeBox();
    const jumpOpts =
      target === '#skills' || target === '#projects' || target === 0 ? { offset: 0 } : undefined;
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollTo(target, jumpOpts), 90);
      return;
    }
    setTimeout(() => scrollTo(target, jumpOpts), 60);
  };

  return (
    <>
      {menuOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40"
          onClick={closeBox}
        />
      )}

      <header ref={headerRef} className="gsap-pre-hide fixed inset-x-0 top-0 z-50 border-b border-white/[0.10] bg-[#141517]/95 will-change-transform [transform:translateZ(0)]">
        <nav className="mx-auto grid w-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2 sm:gap-3 sm:px-6 sm:py-2.5 md:px-7">
          {/* Top-left: About & Work */}
          <div className="flex items-center justify-start gap-4 sm:gap-5">
            {location.pathname === '/admin' ? (
              <Link
                to="/"
                className="py-1 text-[11px] font-normal tracking-tight text-[#F0EDE8] sm:text-[12px]"
              >
                <WaveFlipText text="Portfolio" flipClassName="text-[#DC6C57]" />
              </Link>
            ) : (
              <>
                <a
                  href="#about"
                  onClick={(e) => handleSectionLink(e, '#about')}
                  className="py-1 text-[11px] font-normal tracking-tight text-[#F0EDE8] sm:text-[12px]"
                >
                  <WaveFlipText text="About" flipClassName="text-[#DC6C57]" />
                </a>
                <a
                  href="#projects"
                  onClick={(e) => handleSectionLink(e, '#projects')}
                  className="hidden items-center py-1 text-[12px] font-normal tracking-tight text-[#F0EDE8] sm:inline-flex"
                >
                  <WaveFlipText text="Work" flipClassName="text-[#DC6C57]" />
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-1 w-1 -translate-y-1 rounded-full bg-[#DC6C57]"
                  />
                </a>
              </>
            )}
          </div>

          {/* Top-center: SAKSHAM® */}
          <div className="flex items-center justify-center">
            <Link
              to="/"
              onClick={(e) => {
                closeBox();
                if (location.pathname === '/') {
                  e.preventDefault();
                  scrollTo(0);
                }
              }}
              onMouseEnter={() => setLogoHovered(true)}
              onMouseLeave={() => setLogoHovered(false)}
              onFocus={() => setLogoHovered(true)}
              onBlur={() => setLogoHovered(false)}
              aria-label="SAKSHAM® Home"
              className="py-1"
            >
              <SakshamLogo interactive active={logoHovered} />
            </Link>
          </div>

          {/* Top-right: Desktop Get in Touch + Expanding Square Menu Box */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <div className="hidden sm:block">
              <DirectionalFlipButton
                label="Get in Touch"
                showArrow
                onClick={() => handleSectionLink(null, '#contact')}
                className="h-[32px] gap-2.5 px-3.5"
                textClassName="text-[11.5px] font-normal"
              />
            </div>

            {/* Expanding square navigation box anchored at top-right */}
            <div
              ref={anchorRef}
              className="relative h-[30px] w-[30px] shrink-0 sm:h-[32px] sm:w-[32px]"
            >
              <div
                ref={boxRef}
                className={`isolate absolute right-0 top-0 z-50 h-[30px] w-[30px] overflow-hidden rounded-lg border text-[#F0EDE8] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[32px] sm:w-[32px] ${
                  menuMounted
                    ? 'border-[#3E3A38] bg-[#1C1D20]'
                    : 'border-[#3E3A38] bg-[#18191B] hover:border-[#B8B3AD]/75'
                }`}
              >
                {/* Toggle button pinned at top-right inside the expanding box */}
                <div className="flex justify-end">
                  <button
                    ref={burgerBtnRef}
                    type="button"
                    onClick={() => (menuOpen ? closeBox() : openBox())}
                    onMouseEnter={handleBurgerEnter}
                    onMouseLeave={handleBurgerLeave}
                    onPointerMove={handleBurgerMove}
                    onFocus={() => handleBurgerEnter()}
                    onBlur={() => handleBurgerLeave()}
                    aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={menuOpen}
                    className="isolate relative flex h-[28px] w-[28px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[7px] text-[#F0EDE8] focus-visible:outline-none sm:h-[30px] sm:w-[30px]"
                  >
                    {/* Architectural corner reticle ticks aligned symmetrically inside the inner 28/30px frame */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-[3px] top-[3px] z-10 h-[4px] w-[4px] border-l border-t border-[#DC6C57] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        burgerHovered ? 'translate-x-0 translate-y-0 opacity-100' : '-translate-x-1 -translate-y-1 opacity-0'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute right-[3px] top-[3px] z-10 h-[4px] w-[4px] border-r border-t border-[#F2EFE9]/55 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        burgerHovered ? 'translate-x-0 translate-y-0 opacity-100' : 'translate-x-1 -translate-y-1 opacity-0'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-[3px] left-[3px] z-10 h-[4px] w-[4px] border-b border-l border-[#F2EFE9]/55 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        burgerHovered ? 'translate-x-0 translate-y-0 opacity-100' : '-translate-x-1 translate-y-1 opacity-0'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-[3px] right-[3px] z-10 h-[4px] w-[4px] border-b border-r border-[#DC6C57] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        burgerHovered ? 'translate-x-0 translate-y-0 opacity-100' : 'translate-x-1 translate-y-1 opacity-0'
                      }`}
                    />
                    <span
                      ref={glyphWrapRef}
                      className="relative z-10 flex items-center justify-center text-[#F0EDE8] will-change-transform"
                    >
                      <AwwwardsMenuGlyph isOpen={menuOpen} isHovered={burgerHovered} />
                    </span>
                  </button>
                </div>

                {/* Expanded menu links + Awwwards Socials row */}
                {menuMounted && (
                  <div ref={menuContentRef} className="px-5 pb-5 pt-1">
                    <p className="nav-box-item mb-3 border-b border-[#3E3A38] pb-2 font-mono text-[10px] tracking-[0.18em] text-[#A6A19B] uppercase">
                      Menu
                    </p>
                    <nav className="flex flex-col gap-2.5">
                      {[
                        { id: 'home', label: 'Home', target: 0 },
                        { id: 'skills', label: 'Skills', target: '#skills' },
                        { id: 'about', label: 'About', target: '#about' },
                        { id: 'work', label: 'Selected Works', target: '#projects' },
                        { id: 'contact', label: 'Get in Touch', target: '#contact' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setHoveredMenuItem(item.id)}
                          onMouseLeave={() => setHoveredMenuItem(null)}
                          onClick={(e) => handleSectionLink(e, item.target)}
                          className="nav-box-item cursor-pointer text-left font-display text-lg font-semibold tracking-tight text-[#F2EFE9]"
                        >
                          <WaveFlipText
                            text={item.label}
                            active={hoveredMenuItem === item.id}
                            flipClassName="text-[#DC6C57]"
                          />
                        </button>
                      ))}
                    </nav>

                    <div className="nav-box-item mt-4 border-t border-[#3E3A38] pt-3.5">
                      <p className="mb-2.5 font-mono text-[9.5px] tracking-[0.18em] text-[#A6A19B] uppercase">
                        Socials
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {SOCIAL_LINKS.map((social) => (
                          <a
                            key={social.name}
                            href={social.href}
                            target="_blank"
                            rel="me noopener noreferrer"
                            aria-label={`Saksham Shrestha on ${social.name}`}
                            title={social.name}
                            className="group relative flex h-9 items-center justify-center overflow-hidden border border-[#3E3A38] bg-[#18191B] text-[#F0EDE8] transition-colors duration-250 hover:border-[#DC6C57]"
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 translate-y-full bg-[#DC6C57] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
                            />
                            <span className="relative z-10 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:text-[#141517]">
                              {social.icon}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
