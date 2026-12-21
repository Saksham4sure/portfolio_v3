import { useEffect, useRef, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';

function ParticleCanvas({ phrase, chaos }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let visible = true;
    let width = 1280;
    let height = 640;
    let particles = [];
    const ptr = { x: -9999, y: -9999, active: false };

    const build = () => {
      const r = wrap.getBoundingClientRect();
      width = Math.max(300, Math.round(r.width));
      height = Math.max(380, Math.round(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      octx.fillStyle = '#000';
      octx.fillRect(0, 0, width, height);

      const words = phrase.trim().split(/\s+/);
      const mid = Math.ceil(words.length / 2);
      const lines =
        words.length > 2
          ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
          : [phrase];
      const maxLen = Math.max(...lines.map((l) => l.length), 1);
      const fontSize = Math.min(height * 0.28, (width * 1.48) / Math.max(maxLen, 5));

      octx.fillStyle = '#fff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = `400 ${Math.round(fontSize)}px "Anton", "Barlow Condensed", sans-serif`;
      lines.forEach((line, i) => {
        const y = height / 2 + (i - (lines.length - 1) / 2) * (fontSize * 1.04);
        octx.fillText(line.toUpperCase(), width / 2, y);
      });

      const data = octx.getImageData(0, 0, width, height).data;
      const step = width < 560 ? 5 : 6;
      const next = [];
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          if (data[(y * width + x) * 4] > 110) {
            const accent = Math.random() < 0.16;
            next.push({ ox: x, oy: y, x, y, vx: 0, vy: 0, size: accent ? 3.2 : 2.3, accent });
          }
        }
      }
      particles = next;
    };

    const draw = () => {
      ctx.fillStyle = '#090909';
      ctx.fillRect(0, 0, width, height);
      const rad = 110 + chaos * 110;
      const f = 7 + chaos * 14;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!reduced) {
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
          p.vx += (p.ox - p.x) * 0.08;
          p.vy += (p.oy - p.y) * 0.08;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }
        ctx.fillStyle = p.accent ? '#C46B42' : '#E9E5DD';
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
    };

    const loop = () => {
      if (visible && !document.hidden) draw();
      if (!reduced) rafId = requestAnimationFrame(loop);
    };

    build();
    draw();
    if (!reduced) rafId = requestAnimationFrame(loop);
    document.fonts?.ready?.then(() => {
      build();
      draw();
    });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(build) : null;
    ro?.observe(wrap);
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((e) => {
            visible = e.some((x) => x.isIntersecting);
          })
        : null;
    io?.observe(wrap);

    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.active = true;
    };
    const onLeave = () => {
      ptr.active = false;
    };
    wrap.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerdown', onMove, { passive: true });
    wrap.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerdown', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
    };
  }, [phrase, chaos]);

  return (
    <div ref={wrapRef} data-cursor-label="SCATTER" className="h-full w-full">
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
      className="relative flex min-h-[88dvh] w-full flex-col overflow-hidden bg-[#090909] pt-16 text-[#E9E5DD]"
    >
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(233,229,221,0.12)] px-5 py-4 font-mono text-[10px] tracking-[0.2em] uppercase sm:px-8 md:px-10">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-[#C46B42]" />
          <span className="text-[#E9E5DD]">06 / LAB — PARTICLES</span>
          <span className="hidden text-[#77736D] md:inline">{phrase}</span>
        </div>

        <span className="text-[#77736D]">Move pointer or drag to disrupt glyphs</span>
      </div>

      <div className="relative h-[68dvh] min-h-[420px] w-full flex-1">
        <ParticleCanvas phrase={phrase} chaos={force} />
      </div>

      <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(233,229,221,0.12)] px-5 py-3.5 font-mono text-[10px] tracking-[0.18em] text-[#77736D] uppercase sm:px-8 md:px-10">
        <span>{site.experiments?.description}</span>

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
