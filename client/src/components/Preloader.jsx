import { useEffect, useLayoutEffect, useRef } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { ARCHIVE_EASES, gsap, ScrollTrigger } from '../lib/gsap.js';
import { lockScroll } from '../lib/scrollLock.js';
import StarMark from './StarMark.jsx';

const withTimeout = (promise, ms) =>
  new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, ms);
    Promise.resolve(promise).then(done, done);
  });

const waitForWindowLoad = () => {
  if (typeof window === 'undefined' || document.readyState === 'complete') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.addEventListener('load', resolve, { once: true });
  });
};

const waitForCriticalImages = (onTick) => {
  if (typeof document === 'undefined') return Promise.resolve();
  const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
    if (img.loading === 'lazy') return false;
    const rect = img.getBoundingClientRect();
    return (
      img.getAttribute('fetchpriority') === 'high' ||
      rect.top < (window.innerHeight || 900) * 1.4
    );
  });
  if (!imgs.length) {
    onTick(1);
    return Promise.resolve();
  }

  let loaded = 0;
  const mark = () => {
    loaded += 1;
    onTick(Math.min(1, loaded / imgs.length));
  };

  return Promise.all(
    imgs.map(
      (img) =>
        new Promise((resolve) => {
          const finish = () => {
            mark();
            resolve();
          };
          if (img.complete) {
            if (typeof img.decode === 'function') {
              img.decode().then(finish, finish);
            } else {
              finish();
            }
            return;
          }
          const done = () => {
            img.removeEventListener('load', done);
            img.removeEventListener('error', done);
            if (typeof img.decode === 'function') {
              img.decode().then(finish, finish);
            } else {
              finish();
            }
          };
          img.addEventListener('load', done);
          img.addEventListener('error', done);
        })
    )
  );
};

/**
 * Editorial Digital Archive Preloader.
 * Tracks real readiness across document load, webfonts, critical above-the-fold
 * images, initial archive sync (soft-capped so cold Render wakes never stall the
 * visitor), and double-rAF ScrollTrigger calibration before splitting open.
 */
export default function Preloader({ onReveal, onComplete }) {
  const { site, loading: siteLoading } = useSite();
  const rootRef = useRef(null);
  const topCurtainRef = useRef(null);
  const bottomCurtainRef = useRef(null);
  const seamRef = useRef(null);
  const topMetaRef = useRef(null);
  const phaseRef = useRef(null);
  const counterRef = useRef(null);
  const percentRef = useRef(null);
  const barRef = useRef(null);
  const footerMetaRef = useRef(null);
  const siteWaitResolveRef = useRef(null);

  const cbRef = useRef({ onReveal, onComplete });
  cbRef.current = { onReveal, onComplete };

  // Unblock initial archive sync waiter as soon as SiteContext settles
  useEffect(() => {
    if (!siteLoading && siteWaitResolveRef.current) {
      siteWaitResolveRef.current();
      siteWaitResolveRef.current = null;
    }
  }, [siteLoading]);

  const initialSiteLoadingRef = useRef(siteLoading);

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      let alive = true;
      withTimeout(document.fonts?.ready, 1000).then(() => {
        if (!alive) return;
        ScrollTrigger.refresh();
        cbRef.current.onReveal?.();
        cbRef.current.onComplete?.();
      });
      return () => {
        alive = false;
      };
    }

    const releaseScroll = lockScroll();
    let released = false;
    const unlock = () => {
      if (released) return;
      released = true;
      releaseScroll();
    };

    let disposed = false;
    let exiting = false;
    let rafId = 0;
    let exitTimer = 0;
    let exitTl = null;

    const startedAt = performance.now();
    const minDisplayMs = 820;

    const progressState = {
      dom: 0,
      fonts: 0,
      media: 0,
      sync: 0,
      layout: 0,
      display: 0,
      readyToExit: false,
    };

    const weights = { dom: 20, fonts: 25, media: 30, sync: 15, layout: 10 };

    const setPhaseText = (text) => {
      if (phaseRef.current && phaseRef.current.textContent !== text) {
        phaseRef.current.textContent = text;
      }
    };

    const computeTarget = () =>
      progressState.dom * weights.dom +
      progressState.fonts * weights.fonts +
      progressState.media * weights.media +
      progressState.sync * weights.sync +
      progressState.layout * weights.layout;

    const paint = (val) => {
      const clamped = Math.max(0, Math.min(100, val));
      if (counterRef.current) {
        counterRef.current.textContent = String(Math.round(clamped)).padStart(3, '0');
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${(clamped / 100).toFixed(4)})`;
      }
    };

    const runExit = () => {
      if (disposed || exiting) return;
      exiting = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearTimeout(failsafe);

      paint(100);
      setPhaseText('READY');

      if (rootRef.current) {
        rootRef.current.style.pointerEvents = 'none';
      }

      exitTl = gsap.timeline({
        onComplete: () => {
          if (disposed) return;
          unlock();
          cbRef.current.onReveal?.();
          cbRef.current.onComplete?.();
        },
      });

      exitTl
        .to(seamRef.current, { scaleX: 1, opacity: 1, duration: 0.34, ease: 'power3.out' }, 0.08)
        .to(
          [counterRef.current, percentRef.current],
          { yPercent: -108, opacity: 0, duration: 0.44, ease: 'power3.inOut' },
          0.14
        )
        .to(
          [topMetaRef.current, footerMetaRef.current],
          { y: -12, opacity: 0, duration: 0.34, ease: 'power2.inOut' },
          0.16
        )
        .to(seamRef.current, { opacity: 0, duration: 0.16, ease: 'power2.in' }, 0.42)
        .call(
          () => {
            unlock();
            cbRef.current.onReveal?.();
          },
          [],
          0.46
        )
        .to(
          topCurtainRef.current,
          { yPercent: -100, duration: 0.78, ease: ARCHIVE_EASES.drawer },
          0.46
        )
        .to(
          bottomCurtainRef.current,
          { yPercent: 100, duration: 0.78, ease: ARCHIVE_EASES.drawer },
          0.46
        );
    };

    // Hard failsafe: never strand visitors even if a CDN or API stalls completely
    const failsafe = setTimeout(() => {
      if (disposed || exiting) return;
      ScrollTrigger.refresh();
      runExit();
    }, 5500);

    const tick = () => {
      if (disposed || exiting) return;
      const target = computeTarget();
      const easing = progressState.readyToExit ? 0.16 : 0.11;
      progressState.display += (target - progressState.display) * easing;
      if (Math.abs(target - progressState.display) < 0.08) {
        progressState.display = target;
      }
      paint(progressState.display);

      const elapsed = performance.now() - startedAt;
      if (progressState.readyToExit && progressState.display >= 99.6 && elapsed >= minDisplayMs) {
        paint(100);
        setPhaseText('READY');
        exitTimer = setTimeout(runExit, 120);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const ctx = gsap.context(() => {
      gsap.set(seamRef.current, { scaleX: 0, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set([counterRef.current, percentRef.current], { yPercent: 108, opacity: 0 });
      gsap.fromTo(
        [topMetaRef.current, footerMetaRef.current],
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out' }
      );
    }, rootRef);

    // Reveal the monumental counter once display fonts load (capped at 900ms) so it never flashes fallback sans
    let counterShown = false;
    const showCounter = () => {
      if (disposed || exiting || counterShown) return;
      counterShown = true;
      gsap.to([counterRef.current, percentRef.current], {
        yPercent: 0,
        opacity: 1,
        duration: 0.62,
        stagger: 0.05,
        ease: 'expo.out',
      });
    };
    withTimeout(document.fonts?.load?.('400 120px "Anton"'), 900).then(showCounter);

    rafId = requestAnimationFrame(tick);

    // Run real readiness checks concurrently
    const siteReadyPromise = initialSiteLoadingRef.current
      ? withTimeout(
          new Promise((resolve) => {
            siteWaitResolveRef.current = resolve;
          }),
          2200
        )
      : Promise.resolve();

    setPhaseText('INITIALIZING');

    const domTask = withTimeout(waitForWindowLoad(), 4500).then(() => {
      if (disposed) return;
      progressState.dom = 1;
      if (progressState.fonts < 1) setPhaseText('TYPEFACES');
    });

    const fontsTask = withTimeout(document.fonts?.ready, 3500).then(() => {
      if (disposed) return;
      progressState.fonts = 1;
      if (progressState.media < 1) setPhaseText('VISUAL ASSETS');
    });

    const mediaTask = withTimeout(
      waitForCriticalImages((fraction) => {
        if (disposed) return;
        progressState.media = Math.max(progressState.media, fraction);
      }),
      4000
    ).then(() => {
      if (disposed) return;
      progressState.media = 1;
    });

    const syncTask = siteReadyPromise.then(() => {
      if (disposed) return;
      progressState.sync = 1;
    });

    Promise.all([domTask, fontsTask, mediaTask, syncTask]).then(() => {
      if (disposed) return;
      setPhaseText('CALIBRATING');
      // Double-rAF layout flush + ScrollTrigger measurement before curtain opens
      requestAnimationFrame(() => {
        if (disposed) return;
        requestAnimationFrame(() => {
          if (disposed) return;
          ScrollTrigger.refresh();
          progressState.layout = 1;
          progressState.readyToExit = true;
        });
      });
    });

    return () => {
      disposed = true;
      siteWaitResolveRef.current = null;
      clearTimeout(failsafe);
      clearTimeout(exitTimer);
      if (rafId) cancelAnimationFrame(rafId);
      exitTl?.kill?.();
      unlock();
      ctx.revert();
    };
  }, []);

  const brand = (site.brandName || 'SAKSHAM®').replace(/®$/, '');

  return (
    <div
      ref={rootRef}
      data-preloader
      aria-hidden="true"
      className="fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Dual Split Curtain Panels */}
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 border-b border-[rgba(233,229,221,0.08)] bg-[#090909] will-change-transform"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[rgba(233,229,221,0.08)] bg-[#090909] will-change-transform"
      />

      {/* Horizontal burnt-orange aperture seam expanding right before curtain split */}
      <span
        ref={seamRef}
        className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px -translate-y-1/2 bg-[#C46B42]"
      />

      {/* Content Layer */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-5 py-7 sm:px-8 sm:py-9 md:px-10">
        {/* Top Telemetry Strip */}
        <div
          ref={topMetaRef}
          className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.22em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-[#E9E5DD]">
            <StarMark className="h-3.5 w-3.5 text-[#C46B42]" />
            <span>
              {brand}
              <sup className="ml-0.5 text-[8px] text-[#C46B42]">®</sup>
            </span>
          </span>

          <span className="inline-flex items-center gap-2 text-[#AAA69E]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C46B42]" />
            <span ref={phaseRef}>INITIALIZING</span>
          </span>
        </div>

        {/* Center Monumental Masked Counter */}
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-baseline overflow-hidden px-2 pb-2">
            <span
              ref={counterRef}
              className="font-display block text-[clamp(5.2rem,20vw,15.5rem)] leading-[0.84] tracking-[-0.03em] text-[#E9E5DD] tabular-nums"
            >
              000
            </span>
            <span
              ref={percentRef}
              className="ml-1.5 block font-serif text-[clamp(1.6rem,4.2vw,3.4rem)] italic text-[#C46B42] sm:ml-2.5"
            >
              %
            </span>
          </div>
        </div>

        {/* Bottom Progress Rail */}
        <div ref={footerMetaRef} className="space-y-3.5">
          <div className="flex items-center font-mono text-[9.5px] tracking-[0.22em] text-[#AAA69E] uppercase">
            <span>Loading</span>
          </div>

          <div className="h-px w-full overflow-hidden bg-[rgba(233,229,221,0.12)]">
            <div
              ref={barRef}
              style={{ transform: 'scaleX(0)' }}
              className="h-full w-full origin-left bg-[#C46B42] will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
