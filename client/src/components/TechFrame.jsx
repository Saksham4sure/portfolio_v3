import { useEffect, useRef } from 'react';
import { getLocalPoint } from '../lib/cardTilt.js';
import { getDragOwner, setSelectionOwner } from '../lib/selectionRegistry.js';

const PAD_X = 40;
const PAD_Y = 40;

function getOffsetInContainer(el, container) {
  let x = 0;
  let y = 0;
  let node = el;
  while (node && node !== container) {
    x += node.offsetLeft || 0;
    y += node.offsetTop || 0;
    const parent = node.offsetParent;
    if (!parent || (!container.contains(parent) && parent !== container)) break;
    if (parent !== container) {
      x += parent.clientLeft || 0;
      y += parent.clientTop || 0;
    }
    node = parent;
  }
  return {
    x,
    y,
    w: el.offsetWidth || 0,
    h: el.offsetHeight || 0,
  };
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function parseColorRgb(colorStr) {
  const s = (colorStr || '#CBC7C1').trim();
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }
  const m = s.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [203, 199, 193];
}

/**
 * Hover-only technical blueprint selection overlay mirroring TechText's
 * character selection frame, dashed contour, outer square specks, metric label,
 * and circle-to-rectangle cursor transition.
 */
export default function TechFrame({
  children,
  label = 'IMG',
  color = '#CBC7C1',
  specks = 16,
  dashLength = 5,
  dashGap = 3,
  strokeWidth = 1.5,
  targetSelector = 'img',
  ignoreSelector = '[data-social-strip], a',
  onHoverChange,
  className = '',
  style = {},
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const propsRef = useRef({});
  propsRef.current = {
    label,
    color,
    specks,
    dashLength,
    dashGap,
    strokeWidth,
    targetSelector,
    ignoreSelector,
    onHoverChange,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let destroyed = false;
    let layout = null;
    let specksList = [];
    const startTime = performance.now();

    const pointer = {
      x: 0,
      y: 0,
      hovered: false,
    };

    const selBox = {
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      radius: 0,
      alpha: 0,
    };

    function spawnSpeck(sp = {}, initial = false) {
      const isOutside = Math.random() < 0.55;
      let rx;
      let ry;
      if (isOutside) {
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
          rx = -0.22 + Math.random() * 0.18;
          ry = -0.16 + Math.random() * 1.32;
        } else if (edge === 1) {
          rx = 1.04 + Math.random() * 0.18;
          ry = -0.16 + Math.random() * 1.32;
        } else if (edge === 2) {
          rx = -0.16 + Math.random() * 1.32;
          ry = -0.2 + Math.random() * 0.16;
        } else {
          rx = -0.16 + Math.random() * 1.32;
          ry = 1.04 + Math.random() * 0.16;
        }
      } else {
        rx = Math.random();
        ry = Math.random();
      }
      const isLarge = Math.random() < 0.4;
      sp.rx = rx;
      sp.ry = ry;
      sp.vx = (Math.random() - 0.5) * 30;
      sp.vy = (Math.random() - 0.5) * 30;
      sp.size = isLarge ? 5 + Math.random() * 3.5 : 2 + Math.random() * 2.2;
      sp.phase = Math.random() * Math.PI * 2;
      sp.life = initial ? Math.random() : 0;
      return sp;
    }

    function initSpecks(count) {
      const n = Math.max(0, Math.round(count));
      specksList = Array.from({ length: n }, () => spawnSpeck({}, true));
    }

    initSpecks(propsRef.current.specks);

    function measureTarget() {
      if (destroyed || !canvasInitialized) return;
      const w = container.offsetWidth;
      const h = container.offsetHeight;
      if (w < 4 || h < 4) return;

      const p = propsRef.current;
      const innerEl = p.targetSelector ? container.querySelector(p.targetSelector) : null;
      const innerBox = innerEl ? getOffsetInContainer(innerEl, container) : { x: 0, y: 0, w, h };

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.ceil(w + PAD_X * 2);
      const ch = Math.ceil(h + PAD_Y * 2);
      canvas.width = Math.ceil(cw * dpr);
      canvas.height = Math.ceil(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;

      layout = {
        width: w,
        height: h,
        cw,
        ch,
        dpr,
        innerBox,
        colorStr: p.color || '#F2EFE9',
        colorRgb: parseColorRgb(p.color),
      };
    }

    let canvasInitialized = false;
    let lastTime = performance.now();

    const ensureRunning = () => {
      if (!canvasInitialized) {
        canvasInitialized = true;
        canvas.style.display = 'block';
        measureTarget();
      }
      if (!rafId && !destroyed) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const setHoveredState = (nextHovered, clientX, clientY) => {
      if (Number.isFinite(clientX) && Number.isFinite(clientY)) {
        const local = getLocalPoint(container, clientX, clientY);
        pointer.x = local.x;
        pointer.y = local.y;
      }
      if (pointer.hovered !== nextHovered) {
        pointer.hovered = nextHovered;
        if (nextHovered) {
          window.addEventListener('pointermove', onWindowPointerMove, { capture: true, passive: true });
        } else {
          window.removeEventListener('pointermove', onWindowPointerMove, true);
        }
        propsRef.current.onHoverChange?.(nextHovered);
      }
      setSelectionOwner(container, nextHovered);
      if (nextHovered) {
        ensureRunning();
      } else if (selBox.alpha > 0.01) {
        ensureRunning();
      }
    };

    const handlePointer = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        if (pointer.hovered) setHoveredState(false);
        return;
      }
      const topEl = e.target instanceof Element ? e.target : null;
      const insideCard = Boolean(topEl && (topEl === container || container.contains(topEl)));
      if (!insideCard) {
        if (pointer.hovered) setHoveredState(false, e.clientX, e.clientY);
        return;
      }
      if (getDragOwner()) {
        if (pointer.hovered) setHoveredState(false);
        return;
      }
      const p = propsRef.current;
      const ignored = Boolean(p.ignoreSelector && topEl.closest(p.ignoreSelector));
      setHoveredState(!ignored, e.clientX, e.clientY);
    };

    const onContainerPointerMove = (e) => handlePointer(e);
    const onContainerPointerLeave = () => {
      if (pointer.hovered) setHoveredState(false);
    };
    const onWindowPointerMove = (e) => {
      const topEl = e.target instanceof Element ? e.target : null;
      if (!topEl || (topEl !== container && !container.contains(topEl))) {
        setHoveredState(false, e.clientX, e.clientY);
      }
    };

    const onPointerLeaveWindow = () => setHoveredState(false);
    const onMouseOutWindow = (e) => {
      if (!e.relatedTarget && !e.toElement) setHoveredState(false);
    };
    const onVisibilityChange = () => {
      if (document.hidden) setHoveredState(false);
    };
    const onWindowResize = () => {
      setHoveredState(false);
      measureTarget();
    };

    function drawFrame(now) {
      rafId = 0;
      if (destroyed || !layout) return;

      const p = propsRef.current;
      const dt = clamp((now - lastTime) / 1000, 0, 0.04);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      if (specksList.length !== Math.max(0, Math.round(p.specks))) {
        initSpecks(p.specks);
      }

      const padBox = 6;
      const tx = -padBox;
      const ty = -padBox;
      const tw = layout.width + padBox * 2;
      const th = layout.height + padBox * 2;

      if (pointer.hovered) {
        if (selBox.alpha < 0.06) {
          selBox.x = pointer.x - 16;
          selBox.y = pointer.y - 16;
          selBox.w = 32;
          selBox.h = 32;
          selBox.radius = 16;
        } else {
          const lerp = 1 - Math.exp(-20 * dt);
          selBox.x += (tx - selBox.x) * lerp;
          selBox.y += (ty - selBox.y) * lerp;
          selBox.w += (tw - selBox.w) * lerp;
          selBox.h += (th - selBox.h) * lerp;
          selBox.radius += (0 - selBox.radius) * Math.min(1, lerp * 1.15);
        }
        selBox.alpha = Math.min(1, selBox.alpha + dt * 14);
      } else {
        if (selBox.alpha > 0.02) {
          const shrink = 1 - Math.exp(-16 * dt);
          const cx = pointer.x - 16;
          const cy = pointer.y - 16;
          selBox.x += (cx - selBox.x) * shrink;
          selBox.y += (cy - selBox.y) * shrink;
          selBox.w += (32 - selBox.w) * shrink;
          selBox.h += (32 - selBox.h) * shrink;
          selBox.radius += (16 - selBox.radius) * shrink;
        }
        selBox.alpha = Math.max(0, selBox.alpha - dt * 10);
      }

      ctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
      ctx.clearRect(0, 0, layout.cw, layout.ch);
      if (selBox.alpha <= 0.01 && !pointer.hovered) return;
      rafId = requestAnimationFrame(drawFrame);
      if (selBox.alpha <= 0.01) return;

      ctx.save();
      ctx.translate(PAD_X, PAD_Y);

      // Animated square particles inside & outside the selection perimeter
      if (p.specks > 0 && pointer.hovered) {
        ctx.save();
        ctx.fillStyle = layout.colorStr;
        for (let i = 0; i < specksList.length; i += 1) {
          const sp = specksList[i];
          sp.rx += (sp.vx * dt) / Math.max(selBox.w, 60);
          sp.ry += (sp.vy * dt) / Math.max(selBox.h, 60);
          sp.life += dt * 1.15;
          if (sp.life > 1 || sp.rx < -0.35 || sp.rx > 1.35 || sp.ry < -0.35 || sp.ry > 1.35) {
            spawnSpeck(sp, false);
          }
          const blink = Math.sin(sp.life * Math.PI) * (0.45 + 0.55 * Math.sin(elapsedSec * 9 + sp.phase));
          const a = clamp(blink, 0, 1) * selBox.alpha;
          if (a <= 0.05) continue;
          const px = selBox.x + sp.rx * selBox.w;
          const py = selBox.y + sp.ry * selBox.h;
          const sz = sp.size;
          ctx.globalAlpha = a;
          ctx.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), Math.round(sz), Math.round(sz));
        }
        ctx.restore();
      }

      // Dashed blueprint perimeter hugging the photograph inside the card (hover-only)
      const ib = layout.innerBox;
      if (ib.w > 8 && ib.h > 8) {
        ctx.save();
        ctx.globalAlpha = selBox.alpha * 0.9;
        ctx.strokeStyle = layout.colorStr;
        ctx.lineWidth = p.strokeWidth;
        ctx.setLineDash([p.dashLength, p.dashGap]);
        ctx.strokeRect(ib.x + 2, ib.y + 2, ib.w - 4, ib.h - 4);
        ctx.restore();
      }

      // Morphing circle-to-rectangle selection outline + sharp corner ticks
      ctx.save();
      ctx.globalAlpha = selBox.alpha;
      ctx.strokeStyle = `rgba(${layout.colorRgb[0]}, ${layout.colorRgb[1]}, ${layout.colorRgb[2]}, 0.85)`;
      ctx.lineWidth = 1.25;
      const r = clamp(selBox.radius, 0, Math.min(selBox.w, selBox.h) * 0.5);
      ctx.beginPath();
      if (r <= 0.5) {
        ctx.rect(selBox.x, selBox.y, selBox.w, selBox.h);
      } else if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(selBox.x, selBox.y, selBox.w, selBox.h, r);
      } else {
        ctx.moveTo(selBox.x + r, selBox.y);
        ctx.arcTo(selBox.x + selBox.w, selBox.y, selBox.x + selBox.w, selBox.y + selBox.h, r);
        ctx.arcTo(selBox.x + selBox.w, selBox.y + selBox.h, selBox.x, selBox.y + selBox.h, r);
        ctx.arcTo(selBox.x, selBox.y + selBox.h, selBox.x, selBox.y, r);
        ctx.arcTo(selBox.x, selBox.y, selBox.x + selBox.w, selBox.y, r);
        ctx.closePath();
      }
      ctx.stroke();

      const tick = 8 * (1 - clamp(selBox.radius / 12, 0, 1));
      if (tick > 0.6) {
        ctx.strokeStyle = layout.colorStr;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(selBox.x, selBox.y + tick);
        ctx.lineTo(selBox.x, selBox.y);
        ctx.lineTo(selBox.x + tick, selBox.y);

        ctx.moveTo(selBox.x + selBox.w - tick, selBox.y);
        ctx.lineTo(selBox.x + selBox.w, selBox.y);
        ctx.lineTo(selBox.x + selBox.w, selBox.y + tick);

        ctx.moveTo(selBox.x + selBox.w, selBox.y + selBox.h - tick);
        ctx.lineTo(selBox.x + selBox.w, selBox.y + selBox.h);
        ctx.lineTo(selBox.x + selBox.w - tick, selBox.y + selBox.h);

        ctx.moveTo(selBox.x + tick, selBox.y + selBox.h);
        ctx.lineTo(selBox.x, selBox.y + selBox.h);
        ctx.lineTo(selBox.x, selBox.y + selBox.h - tick);
        ctx.stroke();
      }
      ctx.restore();

      // Technical dimension pill (IMG · W×H)
      ctx.save();
      ctx.globalAlpha = selBox.alpha;
      ctx.font = '10px "Space Mono", monospace';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      const labelText = `${p.label} · ${Math.round(ib.w)}×${Math.round(ib.h)}`;
      const pillW = ctx.measureText(labelText).width + 10;
      const pillH = 16;
      const lx = clamp(selBox.x, -PAD_X + 6, layout.width + PAD_X - pillW - 6);
      const aboveY = selBox.y - pillH - 4;
      const ly = aboveY >= -PAD_Y + 4 ? aboveY : selBox.y + selBox.h + 4;

      ctx.fillStyle =
        document.documentElement.dataset.theme === 'dark'
          ? 'rgba(6, 32, 43, 0.92)'
          : 'rgba(245, 238, 221, 0.94)';
      ctx.fillRect(lx, ly, pillW, pillH);
      ctx.strokeStyle = `rgba(${layout.colorRgb[0]}, ${layout.colorRgb[1]}, ${layout.colorRgb[2]}, 0.7)`;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly, pillW, pillH);
      ctx.fillStyle = layout.colorStr;
      ctx.fillText(labelText, lx + 5, ly + pillH - 3);
      ctx.restore();

      ctx.restore();
    }

    const ro = new ResizeObserver(() => {
      if (canvasInitialized) measureTarget();
    });
    ro.observe(container);

    window.addEventListener('resize', onWindowResize);
    container.addEventListener('pointermove', onContainerPointerMove, { passive: true });
    container.addEventListener('pointerleave', onContainerPointerLeave, { passive: true });
    document.addEventListener('mouseout', onMouseOutWindow);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onPointerLeaveWindow);

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (pointer.hovered) propsRef.current.onHoverChange?.(false);
      setSelectionOwner(container, false);
      window.removeEventListener('resize', onWindowResize);
      container.removeEventListener('pointermove', onContainerPointerMove);
      container.removeEventListener('pointerleave', onContainerPointerLeave);
      window.removeEventListener('pointermove', onWindowPointerMove, true);
      document.removeEventListener('mouseout', onMouseOutWindow);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onPointerLeaveWindow);
    };
  }, [color]);

  return (
    <div ref={containerRef} data-tech-frame="true" className={`relative ${className}`} style={style}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute block"
        style={{ left: -PAD_X, top: -PAD_Y, letterSpacing: '0px', display: 'none' }}
      />
    </div>
  );
}
