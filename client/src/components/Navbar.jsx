import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { usePageTransition } from '../context/NavigationContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { ARCHIVE_EASES, gsap } from '../lib/gsap.js';
import { lockScroll } from '../lib/scrollLock.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import EmailCopyButton, { copyToClipboard } from './EmailCopyButton.jsx';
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
  const quickNavRef = useRef(null);
  const menuLabelRef = useRef(null);
  const closeLabelRef = useRef(null);
  const closeIconRef = useRef(null);
  const tlRef = useRef(null);
  const hasOpenedRef = useRef(false);

  const drawerCopyTimerRef = useRef(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerEmailCopied, setDrawerEmailCopied] = useState(false);
  const [clock, setClock] = useState(() => getLocalClock(site.timezone));

  useEffect(() => () => {
    if (drawerCopyTimerRef.current) clearTimeout(drawerCopyTimerRef.current);
  }, []);

  const handleDrawerCopy = useCallback(async (emailVal) => {
    const ok = await copyToClipboard(emailVal);
    if (!ok) return;
    setDrawerEmailCopied(true);
    if (drawerCopyTimerRef.current) clearTimeout(drawerCopyTimerRef.current);
    drawerCopyTimerRef.current = setTimeout(() => setDrawerEmailCopied(false), 2000);
  }, []);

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
    const quickLinks = quickNavRef.current
      ? Array.from(quickNavRef.current.querySelectorAll('[data-quick-nav-link]'))
      : [];
    const menuLabel = menuLabelRef.current;
    const closeLabel = closeLabelRef.current;
    const closeIcon = closeIconRef.current;
    const layers = [layerAccent, layerMid, drawer];
    const extraTargets = [menuLabel, closeLabel, closeIcon, ...quickLinks].filter(Boolean);

    tlRef.current?.kill();
    gsap.killTweensOf([...layers, ...items, ...rules, ...extraTargets]);

    if (prefersReducedMotion()) {
      if (menuOpen) {
        hasOpenedRef.current = true;
        gsap.set(overlay, { display: 'block', pointerEvents: 'auto' });
        gsap.set(layers, { yPercent: 0 });
        gsap.set(items, { y: 0, opacity: 1 });
        gsap.set(rules, { scaleX: 1 });
        if (quickLinks.length) gsap.set(quickLinks, { yPercent: -115, opacity: 0 });
        if (menuLabel) gsap.set(menuLabel, { yPercent: -115, opacity: 0 });
        if (closeLabel) gsap.set(closeLabel, { yPercent: 0, opacity: 1 });
        if (closeIcon) gsap.set(closeIcon, { rotation: 0 });
      } else {
        gsap.set(overlay, { display: 'none', pointerEvents: 'none' });
        gsap.set(layers, { yPercent: -100 });
        if (quickLinks.length) gsap.set(quickLinks, { yPercent: 0, opacity: 1 });
        if (menuLabel) gsap.set(menuLabel, { yPercent: 0, opacity: 1 });
        if (closeLabel) gsap.set(closeLabel, { yPercent: 115, opacity: 0 });
        if (closeIcon) gsap.set(closeIcon, { rotation: -90 });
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

      // Pull desktop quick-nav links cleanly upward into their masks
      if (quickLinks.length) {
        tl.to(
          quickLinks,
          {
            yPercent: -115,
            opacity: 0,
            duration: 0.42,
            stagger: 0.032,
            ease: 'power3.inOut',
          },
          0
        );
      }

      // Roll button text MENU ↑ CLOSE × with gentle icon rotation
      if (menuLabel) {
        tl.to(
          menuLabel,
          { yPercent: -115, opacity: 0, duration: 0.42, ease: 'power3.inOut' },
          0
        );
      }
      if (closeLabel) {
        tl.fromTo(
          closeLabel,
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.54, ease: 'expo.out' },
          0.08
        );
      }
      if (closeIcon) {
        tl.fromTo(
          closeIcon,
          { rotation: -90 },
          { rotation: 0, duration: 0.56, ease: 'expo.out' },
          0.08
        );
      }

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

      // Roll button text CLOSE × ↓ MENU
      if (closeLabel) {
        tl.to(
          closeLabel,
          { yPercent: 115, opacity: 0, duration: 0.38, ease: 'power3.inOut' },
          0
        );
      }
      if (closeIcon) {
        tl.to(closeIcon, { rotation: 90, duration: 0.36, ease: 'power2.in' }, 0);
      }
      if (menuLabel) {
        tl.fromTo(
          menuLabel,
          { yPercent: -115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.52, ease: 'expo.out' },
          0.08
        );
      }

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

      // Lower desktop quick-nav links cleanly back into view as the curtains exit
      if (quickLinks.length) {
        tl.fromTo(
          quickLinks,
          { yPercent: -115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.54,
            stagger: 0.036,
            ease: 'expo.out',
          },
          0.62
        );
      }

      tlRef.current = tl;
    } else {
      gsap.set(overlay, { display: 'none', pointerEvents: 'none' });
      gsap.set(layers, { yPercent: -100 });
      if (quickLinks.length) gsap.set(quickLinks, { yPercent: 0, opacity: 1 });
      if (menuLabel) gsap.set(menuLabel, { yPercent: 0, opacity: 1 });
      if (closeLabel) gsap.set(closeLabel, { yPercent: 115, opacity: 0 });
      if (closeIcon) gsap.set(closeIcon, { rotation: -90 });
    }

    return () => {
      tlRef.current?.kill();
      gsap.killTweensOf([...layers, ...items, ...rules, ...extraTargets]);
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
      }, 70);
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

          <nav
            ref={quickNavRef}
            aria-label="Primary navigation"
            aria-hidden={menuOpen}
            className={`hidden items-center gap-6 lg:flex ${menuOpen ? 'pointer-events-none' : ''}`}
          >
            {QUICK_NAV.map((item) => (
              <Magnetic key={item.target} strength={0.2} maxOffset={5}>
                <a
                  href={item.target}
                  tabIndex={menuOpen ? -1 : 0}
                  onClick={(e) => jumpTo(e, item.target)}
                  className="nav-marquee-link relative inline-block overflow-hidden px-1 py-1 font-mono text-[10.5px] tracking-[0.2em] uppercase"
                >
                  <span
                    data-quick-nav-link
                    className="relative inline-grid h-[1.35em] overflow-hidden align-middle will-change-transform"
                  >
                    {/* Resting label reserves exact width so hover never shifts the navbar */}
                    <span className="nav-marquee-static col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap">
                      {item.label}
                    </span>
                    {/* Hover-only continuous marquee (hidden & paused at rest) */}
                    <span
                      aria-hidden="true"
                      className="nav-marquee-overlay col-start-1 row-start-1 flex w-0 min-w-full items-center overflow-hidden"
                    >
                      <span className="nav-marquee-track">
                        {[0, 1].map((dup) => (
                          <span key={dup} className="inline-flex shrink-0 items-center">
                            {[0, 1, 2].map((rep) => (
                              <span key={rep} className="inline-flex items-center whitespace-nowrap">
                                <span>{item.label}</span>
                                <span className="mx-1.5 opacity-60">·</span>
                              </span>
                            ))}
                          </span>
                        ))}
                      </span>
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="nav-marquee-underline absolute inset-x-1 bottom-0 h-px bg-current"
                  />
                </a>
              </Magnetic>
            ))}
          </nav>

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
                className="inline-flex cursor-pointer items-center gap-1.5 py-1 font-mono text-[11px] font-medium tracking-[0.2em] uppercase"
              >
                <span aria-hidden="true">[</span>
                <span className="relative inline-grid h-[1.25em] overflow-hidden align-middle">
                  <span
                    ref={menuLabelRef}
                    data-menu-label
                    className="col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap will-change-transform"
                  >
                    MENU
                  </span>
                  <span
                    ref={closeLabelRef}
                    data-close-label
                    aria-hidden="true"
                    className="col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap opacity-0 will-change-transform"
                  >
                    <span>CLOSE</span>
                    <span ref={closeIconRef} className="inline-block leading-none">
                      ×
                    </span>
                  </span>
                </span>
                <span aria-hidden="true">]</span>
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
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${site.contact?.email || 'sakshamorig123@gmail.com'}`}
                      className="break-all font-mono text-xs text-[#E9E5DD] transition-colors hover:text-[#C46B42]"
                    >
                      {site.contact?.email || 'sakshamorig123@gmail.com'}
                    </a>
                    <EmailCopyButton
                      copied={drawerEmailCopied}
                      onClick={() => handleDrawerCopy(site.contact?.email || 'sakshamorig123@gmail.com')}
                      compact
                    />
                  </div>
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
