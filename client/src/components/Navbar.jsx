import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { usePageTransition } from '../context/NavigationContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { ARCHIVE_EASES, gsap } from '../lib/gsap.js';
import { getPointer, isPointerDirectlyOver } from '../lib/pointerState.js';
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

function getEntryEdge(e, el) {
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  const dTop = Math.max(0, y);
  const dBottom = Math.max(0, r.height - y);
  const sideThreshold = Math.min(r.height * 0.65, 56);
  if (x < sideThreshold && x <= dTop && x <= dBottom) return 'left';
  if (r.width - x < sideThreshold && r.width - x <= dTop && r.width - x <= dBottom) return 'right';
  return dTop <= dBottom ? 'top' : 'bottom';
}

function edgeOffsets(edge) {
  if (edge === 'top') return { xPercent: 0, yPercent: -101 };
  if (edge === 'left') return { xPercent: -101, yPercent: 0 };
  if (edge === 'right') return { xPercent: 101, yPercent: 0 };
  return { xPercent: 0, yPercent: 101 };
}

function DrawerMarqueeLink({ item, menuOpen, onSelect }) {
  const linkRef = useRef(null);
  const curtainRef = useRef(null);
  const innerRef = useRef(null);
  const hoverTlRef = useRef(null);
  const activeRef = useRef(false);
  const [active, setActive] = useState(false);

  const killHover = useCallback(() => {
    hoverTlRef.current?.kill();
    hoverTlRef.current = null;
  }, []);

  // Reset marquee curtain cleanly whenever the fullscreen drawer closes
  useEffect(() => {
    if (menuOpen) return;
    killHover();
    activeRef.current = false;
    setActive(false);
    if (curtainRef.current) gsap.set(curtainRef.current, { xPercent: 0, yPercent: 101, autoAlpha: 0 });
    if (innerRef.current) gsap.set(innerRef.current, { xPercent: 0, yPercent: -101 });
  }, [menuOpen, killHover]);

  useEffect(() => () => killHover(), [killHover]);

  const animateIn = useCallback(
    (edge) => {
      const curtain = curtainRef.current;
      const inner = innerRef.current;
      if (!curtain || !inner) return;
      killHover();
      activeRef.current = true;
      setActive(true);

      if (prefersReducedMotion()) {
        gsap.set(curtain, { xPercent: 0, yPercent: 0, autoAlpha: 1 });
        gsap.set(inner, { xPercent: 0, yPercent: 0 });
        return;
      }

      const start = edgeOffsets(edge);
      const tl = gsap.timeline();
      tl.set(curtain, { autoAlpha: 1, xPercent: start.xPercent, yPercent: start.yPercent })
        .set(inner, { xPercent: -start.xPercent, yPercent: -start.yPercent })
        .to(
          [curtain, inner],
          {
            xPercent: 0,
            yPercent: 0,
            duration: 0.52,
            ease: ARCHIVE_EASES.editorial,
          },
          0
        );
      hoverTlRef.current = tl;
    },
    [killHover]
  );

  const animateOut = useCallback(
    (edge) => {
      const curtain = curtainRef.current;
      const inner = innerRef.current;
      if (!curtain || !inner) return;
      killHover();

      if (prefersReducedMotion()) {
        activeRef.current = false;
        setActive(false);
        gsap.set(curtain, { autoAlpha: 0 });
        return;
      }

      const end = edgeOffsets(edge);
      activeRef.current = false;
      const tl = gsap.timeline({
        onComplete: () => {
          setActive(false);
          gsap.set(curtain, { autoAlpha: 0 });
        },
      });
      tl.to(
        curtain,
        {
          xPercent: end.xPercent,
          yPercent: end.yPercent,
          duration: 0.44,
          ease: 'power3.inOut',
        },
        0
      ).to(
        inner,
        {
          xPercent: -end.xPercent,
          yPercent: -end.yPercent,
          duration: 0.44,
          ease: 'power3.inOut',
        },
        0
      );
      hoverTlRef.current = tl;
    },
    [killHover]
  );

  // Sync direction-aware marquee when scrolling inside the fullscreen drawer under a stationary mouse
  useEffect(() => {
    if (!menuOpen) return undefined;
    const el = linkRef.current;
    const scroller = el?.closest('[data-lenis-prevent]');
    if (!el || !scroller) return undefined;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = getPointer();
        if (!p.active) return;
        const over = isPointerDirectlyOver(el, p.x, p.y);
        if (over && !activeRef.current) {
          animateIn(getEntryEdge({ clientX: p.x, clientY: p.y }, el));
        } else if (!over && activeRef.current) {
          animateOut(getEntryEdge({ clientX: p.x, clientY: p.y }, el));
        }
      });
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [menuOpen, animateIn, animateOut]);

  return (
    <a
      ref={linkRef}
      href={item.target}
      onClick={(e) => onSelect(e, item.target)}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse' || !linkRef.current) return;
        animateIn(getEntryEdge(e, linkRef.current));
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse' || !linkRef.current) return;
        animateOut(getEntryEdge(e, linkRef.current));
      }}
      onFocus={() => animateIn('bottom')}
      onBlur={() => animateOut('top')}
      data-drawer-item
      data-marquee-active={active ? 'true' : 'false'}
      data-cursor-label="ENTER"
      className="drawer-marquee-row group relative block overflow-hidden py-1.5 sm:py-2"
    >
      {/* Resting drawer row content */}
      <div className="relative z-10 flex items-baseline justify-between gap-4 px-1">
        <span className="flex items-baseline gap-4 sm:gap-7">
          <span className="font-mono text-xs tracking-[0.14em] text-[#C46B42]">
            {item.num}
          </span>
          <span className="font-display text-[clamp(2rem,5.2vw,4.35rem)] leading-[0.98] tracking-[0.005em] text-[#E9E5DD] uppercase">
            {item.label}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="font-serif text-2xl italic text-[#77736D]"
        >
          ↗
        </span>
      </div>

      {/* Direction-aware terracotta background + counter-sliding infinite marquee */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        style={{ visibility: 'hidden', opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden bg-[#C46B42] text-[#090909] will-change-transform"
      >
        <div
          ref={innerRef}
          className="flex h-full w-full items-center overflow-hidden will-change-transform"
        >
          <div className="drawer-marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {[0, 1, 2, 3].map((rep) => (
                  <span
                    key={rep}
                    className="inline-flex shrink-0 items-baseline gap-4 px-5 sm:gap-6 sm:px-7"
                  >
                    <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#090909]/75">
                      {item.num}
                    </span>
                    <span className="font-display text-[clamp(2rem,5.2vw,4.35rem)] leading-[0.98] tracking-[0.005em] uppercase">
                      {item.label}
                    </span>
                    <span className="font-serif text-2xl italic text-[#090909]/80">
                      ↗
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </a>
  );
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
            className={`hidden items-center gap-7 lg:flex ${menuOpen ? 'pointer-events-none' : ''}`}
          >
            {QUICK_NAV.map((item) => (
              <Magnetic key={item.target} strength={0.2} maxOffset={5}>
                <a
                  href={item.target}
                  tabIndex={menuOpen ? -1 : 0}
                  onClick={(e) => jumpTo(e, item.target)}
                  className="group relative inline-block overflow-hidden py-1 font-mono text-[10.5px] tracking-[0.2em] uppercase"
                >
                  <span
                    data-quick-nav-link
                    className="inline-block will-change-transform"
                  >
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100"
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
                      <DrawerMarqueeLink item={item} menuOpen={menuOpen} onSelect={jumpTo} />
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
