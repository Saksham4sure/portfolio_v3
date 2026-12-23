import Lenis from 'lenis';
import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { getDragOwner } from '../lib/selectionRegistry.js';

const LenisContext = createContext({
  getLenis: () => null,
  scrollTo: () => {},
});

const MAX_RUBBER_PULL = 72;
const RUBBER_RESISTANCE = 0.4;

function rubberBandCurve(pull) {
  if (pull <= 0) return 0;
  return (pull * RUBBER_RESISTANCE * MAX_RUBBER_PULL) / (MAX_RUBBER_PULL + pull * RUBBER_RESISTANCE);
}

export function LenisProvider({ children }) {
  const lenisRef = useRef(null);
  const resetRubberRef = useRef(() => {});

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      duration: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true, force: true });
    lenis.on('scroll', ScrollTrigger.update);

    const rubberEl = document.querySelector('[data-scroll-rubber-content="true"]');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rawPull = 0;
    let rubberOffset = 0;
    let rubberVel = 0;
    let isTouchPulling = false;
    let isWheelPulling = false;
    let wheelTimer = 0;
    let lastTouchY = null;
    let activeTouchId = null;
    let wasAtLimit = false;
    let lastScrollPos = lenis.actualScroll || 0;

    const applyRubberTransform = (offset) => {
      if (!rubberEl) return;
      if (offset <= 0.05) {
        if (rubberEl.style.transform) {
          rubberEl.style.transform = '';
          rubberEl.style.willChange = '';
        }
      } else {
        rubberEl.style.willChange = 'transform';
        rubberEl.style.transform = `translate3d(0, ${(-offset).toFixed(2)}px, 0)`;
      }
    };

    resetRubberRef.current = () => {
      rawPull = 0;
      isTouchPulling = false;
      isWheelPulling = false;
      if (wheelTimer) {
        clearTimeout(wheelTimer);
        wheelTimer = 0;
      }
    };

    const getScrollLimit = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const canRubberBand = () =>
      !reducedMotionQuery.matches &&
      Boolean(rubberEl) &&
      !lenis.isStopped &&
      document.body.style.overflow !== 'hidden' &&
      !getDragOwner() &&
      getScrollLimit() > 20;

    // Keep ScrollTrigger and Lenis synced via a single debounced refresh
    let refreshTimer = 0;
    let lastDocHeight = document.documentElement.scrollHeight;
    const scheduleScrollSync = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        refreshTimer = 0;
        lenis.resize();
        ScrollTrigger.refresh();
      }, 150);
    };

    const ro =
      typeof ResizeObserver !== 'undefined' && rubberEl
        ? new ResizeObserver(() => {
            const nextHeight = document.documentElement.scrollHeight;
            if (Math.abs(nextHeight - lastDocHeight) > 1) {
              lastDocHeight = nextHeight;
              scheduleScrollSync();
            }
          })
        : null;
    if (ro && rubberEl) ro.observe(rubberEl);

    document.fonts?.ready?.then(scheduleScrollSync);

    const onWindowLoad = () => scheduleScrollSync();
    if (document.readyState !== 'complete') {
      window.addEventListener('load', onWindowLoad, { once: true });
    }

    const onVirtualScroll = ({ deltaY, event }) => {
      if (!canRubberBand()) return;
      if (event.type.includes('touch')) return;
      if (event.target instanceof Element && event.target.closest('[data-lenis-prevent], [role="dialog"]')) {
        return;
      }

      const limit = getScrollLimit();
      const atLimit = lenis.animatedScroll >= limit - 2 || lenis.actualScroll >= limit - 2;
      if (atLimit && deltaY > 0) {
        isWheelPulling = true;
        rawPull = Math.min(800, rawPull + deltaY * 0.7);
        if (wheelTimer) clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => {
          wheelTimer = 0;
          isWheelPulling = false;
          rawPull = 0;
        }, 110);
      } else if (rawPull > 0 && deltaY < 0) {
        rawPull = Math.max(0, rawPull + deltaY * 0.9);
        if (rawPull === 0) {
          isWheelPulling = false;
          if (wheelTimer) {
            clearTimeout(wheelTimer);
            wheelTimer = 0;
          }
        }
      }
    };

    const onTouchStart = (e) => {
      if (getDragOwner()) {
        isTouchPulling = false;
        activeTouchId = null;
        lastTouchY = null;
        return;
      }
      if (e.touches.length !== 1) {
        isTouchPulling = false;
        activeTouchId = null;
        lastTouchY = null;
        return;
      }
      if (e.target instanceof Element && e.target.closest('[data-lenis-prevent], [role="dialog"]')) {
        activeTouchId = null;
        lastTouchY = null;
        return;
      }
      const t = e.touches[0];
      activeTouchId = t.identifier;
      lastTouchY = t.clientY;
      isTouchPulling = false;
    };

    const onTouchMove = (e) => {
      if (!canRubberBand()) return;
      if (activeTouchId === null) return;
      let touch = null;
      for (let i = 0; i < e.touches.length; i += 1) {
        if (e.touches[i].identifier === activeTouchId) {
          touch = e.touches[i];
          break;
        }
      }
      if (!touch || lastTouchY === null) return;

      const dy = lastTouchY - touch.clientY;
      lastTouchY = touch.clientY;

      const limit = getScrollLimit();
      const atLimit = lenis.actualScroll >= limit - 2;

      if (isTouchPulling) {
        if (e.cancelable) e.preventDefault();
        rawPull = Math.max(0, Math.min(800, rawPull + dy));
        if (rawPull === 0) {
          isTouchPulling = false;
        }
      } else if (atLimit && dy > 0) {
        isTouchPulling = true;
        if (e.cancelable) e.preventDefault();
        rawPull = Math.min(800, rawPull + dy);
      }
    };

    const onTouchEnd = () => {
      if (isTouchPulling) {
        isTouchPulling = false;
        rawPull = 0;
      }
      activeTouchId = null;
      lastTouchY = null;
    };

    lenis.on('virtual-scroll', onVirtualScroll);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    const onTick = (time, deltaTime) => {
      const dt = Math.min(Math.max((deltaTime || 16.67) / 1000, 0.001), 0.04);

      lenis.raf(time * 1000);

      if (!canRubberBand()) {
        if (rubberOffset !== 0 || rawPull !== 0) {
          rawPull = 0;
          rubberOffset = 0;
          rubberVel = 0;
          applyRubberTransform(0);
        }
        lastScrollPos = lenis.actualScroll;
        const limit = getScrollLimit();
        wasAtLimit = limit > 0 && lenis.actualScroll >= limit - 1.5;
        return;
      }

      const limit = getScrollLimit();
      const currScroll = lenis.actualScroll;
      const atLimit = limit > 0 && currScroll >= limit - 1.5;

      // Convert fast scroll-end arrival momentum into a gentle, cushioned catch-and-rebound
      const scrollSpeedPxPerSec = (currScroll - lastScrollPos) / dt;
      if (atLimit && !wasAtLimit && scrollSpeedPxPerSec > 200 && !isTouchPulling) {
        const impulse = Math.min(280, scrollSpeedPxPerSec * 0.14);
        rubberVel = Math.max(rubberVel, impulse);
      }
      lastScrollPos = currScroll;
      wasAtLimit = atLimit;

      if (!atLimit && !isTouchPulling) {
        rawPull = 0;
      }

      if (isTouchPulling) {
        const target = rubberBandCurve(rawPull);
        const trackAlpha = 1 - Math.exp(-18 * dt);
        rubberOffset += (target - rubberOffset) * trackAlpha;
        rubberVel = 0;
        applyRubberTransform(rubberOffset);
      } else if (isWheelPulling && rawPull > 0) {
        const target = rubberBandCurve(rawPull);
        const trackAlpha = 1 - Math.exp(-11 * dt);
        const prev = rubberOffset;
        rubberOffset += (target - rubberOffset) * trackAlpha;
        rubberVel = (rubberOffset - prev) / dt;
        applyRubberTransform(rubberOffset);
      } else if (rubberOffset > 0.05 || Math.abs(rubberVel) > 0.35) {
        // Critically-damped smooth ease rebound (zero snappy oscillation)
        const stiffness = 135;
        const damping = 23.5;
        const force = -stiffness * rubberOffset - damping * rubberVel;
        rubberVel += force * dt;
        rubberOffset += rubberVel * dt;
        if (rubberOffset <= 0) {
          rubberOffset = 0;
          if (rubberVel < 0) rubberVel = 0;
        }
        applyRubberTransform(rubberOffset);
      } else if (rubberOffset !== 0) {
        rubberOffset = 0;
        rubberVel = 0;
        applyRubberTransform(0);
      }
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      if (wheelTimer) clearTimeout(wheelTimer);
      ro?.disconnect();
      window.removeEventListener('load', onWindowLoad);
      lenis.off('virtual-scroll', onVirtualScroll);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      gsap.ticker.remove(onTick);
      applyRubberTransform(0);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target, options = {}) => {
    resetRubberRef.current();
    const lenis = lenisRef.current;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (lenis) {
      const offset = options.offset ?? -72;
      let distance = Math.max(window.innerHeight * 0.8, 700);
      if (typeof target === 'number') {
        distance = Math.abs(target - lenis.actualScroll);
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) {
          const targetTop = el.getBoundingClientRect().top + window.scrollY + offset;
          distance = Math.abs(targetTop - lenis.actualScroll);
        }
      } else if (target instanceof Element) {
        const targetTop = target.getBoundingClientRect().top + window.scrollY + offset;
        distance = Math.abs(targetTop - lenis.actualScroll);
      }

      // Smooth, slightly unhurried S-curve ease scaled gently by scroll distance
      const duration = Math.min(2.2, Math.max(1.15, 0.95 + distance / 4600));
      const easing = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      lenis.scrollTo(target, {
        offset: -72,
        ...(reduced ? { immediate: true } : { duration, easing }),
        ...options,
      });
    } else if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  }, []);

  const getLenis = useCallback(() => lenisRef.current, []);

  return (
    <LenisContext.Provider value={{ getLenis, scrollTo }}>
      {children}
    </LenisContext.Provider>
  );
}

export function useLenis() {
  return useContext(LenisContext);
}
