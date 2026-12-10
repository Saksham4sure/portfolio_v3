import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap } from '../lib/gsap.js';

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

function ArrowUpRight({ className = '' }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export default function Navbar() {
  const { scrollTo } = useLenis();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);

  const anchorRef = useRef(null);
  const boxRef = useRef(null);
  const menuContentRef = useRef(null);
  const tlRef = useRef(null);

  const getCollapsedSize = () => (window.innerWidth >= 640 ? 38 : 34);

  const openBox = useCallback(() => {
    setMenuMounted(true);
    setMenuOpen(true);
  }, []);

  const closeBox = useCallback(() => {
    setMenuOpen(false);
  }, []);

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
                className="text-[12px] font-medium tracking-tight text-[#202326] transition-colors duration-200 hover:text-[#C47A50] sm:text-[13px]"
              >
                Portfolio
              </Link>
            ) : (
              <>
                <a
                  href="#about"
                  onClick={(e) => handleSectionLink(e, '#about')}
                  className="text-[12px] font-medium tracking-tight text-[#202326] transition-colors duration-200 hover:text-[#C47A50] sm:text-[13px]"
                >
                  About
                </a>
                <a
                  href="#projects"
                  onClick={(e) => handleSectionLink(e, '#projects')}
                  className="hidden text-[13px] font-medium tracking-tight text-[#202326] transition-colors duration-200 hover:text-[#C47A50] sm:inline-block"
                >
                  Work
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

          {/* Top-right: Get in Touch (Awwwards hover) + Expanding Square Menu Box */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => handleSectionLink(null, '#contact')}
              className="group relative inline-flex h-[34px] cursor-pointer items-center gap-2.5 overflow-hidden border border-[#202326]/75 bg-[#F2F0EB] px-3 text-[11px] font-medium whitespace-nowrap text-[#202326] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#191A19] sm:h-[38px] sm:gap-3 sm:px-4 sm:text-[12px]"
            >
              {/* Bottom-up editorial ink fill */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-y-full bg-[#191A19] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
              />

              {/* Dual-layer vertical rolling label */}
              <span className="relative z-10 block h-[1.25em] overflow-hidden leading-[1.25]">
                <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
                  Get in Touch
                </span>
                <span
                  aria-hidden="true"
                  className="block text-[#F2F0EB] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
                >
                  Get in Touch
                </span>
              </span>

              {/* Dual diagonal arrow pass */}
              <span
                aria-hidden="true"
                className="relative z-10 flex h-3 w-3 items-center justify-center overflow-hidden text-[#202326] transition-colors duration-300 group-hover:text-[#DDA987]"
              >
                <ArrowUpRight className="h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3 group-hover:-translate-y-3" />
                <ArrowUpRight className="absolute h-3 w-3 -translate-x-3 translate-y-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0" />
              </span>
            </button>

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
                    type="button"
                    onClick={() => (menuOpen ? closeBox() : openBox())}
                    aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={menuOpen}
                    className="group relative flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center text-[#F2F0EB] transition-colors duration-200 hover:text-[#DDA987] sm:h-[38px] sm:w-[38px]"
                  >
                    <span className="relative flex h-3 w-4 flex-col items-center justify-between">
                      <span
                        className={`block h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          menuOpen ? 'translate-y-[5.25px] rotate-45' : ''
                        }`}
                      />
                      <span
                        className={`block h-[1.5px] w-2.5 self-end bg-[#C47A50] transition-all duration-200 ${
                          menuOpen ? 'scale-x-0 opacity-0' : 'group-hover:w-4'
                        }`}
                      />
                      <span
                        className={`block h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          menuOpen ? '-translate-y-[5.25px] -rotate-45' : ''
                        }`}
                      />
                    </span>
                  </button>
                </div>

                {/* Expanded menu links */}
                {menuMounted && (
                  <div ref={menuContentRef} className="px-5 pb-5 pt-1">
                    <p className="nav-box-item mb-3 border-b border-[#F2F0EB]/12 pb-2 font-mono text-[10px] tracking-[0.18em] text-[#696761] uppercase">
                      Menu
                    </p>
                    <nav className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => handleSectionLink(e, 0)}
                        className="nav-box-item cursor-pointer text-left font-display text-lg font-semibold tracking-tight text-[#F2F0EB] transition-colors duration-200 hover:text-[#DDA987]"
                      >
                        Home
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleSectionLink(e, '#about')}
                        className="nav-box-item cursor-pointer text-left font-display text-lg font-semibold tracking-tight text-[#F2F0EB] transition-colors duration-200 hover:text-[#DDA987]"
                      >
                        About
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleSectionLink(e, '#projects')}
                        className="nav-box-item cursor-pointer text-left font-display text-lg font-semibold tracking-tight text-[#F2F0EB] transition-colors duration-200 hover:text-[#DDA987]"
                      >
                        Selected Works
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleSectionLink(e, '#contact')}
                        className="nav-box-item cursor-pointer text-left font-display text-lg font-semibold tracking-tight text-[#F2F0EB] transition-colors duration-200 hover:text-[#DDA987]"
                      >
                        Get in Touch
                      </button>
                      <Link
                        to="/admin"
                        onClick={closeBox}
                        className="nav-box-item mt-2 border-t border-[#F2F0EB]/12 pt-3 font-mono text-[11px] text-[#DDA987] transition-colors duration-200 hover:text-[#F2F0EB]"
                      >
                        {user ? `Admin (${user.name})` : 'Admin Portal'} &rarr;
                      </Link>
                    </nav>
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
