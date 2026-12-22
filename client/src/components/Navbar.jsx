import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { usePageTransition } from '../context/NavigationContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { ARCHIVE_EASES, gsap } from '../lib/gsap.js';
import { lockScroll } from '../lib/scrollLock.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import Magnetic from './Magnetic.jsx';
import StarMark from './StarMark.jsx';
import TransitionLink from './TransitionLink.jsx';

const NAV_ITEMS = [
  { num: '01', label: 'Work', target: '#projects' },
  { num: '02', label: 'Toolkit', target: '#skills' },
  { num: '03', label: 'Profile', target: '#about' },
  { num: '04', label: 'Lab', target: '#experiments' },
  { num: '05', label: 'Contact', target: '#contact' },
];

const QUICK_NAV = [
  { label: 'Work', target: '#projects' },
  { label: 'Toolkit', target: '#skills' },
  { label: 'Profile', target: '#about' },
  { label: 'Lab', target: '#experiments' },
  { label: 'Contact', target: '#contact' },
];

function getLocalClock(tz) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: tz || 'Asia/Kathmandu',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export default function Navbar({ ready = true }) {
  const { site } = useSite();
  const { scrollTo } = useLenis();
  const { navigateWithTransition } = usePageTransition();
  const location = useLocation();

  const headerRef = useRef(null);
  const overlayRef = useRef(null);
  const layerAccentRef = useRef(null);
  const layerMidRef = useRef(null);
  const drawerRef = useRef(null);
  const drawerContentRef = useRef(null);
  const tlRef = useRef(null);
  const hasOpenedRef = useRef(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState(() => getLocalClock(site.timezone));

  const brandBase = (site.brandName || 'SAKSHAM®').replace(/®$/, '');

  useEffect(() => {
    const id = setInterval(() => setClock(getLocalClock(site.timezone)), 1000);
    return () => clearInterval(id);
  }, [site.timezone]);

  useEffect(() => {
    if (!headerRef.current) return;
    if (!ready) {
      gsap.set(headerRef.current, { y: -18, opacity: 0 });
      return;
    }
    gsap.to(headerRef.current, {
      y: 0,
      opacity: 1,
      duration: 0.65,
      ease: 'expo.out',
      clearProps: 'transform',
    });
  }, [ready]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    return lockScroll();
  }, [menuOpen]);

  // Smooth 3-layer cascading drawer (accent #C46B42 → charcoal #171715 → obsidian #090909)
  useEffect(() => {
    const overlay = overlayRef.current;
    const layerAccent = layerAccentRef.current;
    const layerMid = layerMidRef.current;
    const drawer = drawerRef.current;
    const content = drawerContentRef.current;
    if (!overlay || !layerAccent || !layerMid || !drawer || !content) return undefined;

    const items = content.querySelectorAll('[data-drawer-item]');
    const rules = content.querySelectorAll('[data-drawer-rule]');
    const layers = [layerAccent, layerMid, drawer];

    tlRef.current?.kill();
    gsap.killTweensOf([...layers, ...items, ...rules]);

    if (prefersReducedMotion()) {
      if (menuOpen) {
        hasOpenedRef.current = true;
        gsap.set(overlay, { display: 'block', pointerEvents: 'auto' });
        gsap.set(layers, { yPercent: 0 });
        gsap.set(items, { y: 0, opacity: 1 });
        gsap.set(rules, { scaleX: 1 });
      } else {
        gsap.set(overlay, { display: 'none', pointerEvents: 'none' });
        gsap.set(layers, { yPercent: -100 });
      }
      return undefined;
    }

    if (menuOpen) {
      hasOpenedRef.current = true;
      gsap.set(overlay, { display: 'block', pointerEvents: 'auto' });
      gsap.set(layers, { yPercent: -100, force3D: true });
      gsap.set(items, { y: 38, opacity: 0, force3D: true });
      gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%', force3D: true });

      const tl = gsap.timeline({
        defaults: { ease: ARCHIVE_EASES.drawer, force3D: true },
        onComplete: () => {
          gsap.set(items, { clearProps: 'transform' });
          gsap.set(rules, { clearProps: 'transform' });
        },
      });

      tl.to(layerAccent, { yPercent: 0, duration: 0.92 }, 0)
        .to(layerMid, { yPercent: 0, duration: 0.98 }, 0.11)
        .to(drawer, { yPercent: 0, duration: 1.05 }, 0.22)
        .to(
          rules,
          { scaleX: 1, duration: 0.82, stagger: 0.06, ease: ARCHIVE_EASES.editorial },
          0.56
        )
        .to(
          items,
          {
            y: 0,
            opacity: 1,
            duration: 0.86,
            stagger: 0.065,
            ease: ARCHIVE_EASES.editorial,
          },
          0.52
        );

      tlRef.current = tl;
    } else if (hasOpenedRef.current) {
      gsap.set(overlay, { pointerEvents: 'none' });

      const tl = gsap.timeline({
        defaults: { ease: ARCHIVE_EASES.drawer, force3D: true },
        onComplete: () => {
          gsap.set(overlay, { display: 'none' });
          gsap.set(layers, { yPercent: -100 });
        },
      });

      tl.to(
        items,
        { y: -18, opacity: 0, duration: 0.28, stagger: 0.02, ease: 'power2.inOut' },
        0
      )
        .to(
          rules,
          { scaleX: 0, duration: 0.26, stagger: 0.015, ease: 'power2.inOut' },
          0.02
        )
        .to(drawer, { yPercent: -100, duration: 0.72 }, 0.14)
        .to(layerMid, { yPercent: -100, duration: 0.74 }, 0.24)
        .to(layerAccent, { yPercent: -100, duration: 0.76 }, 0.34);

      tlRef.current = tl;
    } else {
      gsap.set(overlay, { display: 'none', pointerEvents: 'none' });
      gsap.set(layers, { yPercent: -100 });
    }

    return () => {
      tlRef.current?.kill();
      gsap.killTweensOf([...layers, ...items, ...rules]);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const jumpTo = useCallback(
    (e, target) => {
      if (e) e.preventDefault();
      setMenuOpen(false);
      if (location.pathname !== '/') {
        navigateWithTransition('/', { state: { scrollTo: target } });
        return;
      }
      setTimeout(() => {
        scrollTo(target === '#hero' ? 0 : target, { offset: 0 });
      }, 50);
    },
    [location.pathname, navigateWithTransition, scrollTo]
  );

  return (
    <>
      {/* Unboxed blend-mode floating navigation */}
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-[105] ${
          menuOpen ? 'text-[#E9E5DD]' : 'text-white mix-blend-difference'
        }`}
      >
        <div className="flex h-16 w-full items-center justify-between gap-4 px-5 sm:px-8 md:px-10">
          <TransitionLink
            to="/"
            transitionLabel="ARCHIVE // HOME"
            onClick={(e) => {
              if (location.pathname === '/') {
                e.preventDefault();
                setMenuOpen(false);
                scrollTo(0, { offset: 0 });
              }
            }}
            data-cursor-label="HOME"
            className="group inline-flex items-center gap-2 py-1"
            aria-label={`${site.brandName || 'SAKSHAM®'} — Home`}
          >
            <StarMark className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-180" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] uppercase">
              {brandBase}
              <sup className="ml-0.5 text-[8px]">®</sup>
            </span>
          </TransitionLink>

          {!menuOpen && (
            <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
              {QUICK_NAV.map((item) => (
                <Magnetic key={item.target} strength={0.2} maxOffset={5}>
                  <a
                    href={item.target}
                    onClick={(e) => jumpTo(e, item.target)}
                    className="group relative py-1 font-mono text-[10.5px] tracking-[0.2em] uppercase"
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100"
                    />
                  </a>
                </Magnetic>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-5">
            <span className="hidden font-mono text-[10px] tracking-[0.18em] uppercase tabular-nums sm:inline">
              {clock} NPT
            </span>

            <Magnetic strength={0.22} maxOffset={6}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-controls="archive-menu-overlay"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                data-cursor-label={menuOpen ? 'CLOSE' : 'MENU'}
                className="cursor-pointer py-1 font-mono text-[11px] font-medium tracking-[0.2em] uppercase"
              >
                {menuOpen ? '[ CLOSE × ]' : '[ MENU ]'}
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      {/* Layered 3-Curtain Drawer Index Overlay */}
      <div
        id="archive-menu-overlay"
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation index"
        style={{ display: 'none' }}
        className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
      >
        {/* Layer 1: Burnt-Orange Leading Sheet */}
        <div
          ref={layerAccentRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#C46B42] will-change-transform"
        />

        {/* Layer 2: Charcoal Mid Sheet */}
        <div
          ref={layerMidRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#171715] will-change-transform"
        />

        {/* Layer 3: Primary Obsidian Scrollable Drawer Surface */}
        <div
          ref={drawerRef}
          data-lenis-prevent
          className="absolute inset-0 flex flex-col justify-between overflow-y-auto overscroll-contain bg-[#090909] px-5 pb-6 pt-20 text-[#E9E5DD] will-change-transform sm:px-10 md:px-14"
        >
          <div
            ref={drawerContentRef}
            className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col justify-between gap-6"
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <nav aria-label="Full archive index" className="lg:col-span-9">
                <p
                  data-drawer-item
                  className="mb-3 font-mono text-[10px] tracking-[0.22em] text-[#C46B42] uppercase"
                >
                  DIRECTORY
                </p>
                <div
                  data-drawer-rule
                  aria-hidden="true"
                  className="h-px w-full bg-[rgba(233,229,221,0.12)]"
                />
                <ul>
                  {NAV_ITEMS.map((item) => (
                    <li key={item.target}>
                      <a
                        href={item.target}
                        onClick={(e) => jumpTo(e, item.target)}
                        data-drawer-item
                        data-cursor-label="ENTER"
                        className="group flex items-baseline justify-between gap-4 py-1.5 sm:py-2"
                      >
                        <span className="flex items-baseline gap-4 sm:gap-7">
                          <span className="font-mono text-xs tracking-[0.14em] text-[#C46B42]">
                            {item.num}
                          </span>
                          <span className="font-display text-[clamp(2rem,5.2vw,4.35rem)] leading-[0.98] tracking-[0.005em] text-[#E9E5DD] uppercase transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:text-[#C46B42]">
                            {item.label}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-serif text-2xl italic text-[#77736D] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#C46B42]"
                        >
                          ↗
                        </span>
                      </a>
                      <div
                        data-drawer-rule
                        aria-hidden="true"
                        className="h-px w-full bg-[rgba(233,229,221,0.12)]"
                      />
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="space-y-6 lg:col-span-3 lg:pb-2">
                <div data-drawer-item>
                  <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#77736D] uppercase">
                    Status / Base
                  </p>
                  <p className="mt-1.5 font-sans text-sm text-[#E9E5DD]">
                    {site.availability?.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#C46B42]">
                    {site.location} · {clock}
                  </p>
                </div>

                <div data-drawer-item>
                  <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#77736D] uppercase">
                    Direct Mail
                  </p>
                  <a
                    href={`mailto:${site.contact?.email || 'sakshamorig123@gmail.com'}`}
                    className="mt-1.5 block break-all font-mono text-xs text-[#E9E5DD] transition-colors hover:text-[#C46B42]"
                  >
                    {site.contact?.email || 'sakshamorig123@gmail.com'}
                  </a>
                </div>

                <div
                  data-drawer-item
                  className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase"
                >
                  {(site.socials || []).map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#AAA69E] transition-colors hover:text-[#C46B42]"
                    >
                      {social.name} ↗
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
