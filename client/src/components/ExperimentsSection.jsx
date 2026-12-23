import { useEffect, useRef, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { isPointerDirectlyOver, subscribeScrollSync } from '../lib/pointerState.js';
import TypeReveal from './TypeReveal.jsx';

function measureTracked(ctx, text, tracking) {
  const chars = Array.from(text);
  if (chars.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < chars.length; i += 1) {
    total += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) total += tracking;
  }
  return total;
}

function fillTracked(ctx, text, centerX, y, tracking) {
  const chars = Array.from(text);
  if (chars.length === 0) return;
  const total = measureTracked(ctx, text, tracking);
  let cursor = centerX - total * 0.5;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + tracking;
  }
}

function ParticleCanvas({ phrase, chaos }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const chaosRef = useRef(chaos);

  useEffect(() => {
    chaosRef.current = chaos;
  }, [chaos]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let chalk = [];
    let accent = [];
    let all = [];
    let dirty = true;
    let settled = true;
    const ptr = { x: -9999, y: -9999, active: false };

    const build = (force = false) => {
      const r = wrap.getBoundingClientRect();
      const nextW = Math.max(280, Math.round(r.width));
      const nextH = Math.max(160, Math.round(r.height));
      const rawDpr = window.devicePixelRatio || 1;
      const nextDpr = Math.min(2, Math.max(1, Math.ceil(rawDpr)));
      if (!force && nextW === width && nextH === height && nextDpr === dpr) return;

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Always sample from a 2x offscreen canvas for crisp, artifact-free glyph detection
      const sampleScale = 2;
      const off = document.createElement('canvas');
      off.width = width * sampleScale;
      off.height = height * sampleScale;
      const octx = off.getContext('2d');
      octx.scale(sampleScale, sampleScale);
      octx.fillStyle = '#000';
      octx.fillRect(0, 0, width, height);

      const words = phrase.trim().split(/\s+/).filter(Boolean);
      const mid = Math.ceil(words.length / 2);
      const lines =
        words.length > 2
          ? [words.slice(0, mid).join(' ').toUpperCase(), words.slice(mid).join(' ').toUpperCase()]
          : [phrase.toUpperCase()];

      const trackingFactor = 0.035;
      const lineFactor = 1.12;
      const probeSize = 100;
      octx.font = `400 ${probeSize}px "Anton", "Barlow Condensed", sans-serif`;
      const probeTracking = probeSize * trackingFactor;
      const maxProbeW = Math.max(...lines.map((line) => measureTracked(octx, line, probeTracking)), 1);

      const maxBlockW = width * (width < 640 ? 0.92 : 0.86);
      const maxBlockH = height * 0.68;
      const fitW = (maxBlockW / maxProbeW) * probeSize;
      const fitH = maxBlockH / Math.max(lines.length * lineFactor, 1);
      const fontSize = Math.max(24, Math.min(fitW, fitH, height * 0.30));
      const tracking = fontSize * trackingFactor;
      const lineHeight = fontSize * lineFactor;

      octx.fillStyle = '#fff';
      octx.textBaseline = 'alphabetic';
      octx.font = `400 ${fontSize}px "Anton", "Barlow Condensed", sans-serif`;

      // Measure actual cap ascent/descent so all-caps glyphs are visually centered
      const sampleMetrics = octx.measureText(lines[0] || 'A');
      const ascent = sampleMetrics.actualBoundingBoxAscent || fontSize * 0.78;
      const descent = sampleMetrics.actualBoundingBoxDescent || 0;
      const blockH = (lines.length - 1) * lineHeight + ascent + descent;
      const firstBaseline = (height - blockH) * 0.5 + ascent;

      lines.forEach((line, i) => {
        fillTracked(octx, line, width * 0.5, firstBaseline + i * lineHeight, tracking);
      });

      // Consistent ~18-20 vertical dots per glyph on every viewport (320px to 4K)
      const offW = off.width;
      const offH = off.height;
      const targetRows = 20;
      const stepPx = Math.max(4, Math.round((fontSize * sampleScale) / targetRows));
      const stepCss = stepPx / sampleScale;
      const dotSize = Math.max(1, Math.round(stepCss * 0.56 * dpr)) / dpr;
      const accentSize = Math.max(dotSize, Math.round(stepCss * 0.64 * dpr) / dpr);

      const data = octx.getImageData(0, 0, offW, offH).data;
      const nextChalk = [];
      const nextAccent = [];
      const nextAll = [];

      // Higher threshold trims anti-aliased edge fringes for clean baselines & counters
      for (let y = 0; y < offH; y += stepPx) {
        for (let x = 0; x < offW; x += stepPx) {
          if (data[(y * offW + x) * 4] > 165) {
            const isAccent = Math.random() < 0.14;
            const px = Math.round((x / sampleScale) * dpr) / dpr;
            const py = Math.round((y / sampleScale) * dpr) / dpr;
            const p = {
              ox: px,
              oy: py,
              x: px,
              y: py,
              vx: 0,
              vy: 0,
              size: isAccent ? accentSize : dotSize,
              accent: isAccent,
            };
            nextAll.push(p);
            if (isAccent) nextAccent.push(p);
            else nextChalk.push(p);
          }
        }
      }

      chalk = nextChalk;
      accent = nextAccent;
      all = nextAll;
      dirty = true;
      settled = true;
    };

    const drawBatch = (list, color, snap) => {
      ctx.fillStyle = color;
      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];
        const half = p.size * 0.5;
        const dx = snap ? p.ox - half : p.x - half;
        const dy = snap ? p.oy - half : p.y - half;
        ctx.fillRect(dx, dy, p.size, p.size);
      }
    };

    const stepAndDraw = () => {
      const currentChaos = chaosRef.current;
      const isNarrow = width < 640;
      const baseRad = isNarrow ? Math.max(64, width * 0.18) : 110;
      const chaosRad = isNarrow ? Math.max(48, width * 0.14) : 110;
      const rad = baseRad + currentChaos * chaosRad;
      const f = (isNarrow ? 5 : 7) + currentChaos * (isNarrow ? 9 : 14);

      let moving = false;
      if (!reduced && (ptr.active || !settled)) {
        for (let i = 0; i < all.length; i += 1) {
          const p = all[i];
          if (ptr.active) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < rad && dist > 0.1) {
              const s = (1 - dist / rad) * f;
              p.vx += (dx / dist) * s;
              p.vy += (dy / dist) * s;
            }
          }
          p.vx += (p.ox - p.x) * 0.09;
          p.vy += (p.oy - p.y) * 0.09;
          p.vx *= 0.8;
          p.vy *= 0.8;
          p.x += p.vx;
          p.y += p.vy;

          if (
            Math.abs(p.ox - p.x) > 0.05 ||
            Math.abs(p.oy - p.y) > 0.05 ||
            Math.abs(p.vx) > 0.05 ||
            Math.abs(p.vy) > 0.05
          ) {
            moving = true;
          } else {
            p.x = p.ox;
            p.y = p.oy;
            p.vx = 0;
            p.vy = 0;
          }
        }
        settled = !moving && !ptr.active;
        dirty = true;
      }

      if (!dirty) return;
      ctx.fillStyle = '#090909';
      ctx.fillRect(0, 0, width, height);
      drawBatch(chalk, '#E9E5DD', settled);
      drawBatch(accent, '#C46B42', settled);
      dirty = false;
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      rafId = 0;
      if (!visible || document.hidden) return;
      stepAndDraw();
      if (!reduced && (ptr.active || !settled)) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!rafId && visible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    build(true);
    stepAndDraw();

    let disposed = false;
    document.fonts?.ready?.then(() => {
      if (disposed) return;
      build(true);
      stepAndDraw();
    });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            build(false);
            stepAndDraw();
          })
        : null;
    ro?.observe(wrap);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => {
            visible = entries.some((x) => x.isIntersecting);
            if (visible && (dirty || ptr.active || !settled)) ensureLoop();
            else if (!visible) stopLoop();
          })
        : null;
    io?.observe(wrap);

    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.active = true;
      settled = false;
      ensureLoop();
    };
    const onLeave = () => {
      ptr.active = false;
      ensureLoop();
    };

    const unsubscribeSync = subscribeScrollSync((p) => {
      if (!p.active || !isPointerDirectlyOver(wrap, p.x, p.y)) {
        if (ptr.active) {
          ptr.active = false;
          ensureLoop();
        }
        return;
      }
      const r = wrap.getBoundingClientRect();
      ptr.x = p.x - r.left;
      ptr.y = p.y - r.top;
      ptr.active = true;
      settled = false;
      ensureLoop();
    });

    wrap.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerdown', onMove, { passive: true });
    wrap.addEventListener('pointerup', onLeave, { passive: true });
    wrap.addEventListener('pointercancel', onLeave, { passive: true });
    wrap.addEventListener('pointerleave', onLeave);

    return () => {
      disposed = true;
      stopLoop();
      unsubscribeSync();
      ro?.disconnect();
      io?.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerdown', onMove);
      wrap.removeEventListener('pointerup', onLeave);
      wrap.removeEventListener('pointercancel', onLeave);
      wrap.removeEventListener('pointerleave', onLeave);
    };
  }, [phrase]);

  return (
    <div ref={wrapRef} data-cursor-label="SCATTER" className="absolute inset-0">
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />
    </div>
  );
}

/**
 * Unboxed Full-Bleed Particle Typography Lab.
 */
export default function ExperimentsSection() {
  const { site } = useSite();
  const [force, setForce] = useState(0.55);

  const phrase = site.experiments?.promptPhrase || 'PROMPT ENGINEERING IS ENGINEERING.';

  return (
    <section
      id="experiments"
      className="relative flex w-full flex-col overflow-hidden bg-[#090909] pt-16 text-[#E9E5DD] md:min-h-[88dvh]"
    >
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(233,229,221,0.12)] px-5 py-4 font-mono text-[10px] tracking-[0.2em] uppercase sm:px-8 md:px-10">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-[#C46B42]" />
          <TypeReveal
            as="span"
            variant="clip"
            options={{ mode: 'scrub', start: 'top 94%', end: 'top 64%', scrub: 0.4 }}
            className="text-[#E9E5DD]"
          >
            06 / LAB — PARTICLES
          </TypeReveal>
          <TypeReveal
            as="span"
            variant="settle"
            contentKey={phrase}
            options={{ mode: 'scrub', y: 10, start: 'top 94%', end: 'top 64%', scrub: 0.4 }}
            className="hidden text-[#77736D] md:inline"
          >
            {phrase}
          </TypeReveal>
        </div>

        <TypeReveal
          as="span"
          variant="settle"
          options={{ mode: 'scrub', y: 10, start: 'top 94%', end: 'top 64%', scrub: 0.4 }}
          className="text-[#77736D]"
        >
          Move pointer or drag to disrupt glyphs
        </TypeReveal>
      </div>

      <div className="relative h-[230px] w-full sm:h-[300px] md:h-[68dvh] md:min-h-[420px] md:flex-1">
        <ParticleCanvas phrase={phrase} chaos={force} />
      </div>

      <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(233,229,221,0.12)] px-5 py-3.5 font-mono text-[10px] tracking-[0.18em] text-[#77736D] uppercase sm:px-8 md:px-10">
        <TypeReveal
          as="span"
          variant="line"
          contentKey={site.experiments?.description || 'lab-description'}
          options={{
            mode: 'scrub',
            start: 'top 98%',
            end: 'top 72%',
            scrub: 0.42,
            yPercent: 98,
            fromOpacity: 0.06,
          }}
        >
          {site.experiments?.description}
        </TypeReveal>

        <label className="flex items-center gap-3 text-[#AAA69E]">
          <span>Force</span>
          <input
            type="range"
            min="0.1"
            max="1.1"
            step="0.05"
            value={force}
            onChange={(e) => setForce(Number(e.target.value))}
            className="w-24 accent-[#C46B42]"
          />
        </label>
      </div>
    </section>
  );
}
