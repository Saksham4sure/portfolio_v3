import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { animateCursorFill } from '../lib/cursorFill.js';
import { gsap } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import WaveFlipText from './WaveFlipText.jsx';

const SOCIAL_LINKS = [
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

export function SakshamLogo({ className = '' }) {
  return (
    <span
      className={`font-display inline-flex items-baseline text-[13px] font-extrabold tracking-[0.14em] text-[#202326] uppercase leading-none sm:text-[15px] sm:tracking-[0.2em] ${className}`}
    >
      <span>SAKSHAM</span>
      <span className="ml-[2px] font-mono text-[9px] font-bold tracking-normal text-[#C47A50] align-super sm:text-[10px]">
        &reg;
      </span>
    </span>
  );
}

/**
 * Unique architectural cross-matrix icon that 3D-flips on hover and morphs into X when open.
 */
function AwwwardsMenuGlyph({ isOpen, isHovered }) {
  if (isOpen) {
    return (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
        <path
          d="M3 3L13 13M13 3L3 13"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      </svg>
    );
  }

  const GlyphPattern = ({ centerColor, strokeColor }) => (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
      <rect x="2" y="2.5" width="5.5" height="1.5" fill={strokeColor} />
      <rect x="11.5" y="2.25" width="2.5" height="2.5" fill={strokeColor} />
      <rect x="2" y="7.25" width="2.5" height="1.5" fill={strokeColor} />
      <rect x="6.75" y="6.75" width="2.5" height="2.5" transform="rotate(45 8 8)" fill={centerColor} />
      <rect x="11.5" y="7.25" width="2.5" height="1.5" fill={strokeColor} />
      <rect x="2" y="11.25" width="2.5" height="2.5" fill={strokeColor} />
      <rect x="8.5" y="12" width="5.5" height="1.5" fill={strokeColor} />
    </svg>
  );

  return (
    <span className="relative flex h-4 w-4 items-center justify-center [perspective:320px]">
      <span
        className="relative block h-4 w-4 transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d]"
        style={{
          transform: isHovered ? 'translateZ(-8px) rotateX(90deg)' : 'translateZ(-8px) rotateX(0deg)',
        }}
      >
        <span
          className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden]"
          style={{ transform: 'translateZ(8px)' }}
        >
          <GlyphPattern centerColor="#C47A50" strokeColor="#F2F0EB" />
        </span>
        <span
          className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden]"
          style={{ transform: 'rotateX(-90deg) translateZ(8px)' }}
        >
          <GlyphPattern centerColor="#F2F0EB" strokeColor="#191A19" />
        </span>
      </span>
    </span>
  );
}

export default function Navbar() {
  const { scrollTo } = useLenis();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [hoveredMenuItem, setHoveredMenuItem] = useState(null);
  const [burgerHovered, setBurgerHovered] = useState(false);

  const anchorRef = useRef(null);
  const boxRef = useRef(null);
  const menuContentRef = useRef(null);
  const burgerBtnRef = useRef(null);
  const burgerFillRef = useRef(null);
  const tlRef = useRef(null);

  const getCollapsedSize = () => (window.innerWidth >= 640 ? 38 : 34);

  const openBox = useCallback(() => {
    setBurgerHovered(false);
    gsap.killTweensOf(burgerFillRef.current);
    gsap.set(burgerFillRef.current, { scale: 0 });
    setMenuMounted(true);
    setMenuOpen(true);
  }, []);

  const closeBox = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const handleBurgerEnter = (e) => {
    if (menuOpen) return;
    animateCursorFill(burgerBtnRef.current, burgerFillRef.current, e, true);
    setBurgerHovered(true);
  };

  const handleBurgerLeave = (e) => {
    if (menuOpen) return;
    animateCursorFill(burgerBtnRef.current, burgerFillRef.current, e, false);
    setBurgerHovered(false);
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
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollTo(target), 90);
      return;
    }
    setTimeout(() => scrollTo(target), 60);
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

      <header className="sticky top-0 z-50 bg-[#F2F0EB]">
        <nav className="mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-4 sm:gap-3 sm:px-10 sm:py-5 md:px-12">
          {/* Top-left: About & Work */}
          <div className="flex items-center justify-start gap-4 sm:gap-6">
            {location.pathname === '/admin' ? (
              <Link
                to="/"
                className="py-1 text-[12px] font-medium tracking-tight text-[#202326] sm:text-[13px]"
              >
                <WaveFlipText text="Portfolio" flipClassName="text-[#C47A50]" />
              </Link>
            ) : (
              <>
                <a
                  href="#about"
                  onClick={(e) => handleSectionLink(e, '#about')}
                  className="py-1 text-[12px] font-medium tracking-tight text-[#202326] sm:text-[13px]"
                >
                  <WaveFlipText text="About" flipClassName="text-[#C47A50]" />
                </a>
                <a
                  href="#projects"
                  onClick={(e) => handleSectionLink(e, '#projects')}
                  className="hidden py-1 text-[13px] font-medium tracking-tight text-[#202326] sm:inline-block"
                >
                  <WaveFlipText text="Work" flipClassName="text-[#C47A50]" />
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
              aria-label="SAKSHAM® Home"
              className="transition-opacity duration-200 hover:opacity-80"
            >
              <SakshamLogo />
            </Link>
          </div>

          {/* Top-right: Desktop Get in Touch + Expanding Square Menu Box */}
          <div className="flex items-center justify-end gap-2">
            <div className="hidden sm:block">
              <DirectionalFlipButton
                label="Get in Touch"
                showArrow
                onClick={() => handleSectionLink(null, '#contact')}
                className="h-[38px] gap-3 px-4"
                textClassName="text-[12px] font-medium"
              />
            </div>

            {/* Expanding square navigation box anchored at top-right */}
            <div
              ref={anchorRef}
              className="relative h-[34px] w-[34px] shrink-0 sm:h-[38px] sm:w-[38px]"
            >
              <div
                ref={boxRef}
                className={`absolute right-0 top-0 z-50 h-[34px] w-[34px] overflow-hidden bg-[#191A19] text-[#F2F0EB] sm:h-[38px] sm:w-[38px] ${
                  menuMounted ? 'border border-[#2E2F2E]' : ''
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
                    onFocus={() => handleBurgerEnter(null)}
                    onBlur={() => handleBurgerLeave(null)}
                    aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={menuOpen}
                    className={`relative flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center overflow-hidden transition-colors duration-200 sm:h-[38px] sm:w-[38px] ${
                      menuOpen ? 'text-[#F2F0EB] hover:text-[#DDA987]' : 'text-[#F2F0EB]'
                    }`}
                  >
                    <span
                      ref={burgerFillRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute z-0 rounded-full bg-[#C47A50] will-change-transform"
                      style={{ transform: 'translate(-50%, -50%) scale(0)' }}
                    />
                    <span className="relative z-10 flex items-center justify-center">
                      <AwwwardsMenuGlyph isOpen={menuOpen} isHovered={burgerHovered} />
                    </span>
                  </button>
                </div>

                {/* Expanded menu links + Awwwards Socials row */}
                {menuMounted && (
                  <div ref={menuContentRef} className="px-5 pb-5 pt-1">
                    <p className="nav-box-item mb-3 border-b border-[#F2F0EB]/12 pb-2 font-mono text-[10px] tracking-[0.18em] text-[#696761] uppercase">
                      Menu
                    </p>
                    <nav className="flex flex-col gap-2.5">
                      {[
                        { id: 'home', label: 'Home', target: 0 },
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
                          className="nav-box-item cursor-pointer text-left font-display text-lg font-semibold tracking-tight text-[#F2F0EB]"
                        >
                          <WaveFlipText
                            text={item.label}
                            active={hoveredMenuItem === item.id}
                            flipClassName="text-[#DDA987]"
                          />
                        </button>
                      ))}
                    </nav>

                    <div className="nav-box-item mt-4 border-t border-[#F2F0EB]/12 pt-3.5">
                      <p className="mb-2.5 font-mono text-[9.5px] tracking-[0.18em] text-[#696761] uppercase">
                        Socials
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {SOCIAL_LINKS.map((social) => (
                          <a
                            key={social.name}
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={social.name}
                            title={social.name}
                            className="group relative flex h-9 items-center justify-center overflow-hidden border border-[#F2F0EB]/16 bg-[#191A19] text-[#F2F0EB] transition-colors duration-250 hover:border-[#C47A50]"
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 translate-y-full bg-[#C47A50] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
                            />
                            <span className="relative z-10 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:text-[#191A19]">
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
