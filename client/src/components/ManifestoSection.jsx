import { useEffect, useRef } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { useGSAP } from '../lib/gsap.js';
import { getPointer, isPointerDirectlyOver, subscribeScrollSync } from '../lib/pointerState.js';
import { animateContinuous, prefersReducedMotion } from '../lib/textMotion.js';
import MarqueeSection from './MarqueeSection.jsx';
import TypeReveal from './TypeReveal.jsx';

const SPOTLIGHT_RADIUS = 175;
const LENS_MAGNIFY = 1.06;

const POSTER_ROWS = [
  {
    text: 'THE WEB IS NOT',
    altText: 'THE WEB IS ALIVE',
    typography:
      'font-display text-[clamp(3.1rem,11.6vw,10.5rem)] leading-[0.88] tracking-[-0.015em] uppercase',
    baseInk: 'text-[#090909]',
    revealInk: 'text-[#E9E5DD]',
    align: 'left',
    xFrom: -4.5,
    xTo: 4.5,
    scaleXFrom: 0.975,
    scaleXTo: 1.015,
    origin: '0% 50%',
  },
  {
    text: 'a brochure.',
    altText: 'an experience.',
    typography:
      'font-serif text-[clamp(3.4rem,12.2vw,11rem)] leading-[0.88] italic tracking-[-0.025em]',
    baseInk: 'text-[#E9E5DD]',
    revealInk: 'text-[#C46B42]',
    align: 'right',
    xFrom: 5.5,
    xTo: -5.5,
    origin: '100% 50%',
  },
  {
    text: 'IT IS A LIVING',
    altText: 'BUILT TO MOVE',
    typography:
      'font-display text-[clamp(3rem,11vw,9.8rem)] leading-[0.88] tracking-[-0.01em] uppercase',
    baseInk: 'marquee-outline-dark',
    revealInk: 'text-[#E9E5DD]',
    align: 'center',
    xFrom: -6,
    xTo: 6,
    scaleXFrom: 0.97,
    scaleXTo: 1.02,
    origin: '50% 50%',
  },
  {
    text: 'canvas of motion.',
    altText: 'beyond the screen.',
    typography:
      'font-serif text-[clamp(3.2rem,11.2vw,10.2rem)] leading-[0.9] italic tracking-[-0.02em]',
    baseInk: 'text-[#090909]',
    revealInk: 'text-[#E9E5DD]',
    align: 'left',
    xFrom: 4.5,
    xTo: -4.5,
    origin: '0% 50%',
  },
];

function rowAlignClass(align) {
  if (align === 'right') return 'text-right';
  if (align === 'center') return 'text-center';
  return 'text-left';
}

/**
 * Full-bleed Burnt-Orange Color-Field Manifesto Slab with a cursor-following
 * circular CSS mask revealing contrasting typography locked 1:1 to Lenis scroll.
 */
export default function ManifestoSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const slabRef = useRef(null);
  const posterBlockRef = useRef(null);
  const revealLayerRef = useRef(null);
  const revealContentRef = useRef(null);
  const lensRingRef = useRef(null);
  const baseRowRefs = useRef([]);
  const revealRowRefs = useRef([]);

  const rawStatement =
    site.manifesto?.statement ||
    'The web is not a brochure. It is a living canvas where engineering precision meets visual tension, kinetic rhythm, and unapologetic curiosity.';

  // Drive both base and revealed rows from the exact same ScrollTrigger tween (0.0px delta)
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return undefined;

      const cleanups = [];
      POSTER_ROWS.forEach((row, idx) => {
        const targets = [baseRowRefs.current[idx], revealRowRefs.current[idx]].filter(Boolean);
        if (!targets.length) return;
        const from = { xPercent: row.xFrom, transformOrigin: row.origin };
        const to = { xPercent: row.xTo };
        if (row.scaleXFrom) {
          from.scaleX = row.scaleXFrom;
          to.scaleX = row.scaleXTo;
        }
        cleanups.push(
          animateContinuous(targets, {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            from,
            to,
          })
        );
      });

      return () => cleanups.forEach((fn) => fn());
    },
    { scope: sectionRef }
  );

  // Single ref-driven magnifying lens loop (zero React re-renders, scroll/resize synced)
  useEffect(() => {
    const slab = slabRef.current;
    const posterBlock = posterBlockRef.current;
    const revealLayer = revealLayerRef.current;
    const revealContent = revealContentRef.current;
    const lensRing = lensRingRef.current;
    if (!slab || !posterBlock || !revealLayer || !revealContent) return undefined;

    const state = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      r: 0,
      tr: 0,
      ox: 0,
      oy: 0,
      clientX: 0,
      clientY: 0,
      inside: false,
      raf: 0,
    };

    const syncContentBounds = () => {
      const layerRect = revealLayer.getBoundingClientRect();
      const blockRect = posterBlock.getBoundingClientRect();
      state.ox = blockRect.left - layerRect.left;
      state.oy = blockRect.top - layerRect.top;
      revealContent.style.left = `${state.ox}px`;
      revealContent.style.top = `${state.oy}px`;
      revealContent.style.width = `${blockRect.width}px`;
      return layerRect;
    };

    const writeMask = () => {
      const visible = state.r > 0.4;
      revealLayer.style.setProperty('--spot-x', `${state.x.toFixed(2)}px`);
      revealLayer.style.setProperty('--spot-y', `${state.y.toFixed(2)}px`);
      revealLayer.style.setProperty('--spot-r', `${state.r.toFixed(2)}px`);
      revealLayer.style.visibility = visible ? 'visible' : 'hidden';

      // Subtle convex lens magnification pivoted smoothly around cursor coordinates
      const contentX = state.x - state.ox;
      const contentY = state.y - state.oy;
      revealContent.style.transformOrigin = `${contentX.toFixed(2)}px ${contentY.toFixed(2)}px`;
      revealContent.style.transform = visible ? `scale(${LENS_MAGNIFY})` : 'none';

      if (lensRing) {
        const ringScale = Math.max(0, state.r / SPOTLIGHT_RADIUS);
        lensRing.style.visibility = visible ? 'visible' : 'hidden';
        lensRing.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0) scale(${ringScale.toFixed(4)})`;
      }
    };

    const step = () => {
      state.x += (state.tx - state.x) * 0.14;
      state.y += (state.ty - state.y) * 0.14;
      state.r += (state.tr - state.r) * 0.12;

      const settled =
        Math.abs(state.tx - state.x) < 0.15 &&
        Math.abs(state.ty - state.y) < 0.15 &&
        Math.abs(state.tr - state.r) < 0.2;

      if (settled) {
        state.x = state.tx;
        state.y = state.ty;
        state.r = state.tr;
        writeMask();
        state.raf = 0;
        return;
      }

      writeMask();
      state.raf = requestAnimationFrame(step);
    };

    const ensureLoop = () => {
      if (!state.raf) state.raf = requestAnimationFrame(step);
    };

    const syncFromClientPoint = (snapIfClosed = false) => {
      if (!isPointerDirectlyOver(slab, state.clientX, state.clientY)) {
        state.inside = false;
        state.tr = 0;
        ensureLoop();
        return;
      }

      const layerRect = syncContentBounds();

      const nx = state.clientX - layerRect.left;
      const ny = state.clientY - layerRect.top;

      // Snap lens center on entry so it blooms directly beneath the cursor without jumping
      if (snapIfClosed || state.r < 0.6) {
        state.x = nx;
        state.y = ny;
      }
      state.tx = nx;
      state.ty = ny;
      state.tr = SPOTLIGHT_RADIUS;
      state.inside = true;
      ensureLoop();
    };

    const hideImmediately = () => {
      if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
      state.inside = false;
      state.r = 0;
      state.tr = 0;
      writeMask();
    };

    const onPointerEnter = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (prefersReducedMotion()) {
        hideImmediately();
        return;
      }
      state.clientX = e.clientX;
      state.clientY = e.clientY;
      syncFromClientPoint(state.r < 1);
    };

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (prefersReducedMotion()) {
        hideImmediately();
        return;
      }
      state.clientX = e.clientX;
      state.clientY = e.clientY;
      syncFromClientPoint(false);
    };

    const onPointerLeave = () => {
      state.inside = false;
      state.tr = 0;
      ensureLoop();
    };

    const onScrollOrResize = (p) => {
      if (prefersReducedMotion()) {
        hideImmediately();
        return;
      }
      if (!p.active) {
        if (state.inside || state.r > 0.4) {
          state.inside = false;
          state.tr = 0;
          ensureLoop();
        }
        return;
      }
      state.clientX = p.x;
      state.clientY = p.y;
      const wasOutside = !state.inside && state.r < 0.6;
      const over = isPointerDirectlyOver(slab, p.x, p.y);
      if (!over && wasOutside) return;
      syncFromClientPoint(wasOutside);
    };

    const onBoundsChange = () => {
      syncContentBounds();
      if (state.inside || state.r > 0.4) writeMask();
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onBoundsChange) : null;
    ro?.observe(slab);
    ro?.observe(posterBlock);
    syncContentBounds();

    const unsubscribeSync = subscribeScrollSync(onScrollOrResize);
    slab.addEventListener('pointerenter', onPointerEnter, { passive: true });
    slab.addEventListener('pointermove', onPointerMove, { passive: true });
    slab.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // Check immediately on mount in case pointer is already resting over the manifesto
    const initialPtr = getPointer();
    if (initialPtr.active) onScrollOrResize(initialPtr);

    return () => {
      if (state.raf) cancelAnimationFrame(state.raf);
      ro?.disconnect();
      unsubscribeSync();
      slab.removeEventListener('pointerenter', onPointerEnter);
      slab.removeEventListener('pointermove', onPointerMove);
      slab.removeEventListener('pointerleave', onPointerLeave);
      revealLayer.style.removeProperty('--spot-x');
      revealLayer.style.removeProperty('--spot-y');
      revealLayer.style.removeProperty('--spot-r');
      revealLayer.style.removeProperty('visibility');
      revealContent.style.removeProperty('left');
      revealContent.style.removeProperty('top');
      revealContent.style.removeProperty('width');
      revealContent.style.removeProperty('transform-origin');
      revealContent.style.removeProperty('transform');
      if (lensRing) {
        lensRing.style.removeProperty('visibility');
        lensRing.style.removeProperty('transform');
      }
    };
  }, []);

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#090909] text-[#E9E5DD]"
    >
      {/* Full-bleed flat Burnt-Orange Poster Slab */}
      <div
        ref={slabRef}
        className="relative overflow-hidden bg-[#C46B42] py-20 text-[#090909] sm:py-28 lg:py-36"
      >
        <div className="mb-10 flex items-center justify-between px-4 font-mono text-[10.5px] font-semibold tracking-[0.2em] uppercase sm:px-8">
          <TypeReveal
            as="span"
            variant="clip"
            contentKey={site.manifesto?.eyebrow || '02 / MANIFESTO'}
            options={{ mode: 'scrub', direction: 'left', start: 'top 94%', end: 'top 62%', scrub: 0.4 }}
          >
            {site.manifesto?.eyebrow || '02 / MANIFESTO'}
          </TypeReveal>
          <TypeReveal
            as="span"
            variant="clip"
            options={{ mode: 'scrub', direction: 'right', start: 'top 94%', end: 'top 62%', scrub: 0.4 }}
          >
            NOT A TEMPLATE.
          </TypeReveal>
        </div>

        <h2 className="sr-only">{rawStatement}</h2>

        {/* Base manifesto poster rows locked to the exact same scroll progress */}
        <div ref={posterBlockRef} className="relative w-full select-none px-4 sm:px-8">
          {/* Layer 1 — Default */}
          <div aria-hidden="true" className="space-y-1 sm:space-y-2">
            {POSTER_ROWS.map((row, idx) => (
              <div
                key={`base-${row.text}`}
                ref={(el) => {
                  baseRowRefs.current[idx] = el;
                }}
                className={`whitespace-nowrap ${rowAlignClass(row.align)} ${row.typography} ${row.baseInk}`}
              >
                {row.text}
              </div>
            ))}
          </div>
        </div>

        {/* Layer 2 — Alternate manifesto copy revealed across the full slab inside the circular lens */}
        <div
          ref={revealLayerRef}
          aria-hidden="true"
          className="manifesto-spotlight-layer pointer-events-none absolute inset-0 z-20 select-none"
        >
          <div
            ref={revealContentRef}
            className="absolute left-0 top-0 space-y-1 px-4 will-change-transform sm:space-y-2 sm:px-8"
          >
            {POSTER_ROWS.map((row, idx) => (
              <div
                key={`reveal-${row.altText}`}
                ref={(el) => {
                  revealRowRefs.current[idx] = el;
                }}
                className={`whitespace-nowrap ${rowAlignClass(row.align)} ${row.typography} ${row.revealInk}`}
              >
                {row.altText}
              </div>
            ))}
          </div>
        </div>

        {/* Unmasked subtle concentric lens hairline ring (zero glow, no heavy glass) */}
        <span ref={lensRingRef} aria-hidden="true" className="manifesto-lens-ring z-30" />

        <div className="px-4 sm:px-8">
          <TypeReveal
            as="p"
            variant="line"
            contentKey={rawStatement}
            options={{
              mode: 'scrub',
              start: 'top 94%',
              end: 'top 54%',
              scrub: 0.45,
              yPercent: 98,
              fromOpacity: 0.06,
            }}
            className="ml-auto mt-14 max-w-md border-l-2 border-[#090909] pl-5 font-sans text-sm leading-[1.6] font-medium text-[#090909] sm:text-[15px]"
          >
            {rawStatement}
          </TypeReveal>
        </div>
      </div>

      {/* Velocity-distorted marquee leading directly into Selected Projects */}
      <MarqueeSection text={site.manifesto?.marqueeText || "IF IT WORKS, IT'S ARCHITECTURE"} />
    </section>
  );
}
