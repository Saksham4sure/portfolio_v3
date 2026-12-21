import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import StarMark from '../components/StarMark.jsx';
import { useLenis } from './LenisContext.jsx';

const NavigationContext = createContext({
  navigateWithTransition: () => {},
  isTransitioning: false,
});

function labelForPath(path) {
  if (!path || path === '/') return 'ARCHIVE // 00';
  if (path.startsWith('/projects/')) {
    const slug = path.replace('/projects/', '').split('?')[0].replace(/-/g, ' ');
    return `ENTRY // ${slug.toUpperCase().slice(0, 28)}`;
  }
  if (path.startsWith('/admin')) return 'ADMIN // WORKSPACE';
  return 'ARCHIVE // INDEX';
}

export function NavigationProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { getLenis } = useLenis();
  const curtainRef = useRef(null);
  const labelRef = useRef(null);
  const ruleRef = useRef(null);
  const busyRef = useRef(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const navigateWithTransition = useCallback(
    (to, options = {}) => {
      const targetPath = typeof to === 'string' ? to : to?.pathname || '/';
      const currentFull = `${location.pathname}${location.search}`;
      if (targetPath === currentFull && !options.force) return;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const curtain = curtainRef.current;
      if (reduced || !curtain || busyRef.current) {
        navigate(to, options);
        return;
      }

      busyRef.current = true;
      setIsTransitioning(true);

      const labelEl = labelRef.current;
      const ruleEl = ruleRef.current;
      if (labelEl) {
        labelEl.textContent = options.label || labelForPath(targetPath);
      }

      const tl = gsap.timeline({
        onComplete: () => {
          busyRef.current = false;
          setIsTransitioning(false);
          gsap.set(curtain, { display: 'none', clipPath: 'inset(100% 0% 0% 0%)' });
        },
      });

      gsap.set(curtain, {
        display: 'flex',
        clipPath: 'inset(100% 0% 0% 0%)',
      });
      if (ruleEl) gsap.set(ruleEl, { scaleX: 0, transformOrigin: '0% 50%' });
      if (labelEl) gsap.set(labelEl, { y: 18, opacity: 0 });

      tl.to(curtain, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.42,
        ease: 'expo.inOut',
      })
        .to(ruleEl, { scaleX: 1, duration: 0.28, ease: 'power3.out' }, 0.16)
        .to(labelEl, { y: 0, opacity: 1, duration: 0.26, ease: 'power3.out' }, 0.18)
        .call(() => {
          navigate(to, options);
          const lenis = getLenis();
          if (lenis && !options.state?.scrollTo) {
            lenis.scrollTo(0, { immediate: true, force: true });
          } else if (!options.state?.scrollTo) {
            window.scrollTo(0, 0);
          }
        })
        .to({}, { duration: 0.14 })
        .to(labelEl, { y: -16, opacity: 0, duration: 0.2, ease: 'power2.in' })
        .to(curtain, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.46,
          ease: 'expo.inOut',
          onStart: () => {
            requestAnimationFrame(() => {
              getLenis()?.resize();
              ScrollTrigger.refresh();
            });
          },
        });
    },
    [location.pathname, location.search, navigate, getLenis]
  );

  // Clean refresh on route change via browser back/forward
  useEffect(() => {
    const timer = setTimeout(() => {
      getLenis()?.resize();
      ScrollTrigger.refresh();
    }, 120);
    return () => clearTimeout(timer);
  }, [location.pathname, getLenis]);

  return (
    <NavigationContext.Provider value={{ navigateWithTransition, isTransitioning }}>
      {children}
      <div
        ref={curtainRef}
        aria-hidden="true"
        style={{ display: 'none', clipPath: 'inset(100% 0% 0% 0%)' }}
        className="pointer-events-none fixed inset-0 z-[9500] flex-col items-center justify-center bg-[#090909]"
      >
        <div className="flex flex-col items-center gap-4 px-6 text-center">
          <StarMark className="h-5 w-5 text-[#C46B42]" />
          <div className="h-px w-24 overflow-hidden bg-[#E9E5DD]/15">
            <div ref={ruleRef} className="h-full w-full bg-[#C46B42]" />
          </div>
          <p
            ref={labelRef}
            className="font-mono text-[11px] tracking-[0.26em] text-[#E9E5DD] uppercase sm:text-xs"
          >
            ARCHIVE // 00
          </p>
        </div>
      </div>
    </NavigationContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(NavigationContext);
}
