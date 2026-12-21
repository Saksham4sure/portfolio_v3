import { useEffect, useRef } from 'react';
import {
  getDragOwner,
  hasAnySelection,
  setDragOwner,
  setSelectionOwner,
} from '../lib/selectionRegistry.js';

const DEFAULT_FONT =
  '"DM Sans", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const ALPHA_THRESHOLD = 128;
const LOCAL_PAD_X = 96;
const LOCAL_PAD_Y = 72;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

const sweepGroups = new Map();

function createSweepGroup(key = null) {
  return {
    key,
    members: [],
    cursor: 0,
    direction: 1,
    dwellRemaining: 0,
    lastTickAt: 0,
    lastActivityAt: 0,
    wasIdle: false,
    activeMember: null,
    activeGlyphIdx: -1,
    handoff: null,
  };
}

function getSweepGroup(groupKey) {
  if (!groupKey) return createSweepGroup(null);
  let group = sweepGroups.get(groupKey);
  if (!group) {
    group = createSweepGroup(groupKey);
    sweepGroups.set(groupKey, group);
  }
  return group;
}

function sortSweepMembers(members) {
  members.sort((a, b) => {
    if (a.container === b.container) return 0;
    const pos = a.container.compareDocumentPosition(b.container);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });
}

function registerSweepMember(group, member) {
  group.members.push(member);
  sortSweepMembers(group.members);
  return () => {
    const idx = group.members.indexOf(member);
    if (idx !== -1) group.members.splice(idx, 1);
    if (group.activeMember === member) {
      group.activeMember = null;
      group.activeGlyphIdx = -1;
    }
    if (group.handoff && group.handoff.target === member) {
      group.handoff = null;
    }
    if (group.members.length === 0) {
      group.wasIdle = false;
      group.lastTickAt = 0;
      if (group.key && sweepGroups.get(group.key) === group) {
        sweepGroups.delete(group.key);
      }
    }
  };
}

function markSweepGroupActivity(group, now) {
  if (now > group.lastActivityAt) {
    group.lastActivityAt = now;
  }
}

function randomIdleDwell(speed, isCrossJump = false) {
  const base = 0.22 + Math.random() * 0.78 + (isCrossJump ? 0.14 : 0);
  return base / Math.max(0.1, speed || 1);
}

function tickSweepGroup(group, now) {
  if (now <= group.lastTickAt) return;
  const dt = group.lastTickAt > 0 ? Math.min((now - group.lastTickAt) / 1000, 0.05) : 0;
  group.lastTickAt = now;

  const visibleMembers = [];
  let allIntrosDone = true;
  let anyBusy = false;

  for (let i = 0; i < group.members.length; i += 1) {
    const m = group.members[i];
    if (!m.isEnabled()) continue;
    if (m.isInteractiveBusy()) anyBusy = true;
    if (!m.isReadyInViewport()) continue;
    if (!m.isIntroDone()) allIntrosDone = false;
    visibleMembers.push(m);
  }

  const hasGlobalSelection = hasAnySelection() || Boolean(getDragOwner());
  const pointerSettled = now - group.lastActivityAt > 1400;
  const canRunIdle =
    allIntrosDone &&
    !anyBusy &&
    !hasGlobalSelection &&
    pointerSettled &&
    visibleMembers.length > 0;

  if (!canRunIdle) {
    group.wasIdle = false;
    group.activeMember = null;
    group.activeGlyphIdx = -1;
    group.handoff = null;
    return;
  }

  const steps = [];
  for (let i = 0; i < visibleMembers.length; i += 1) {
    const m = visibleMembers[i];
    const indices = m.getSelectableIndices();
    for (let j = 0; j < indices.length; j += 1) {
      steps.push({ member: m, glyphIdx: indices[j] });
    }
  }

  if (steps.length === 0) {
    group.wasIdle = false;
    group.activeMember = null;
    group.activeGlyphIdx = -1;
    group.handoff = null;
    return;
  }

  if (!group.wasIdle) {
    group.wasIdle = true;
    group.handoff = null;
    group.cursor = clamp(group.cursor, 0, steps.length - 1);
    if (group.direction !== 1 && group.direction !== -1) {
      group.direction = 1;
    }
    const startStep = steps[group.cursor];
    group.activeMember = startStep.member;
    group.activeGlyphIdx = startStep.glyphIdx;
    group.dwellRemaining = randomIdleDwell(startStep.member.getSpeed(), false);
    return;
  }

  // Keep cursor anchored to the current active character if visible members changed dynamically
  if (group.activeMember && group.activeGlyphIdx !== -1) {
    const matchedIdx = steps.findIndex(
      (s) => s.member === group.activeMember && s.glyphIdx === group.activeGlyphIdx
    );
    if (matchedIdx !== -1) {
      group.cursor = matchedIdx;
    }
  }
  group.cursor = clamp(group.cursor, 0, steps.length - 1);

  group.dwellRemaining -= dt;
  if (group.dwellRemaining <= 0) {
    const prevMember = group.activeMember;
    let nextCursor = group.cursor;

    if (steps.length > 1) {
      nextCursor = group.cursor + group.direction;
      if (nextCursor >= steps.length) {
        group.direction = -1;
        nextCursor = steps.length - 2;
      } else if (nextCursor < 0) {
        group.direction = 1;
        nextCursor = 1;
      }
    } else {
      nextCursor = 0;
    }

    const nextStep = steps[nextCursor];
    const isCrossJump = Boolean(prevMember && prevMember !== nextStep.member);

    if (isCrossJump) {
      const snapshot = prevMember.getSelBoxViewport();
      group.handoff = snapshot
        ? {
            target: nextStep.member,
            x: snapshot.x,
            y: snapshot.y,
            w: snapshot.w,
            h: snapshot.h,
            accentRgb: snapshot.accentRgb,
            consumed: false,
          }
        : null;
    } else {
      group.handoff = null;
    }

    group.cursor = nextCursor;
    group.activeMember = nextStep.member;
    group.activeGlyphIdx = nextStep.glyphIdx;
    group.dwellRemaining = randomIdleDwell(nextStep.member.getSpeed(), isCrossJump);
  } else {
    const currStep = steps[group.cursor];
    group.activeMember = currStep.member;
    group.activeGlyphIdx = currStep.glyphIdx;
  }
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function parseHexOrRgb(colorStr) {
  if (!colorStr || typeof document === 'undefined') return [208, 205, 204];
  const s = colorStr.trim();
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
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return [208, 205, 204];
}

function lerpColor(rgbA, rgbB, t) {
  const k = clamp(t, 0, 1);
  const r = Math.round(rgbA[0] + (rgbB[0] - rgbA[0]) * k);
  const g = Math.round(rgbA[1] + (rgbB[1] - rgbA[1]) * k);
  const b = Math.round(rgbA[2] + (rgbB[2] - rgbA[2]) * k);
  return `rgb(${r}, ${g}, ${b})`;
}

function parseLetterSpacingPx(letterSpacing, fontSize) {
  if (typeof letterSpacing === 'number') return letterSpacing;
  const str = String(letterSpacing || '0').trim();
  if (str === 'normal') return 0;
  if (str.endsWith('em')) return parseFloat(str) * fontSize;
  if (str.endsWith('rem')) return parseFloat(str) * 16;
  if (str.endsWith('px')) return parseFloat(str);
  const n = parseFloat(str);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Perpendicular distance from point P to line segment AB for contour simplification.
 */
function pointToSegDist(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq;
  const projX = a[0] + t * dx;
  const projY = a[1] + t * dy;
  return Math.hypot(p[0] - projX, p[1] - projY);
}

function simplifyClosedLoop(points, tolerance) {
  if (points.length <= 4) return points;
  const kept = [];
  let last = points[0];
  kept.push(last);
  for (let i = 1; i < points.length - 1; i += 1) {
    const next = points[i + 1];
    if (pointToSegDist(points[i], last, next) > tolerance) {
      kept.push(points[i]);
      last = points[i];
    }
  }
  kept.push(points[points.length - 1]);
  return kept.length >= 3 ? kept : points;
}

/**
 * Extracts closed vector contour loops (outer + inner holes) from an offscreen
 * Canvas glyph mask using Marching Squares with sub-pixel alpha interpolation.
 */
function extractGlyphContours(char, fontStr, sampleFontSize) {
  if (!char || !char.trim()) {
    return { loops: [], tightBox: null };
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = fontStr;
  const metrics = ctx.measureText(char);

  const asc = metrics.actualBoundingBoxAscent || sampleFontSize * 0.8;
  const desc = metrics.actualBoundingBoxDescent || sampleFontSize * 0.2;
  const left = Math.max(metrics.actualBoundingBoxLeft || 0, 0);
  const right = metrics.actualBoundingBoxRight || metrics.width || sampleFontSize * 0.6;

  const pad = 4;
  const w = Math.ceil(left + right) + pad * 2;
  const h = Math.ceil(asc + desc) + pad * 2;
  if (w <= pad * 2 || h <= pad * 2) {
    return { loops: [], tightBox: null };
  }

  canvas.width = w;
  canvas.height = h;
  ctx.font = fontStr;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  const originX = pad + left;
  const originY = pad + asc;
  ctx.fillText(char, originX, originY);

  const img = ctx.getImageData(0, 0, w, h).data;
  const alpha = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return 0;
    return img[(y * w + x) * 4 + 3];
  };

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (alpha(x, y) >= ALPHA_THRESHOLD) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (minX > maxX || minY > maxY) {
    return { loops: [], tightBox: null };
  }

  // Unique integer key per grid edge (dir: 0=horizontal, 1=vertical)
  const stride = w + 1;
  const hKey = (gx, gy) => gy * stride + gx;
  const vKey = (gx, gy) => (h + 2) * stride + gy * stride + gx;

  const interp = (a0, a1) => {
    const diff = a1 - a0;
    if (Math.abs(diff) < 1e-3) return 0.5;
    return clamp((ALPHA_THRESHOLD - a0) / diff, 0.02, 0.98);
  };

  const segments = [];
  for (let y = -1; y < h; y += 1) {
    for (let x = -1; x < w; x += 1) {
      const a0 = alpha(x, y);
      const a1 = alpha(x + 1, y);
      const a2 = alpha(x + 1, y + 1);
      const a3 = alpha(x, y + 1);

      const b0 = a0 >= ALPHA_THRESHOLD ? 1 : 0;
      const b1 = a1 >= ALPHA_THRESHOLD ? 1 : 0;
      const b2 = a2 >= ALPHA_THRESHOLD ? 1 : 0;
      const b3 = a3 >= ALPHA_THRESHOLD ? 1 : 0;
      const idx = (b0 << 3) | (b1 << 2) | (b2 << 1) | b3;
      if (idx === 0 || idx === 15) continue;

      const top = [x + interp(a0, a1) - originX, y - originY, hKey(x, y)];
      const rightPt = [x + 1 - originX, y + interp(a1, a2) - originY, vKey(x + 1, y)];
      const bottom = [x + interp(a3, a2) - originX, y + 1 - originY, hKey(x, y + 1)];
      const leftPt = [x - originX, y + interp(a0, a3) - originY, vKey(x, y)];

      const addSeg = (pA, pB) => segments.push([pA, pB]);

      switch (idx) {
        case 1:
          addSeg(leftPt, bottom);
          break;
        case 2:
          addSeg(bottom, rightPt);
          break;
        case 3:
          addSeg(leftPt, rightPt);
          break;
        case 4:
          addSeg(top, rightPt);
          break;
        case 5: {
          const avg = (a0 + a1 + a2 + a3) * 0.25;
          if (avg >= ALPHA_THRESHOLD) {
            addSeg(leftPt, top);
            addSeg(bottom, rightPt);
          } else {
            addSeg(leftPt, bottom);
            addSeg(top, rightPt);
          }
          break;
        }
        case 6:
          addSeg(top, bottom);
          break;
        case 7:
          addSeg(leftPt, top);
          break;
        case 8:
          addSeg(leftPt, top);
          break;
        case 9:
          addSeg(top, bottom);
          break;
        case 10: {
          const avg = (a0 + a1 + a2 + a3) * 0.25;
          if (avg >= ALPHA_THRESHOLD) {
            addSeg(top, rightPt);
            addSeg(leftPt, bottom);
          } else {
            addSeg(leftPt, top);
            addSeg(bottom, rightPt);
          }
          break;
        }
        case 11:
          addSeg(top, rightPt);
          break;
        case 12:
          addSeg(leftPt, rightPt);
          break;
        case 13:
          addSeg(bottom, rightPt);
          break;
        case 14:
          addSeg(leftPt, bottom);
          break;
        default:
          break;
      }
    }
  }

  // Chain undirected edge segments into closed vector loops
  const adj = new Map();
  for (let i = 0; i < segments.length; i += 1) {
    const [pA, pB] = segments[i];
    if (!adj.has(pA[2])) adj.set(pA[2], []);
    if (!adj.has(pB[2])) adj.set(pB[2], []);
    adj.get(pA[2]).push({ segIdx: i, to: pB });
    adj.get(pB[2]).push({ segIdx: i, to: pA });
  }

  const used = new Uint8Array(segments.length);
  const loops = [];
  for (let i = 0; i < segments.length; i += 1) {
    if (used[i]) continue;
    used[i] = 1;
    const [startPt, secondPt] = segments[i];
    const loop = [[startPt[0], startPt[1]], [secondPt[0], secondPt[1]]];
    let currKey = secondPt[2];
    const startKey = startPt[2];

    while (currKey !== startKey) {
      const neighbors = adj.get(currKey);
      if (!neighbors) break;
      let nextStep = null;
      for (let j = 0; j < neighbors.length; j += 1) {
        if (!used[neighbors[j].segIdx]) {
          nextStep = neighbors[j];
          break;
        }
      }
      if (!nextStep) break;
      used[nextStep.segIdx] = 1;
      currKey = nextStep.to[2];
      if (currKey !== startKey) {
        loop.push([nextStep.to[0], nextStep.to[1]]);
      }
    }

    if (loop.length >= 3) {
      loops.push(simplifyClosedLoop(loop, 0.22));
    }
  }

  return {
    loops,
    tightBox: {
      x: minX - originX,
      y: minY - originY,
      w: maxX - minX + 1,
      h: maxY - minY + 1,
    },
  };
}

function buildPathFromLoops(loops, scale) {
  const path = new Path2D();
  for (let i = 0; i < loops.length; i += 1) {
    const pts = loops[i];
    if (pts.length < 3) continue;
    path.moveTo(pts[0][0] * scale, pts[0][1] * scale);
    for (let j = 1; j < pts.length; j += 1) {
      path.lineTo(pts[j][0] * scale, pts[j][1] * scale);
    }
    path.closePath();
  }
  return path;
}

/**
 * Interactive blueprint-style wordmark recreating React Bits Tech Text:
 * - Solid fill transitions into dashed vector glyph silhouettes on pointer proximity
 * - Selection box, measurement labels, metric guides, and animated square specks
 * - Per-character spring physics for drag-and-release and click-kick neighbor ripples
 */
export default function TechText({
  text = 'React Bits',
  fontFamily = '',
  fontSize = 150,
  fontWeight = 700,
  letterSpacing = '-0.02em',
  color = '',
  accentColor = '',
  align = 'left',
  reach = 170,
  softness = 0.7,
  dashLength = 4,
  dashGap = 2,
  strokeWidth = 1.5,
  reveal = 'letter',
  specks = 15,
  selection = true,
  labels = true,
  draggable = true,
  bounce = 0.45,
  clickKick = true,
  intro = 'metrics',
  introDuration = 1.1,
  ready = true,
  guides = false,
  sweep = true,
  sweepGroup = 'default',
  speed = 1,
  className = '',
  style = {},
}) {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const canvasRef = useRef(null);
  const compCanvasRef = useRef(null);

  const propsRef = useRef({});
  propsRef.current = {
    text,
    fontFamily,
    fontSize,
    fontWeight,
    letterSpacing,
    color,
    accentColor,
    align,
    reach,
    softness,
    dashLength,
    dashGap,
    strokeWidth,
    reveal,
    specks,
    selection,
    labels,
    draggable,
    bounce,
    clickKick,
    intro,
    introDuration,
    ready,
    guides,
    sweep,
    sweepGroup,
    speed,
  };

  useEffect(() => {
    containerRef.current?.__techTextWake?.();
  }, [ready]);

  useEffect(() => {
    const container = containerRef.current;
    const measureEl = measureRef.current;
    const canvas = canvasRef.current;
    if (!container || !measureEl || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    const getCompCtx = () => {
      if (!compCanvasRef.current) {
        compCanvasRef.current = document.createElement('canvas');
      }
      const c = compCanvasRef.current;
      if (c.width !== canvas.width || c.height !== canvas.height) {
        c.width = canvas.width;
        c.height = canvas.height;
      }
      return { compCanvas: c, compCtx: c.getContext('2d') };
    };

    let rafId = 0;
    let destroyed = false;
    let layout = null;
    let glyphs = [];
    let speckParticles = [];
    let selBox = { x: 0, y: 0, w: 0, h: 0, radius: 0, alpha: 0, source: 'none', accentRgb: null };
    const idleGroup = getSweepGroup(sweepGroup);

    const pointer = {
      x: 0,
      y: 0,
      inside: false,
      activeIdx: -1,
      dragIdx: -1,
      pointerId: null,
      dragStartX: 0,
      dragStartY: 0,
      baseGlyphX: 0,
      baseGlyphY: 0,
      movedDist: 0,
      lastMoveAt: 0,
    };

    let startTime = propsRef.current.ready ? performance.now() : null;

    function spawnSpeck(sp = {}, initial = false) {
      // Mix of crisp micro-specks and larger accent squares; ~50% outside box perimeter
      const isOutside = Math.random() < 0.5;
      let rx;
      let ry;
      if (isOutside) {
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
          rx = -0.36 + Math.random() * 0.3;
          ry = -0.22 + Math.random() * 1.44;
        } else if (edge === 1) {
          rx = 1.06 + Math.random() * 0.3;
          ry = -0.22 + Math.random() * 1.44;
        } else if (edge === 2) {
          rx = -0.28 + Math.random() * 1.56;
          ry = -0.26 + Math.random() * 0.2;
        } else {
          rx = -0.28 + Math.random() * 1.56;
          ry = 1.06 + Math.random() * 0.2;
        }
      } else {
        rx = Math.random();
        ry = Math.random();
      }
      const isLarge = Math.random() < 0.38;
      sp.rx = rx;
      sp.ry = ry;
      sp.vx = (Math.random() - 0.5) * 32;
      sp.vy = (Math.random() - 0.5) * 32;
      sp.size = isLarge ? 5 + Math.random() * 3.5 : 2 + Math.random() * 2.2;
      sp.phase = Math.random() * Math.PI * 2;
      sp.life = initial ? Math.random() : 0;
      sp.accent = Math.random() > 0.25;
      return sp;
    }

    function initSpecks(count) {
      const n = Math.max(0, Math.round(count));
      speckParticles = Array.from({ length: n }, () => spawnSpeck({}, true));
    }

    initSpecks(propsRef.current.specks);

    function rebuildLayout() {
      if (destroyed) return;
      const p = propsRef.current;
      const rect = container.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;

      const computed = getComputedStyle(measureEl);
      const resolvedFontFamily = p.fontFamily || computed.fontFamily || DEFAULT_FONT;
      const resolvedFontWeight = p.fontWeight ?? (computed.fontWeight || 700);
      const resolvedColorStr = p.color || computed.color || '#D0CDCC';
      const resolvedColorRgb = parseHexOrRgb(resolvedColorStr);
      const resolvedAccentStr = p.accentColor || resolvedColorStr;
      const resolvedAccentRgb = parseHexOrRgb(resolvedAccentStr);

      let resolvedFontSize;
      if (typeof p.fontSize === 'number') {
        resolvedFontSize = p.fontSize;
      } else if (p.fontSize && p.fontSize !== 'auto') {
        resolvedFontSize = parseFloat(p.fontSize) || parseFloat(computed.fontSize) || 120;
      } else {
        resolvedFontSize = parseFloat(computed.fontSize) || 120;
      }

      const lsStr = p.letterSpacing ?? computed.letterSpacing ?? '0px';
      const buildFont = (sz) => `${resolvedFontWeight} ${sz}px ${resolvedFontFamily}`;

      // If numeric fontSize was passed, scale down smoothly when container is narrower
      const chars = Array.from(String(p.text || ''));
      const measureTotalWidth = (sz) => {
        ctx.font = buildFont(sz);
        const lsPx = parseLetterSpacingPx(lsStr, sz);
        let sum = 0;
        for (let i = 0; i < chars.length; i += 1) {
          sum += ctx.measureText(chars[i]).width;
          if (i < chars.length - 1) sum += lsPx;
        }
        return sum;
      };

      if (typeof p.fontSize === 'number') {
        const rawW = measureTotalWidth(resolvedFontSize);
        if (rawW > rect.width && rawW > 0) {
          resolvedFontSize = Math.max(18, resolvedFontSize * (rect.width / rawW));
        }
      }

      const fontStr = buildFont(resolvedFontSize);
      const lsPx = parseLetterSpacingPx(lsStr, resolvedFontSize);
      ctx.font = fontStr;

      const mSample = ctx.measureText('HgX');
      const fontAscent = mSample.actualBoundingBoxAscent || resolvedFontSize * 0.76;
      const fontDescent = mSample.actualBoundingBoxDescent || resolvedFontSize * 0.12;
      const xHeight = ctx.measureText('x').actualBoundingBoxAscent || fontAscent * 0.54;

      const charMetrics = chars.map((ch) => {
        const tm = ctx.measureText(ch);
        return { ch, advance: tm.width };
      });
      const totalWidth =
        charMetrics.reduce((acc, item) => acc + item.advance, 0) +
        Math.max(0, chars.length - 1) * lsPx;

      let startX = 0;
      if (p.align === 'center') startX = (rect.width - totalWidth) / 2;
      else if (p.align === 'right') startX = rect.width - totalWidth;

      const baselineY = (rect.height + fontAscent - fontDescent) / 2;

      const sampleFontSize = clamp(resolvedFontSize, 96, 170);
      const sampleScale = resolvedFontSize / sampleFontSize;
      const sampleFontStr = buildFont(sampleFontSize);

      const prevGlyphs = glyphs;
      glyphs = [];
      let cursorX = startX;

      for (let i = 0; i < chars.length; i += 1) {
        const ch = chars[i];
        const advance = charMetrics[i].advance;
        const { loops, tightBox } = extractGlyphContours(ch, sampleFontStr, sampleFontSize);
        const path = buildPathFromLoops(loops, sampleScale);
        const box = tightBox
          ? {
              x: tightBox.x * sampleScale,
              y: tightBox.y * sampleScale,
              w: tightBox.w * sampleScale,
              h: tightBox.h * sampleScale,
            }
          : {
              x: 0,
              y: -fontAscent,
              w: Math.max(advance, 8),
              h: fontAscent,
            };

        const prev = prevGlyphs[i];
        glyphs.push({
          ch,
          index: i,
          x: cursorX,
          y: baselineY,
          advance,
          box,
          path,
          ox: prev ? prev.ox : 0,
          oy: prev ? prev.oy : 0,
          vx: prev ? prev.vx : 0,
          vy: prev ? prev.vy : 0,
          reveal: prev ? prev.reveal : 0,
          kickGlow: prev ? prev.kickGlow : 0,
          rippleDelay: 0,
          rippleImpulse: 0,
        });

        cursorX += advance + lsPx;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const padBmp = 8;

      const makeGlyphBitmap = (renderFn) => {
        return glyphs.map((g) => {
          if (!g.ch.trim()) return null;
          const bw = Math.max(4, Math.ceil(g.box.w + padBmp * 2));
          const bh = Math.max(4, Math.ceil(g.box.h + padBmp * 2));
          const c = document.createElement('canvas');
          c.width = Math.ceil(bw * dpr);
          c.height = Math.ceil(bh * dpr);
          const bctx = c.getContext('2d');
          bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          bctx.translate(-g.box.x + padBmp, -g.box.y + padBmp);
          renderFn(bctx, g);
          return {
            canvas: c,
            ox: g.box.x - padBmp,
            oy: g.box.y - padBmp,
            w: bw,
            h: bh,
          };
        });
      };

      const solidBmps = makeGlyphBitmap((bctx, g) => {
        bctx.font = fontStr;
        bctx.textBaseline = 'alphabetic';
        bctx.textAlign = 'left';
        bctx.fillStyle = resolvedColorStr;
        bctx.fillText(g.ch, 0, 0);
      });

      const outlineBmps = makeGlyphBitmap((bctx, g) => {
        bctx.strokeStyle = resolvedAccentStr;
        bctx.lineWidth = p.strokeWidth;
        bctx.lineJoin = 'round';
        bctx.lineCap = 'butt';
        bctx.setLineDash([p.dashLength, p.dashGap]);
        bctx.stroke(g.path);
      });

      for (let i = 0; i < glyphs.length; i += 1) {
        glyphs[i].solidBmp = solidBmps[i];
        glyphs[i].outlineBmp = outlineBmps[i];
      }

      const vw = Math.max(
        1,
        Math.ceil(document.documentElement.clientWidth || window.innerWidth || rect.width)
      );
      const vh = Math.max(
        1,
        Math.ceil(window.innerHeight || document.documentElement.clientHeight || rect.height)
      );
      // Clamp horizontal local canvas padding within the viewport so mobile layout never expands on toggle
      const padLeft = clamp(Math.floor(rect.left), 0, LOCAL_PAD_X);
      const padRight = clamp(Math.floor(vw - rect.right), 0, LOCAL_PAD_X);

      layout = {
        width: rect.width,
        height: rect.height,
        vw,
        vh,
        padLeft,
        padRight,
        cw: Math.ceil(rect.width + padLeft + padRight),
        ch: Math.ceil(rect.height + LOCAL_PAD_Y * 2),
        dpr,
        fontStr,
        fontSize: resolvedFontSize,
        fontAscent,
        fontDescent,
        xHeight,
        baselineY,
        totalWidth,
        startX,
        colorStr: resolvedColorStr,
        colorRgb: resolvedColorRgb,
        accentStr: resolvedAccentStr,
        accentRgb: resolvedAccentRgb,
      };
      occludedAboveCache.clear();
      syncCanvasSize(isFixedCanvas);
      cachedZIndex = getLayerZIndex(container);
    }

    function syncCanvasSize(fixedMode) {
      if (!layout) return;
      isFixedCanvas = fixedMode;
      const targetW = fixedMode ? layout.vw : layout.cw;
      const targetH = fixedMode ? layout.vh : layout.ch;
      const pxW = Math.max(1, Math.ceil(targetW * layout.dpr));
      const pxH = Math.max(1, Math.ceil(targetH * layout.dpr));

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
        if (compCanvasRef.current) {
          compCanvasRef.current.width = pxW;
          compCanvasRef.current.height = pxH;
        }
      }

      canvas.style.width = `${targetW}px`;
      canvas.style.height = `${targetH}px`;
      if (fixedMode) {
        canvas.style.position = 'fixed';
        canvas.style.left = '0px';
        canvas.style.top = '0px';
      } else {
        canvas.style.left = `${-layout.padLeft}px`;
        canvas.style.top = `${-LOCAL_PAD_Y}px`;
        canvas.style.position = 'absolute';
      }
    }

    function toLocalCoords(clientX, clientY) {
      const rect = container.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
        inRect:
          clientX >= rect.left - propsRef.current.reach &&
          clientX <= rect.right + propsRef.current.reach &&
          clientY >= rect.top - propsRef.current.reach &&
          clientY <= rect.bottom + propsRef.current.reach,
      };
    }

    function getLayerZIndex(el) {
      let node = el;
      while (node && node !== document.body) {
        const z = getComputedStyle(node).zIndex;
        if (z !== 'auto') {
          const parsed = Number(z);
          if (Number.isFinite(parsed)) return parsed;
        }
        node = node.parentElement;
      }
      return 0;
    }

    function isBlockedByHigherLayer(clientX, clientY) {
      const topEl = document.elementFromPoint(clientX, clientY);
      if (topEl) {
        const topTech = topEl.closest('[data-tech-text]');
        if (topTech && topTech !== container) return true;
        if (
          topEl !== container &&
          topEl !== canvas &&
          !container.contains(topEl) &&
          topEl.closest('button, a, header, [data-tech-frame], [role="button"], input, textarea')
        ) {
          return true;
        }
      }

      // Check sibling TechText layers geometrically so pointer-events-none containers
      // never block underlying cards/links while still honoring stacked glyph overlap.
      const selfZ = cachedZIndex;
      const allTech = document.querySelectorAll('[data-tech-text="true"]');
      for (let i = 0; i < allTech.length; i += 1) {
        const other = allTech[i];
        if (other === container) continue;
        const otherZ = other.__techTextZ ?? getLayerZIndex(other);
        const isAbove =
          otherZ > selfZ ||
          (otherZ === selfZ &&
            Boolean(container.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING));
        if (isAbove && other.__techTextHasHit?.(clientX, clientY)) {
          return true;
        }
      }
      return false;
    }

    let cachedZIndex = 0;
    let isFixedCanvas = false;
    let occludedAboveCache = new Map();

    function hitTestGlyph(lx, ly, pad = 6) {
      let hitIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        if (!g.ch.trim()) continue;
        const gx0 = g.x + g.ox + g.box.x - pad;
        const gy0 = g.y + g.oy + g.box.y - pad;
        const gx1 = gx0 + g.box.w + pad * 2;
        const gy1 = gy0 + g.box.h + pad * 2;
        if (lx >= gx0 && lx <= gx1 && ly >= gy0 && ly <= gy1) {
          const cx = (gx0 + gx1) * 0.5;
          const cy = (gy0 + gy1) * 0.5;
          const d = Math.hypot(lx - cx, ly - cy);
          if (d < bestDist) {
            bestDist = d;
            hitIdx = i;
          }
        }
      }
      return hitIdx;
    }

    function findSelectedGlyph(lx, ly, pad = 6) {
      const direct = hitTestGlyph(lx, ly, pad);
      if (direct !== -1) return direct;

      // Bridge inter-letter gaps smoothly so moving horizontally across a word
      // transfers the rectangular cursor without flashing the pointer cursor in gaps.
      let bandLeft = Infinity;
      let bandRight = -Infinity;
      let bandTop = Infinity;
      let bandBottom = -Infinity;
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        if (!g.ch.trim()) continue;
        const gx0 = g.x + g.ox + g.box.x;
        const gy0 = g.y + g.oy + g.box.y;
        bandLeft = Math.min(bandLeft, gx0);
        bandRight = Math.max(bandRight, gx0 + g.box.w);
        bandTop = Math.min(bandTop, gy0);
        bandBottom = Math.max(bandBottom, gy0 + g.box.h);
      }
      const xPad = Math.max(4, pad - 2);
      if (lx < bandLeft - xPad || lx > bandRight + xPad || ly < bandTop - pad || ly > bandBottom + pad) {
        return -1;
      }

      let bestIdx = -1;
      let bestDx = 28;
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        if (!g.ch.trim()) continue;
        const gx0 = g.x + g.ox + g.box.x;
        const gx1 = gx0 + g.box.w;
        const dx = lx < gx0 ? gx0 - lx : lx > gx1 ? lx - gx1 : 0;
        if (dx < bestDx) {
          bestDx = dx;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    const onPointerMove = (e) => {
      const p = propsRef.current;
      if (!layout || (!isInView && pointer.dragIdx === -1)) return;
      const now = performance.now();
      pointer.lastMoveAt = now;
      markSweepGroupActivity(idleGroup, now);
      const { x: lx, y: ly, inRect } = toLocalCoords(e.clientX, e.clientY);

      if (pointer.dragIdx !== -1 && p.draggable) {
        if (pointer.pointerId !== null && e.pointerId !== pointer.pointerId) return;
        const g = glyphs[pointer.dragIdx];
        if (g) {
          const dx = lx - pointer.dragStartX;
          const dy = ly - pointer.dragStartY;
          pointer.movedDist = Math.max(pointer.movedDist, Math.hypot(dx, dy));
          g.ox = pointer.baseGlyphX + dx;
          g.oy = pointer.baseGlyphY + dy;
          g.vx = 0;
          g.vy = 0;
          pointer.x = lx;
          pointer.y = ly;
          pointer.inside = true;
          pointer.lastMoveAt = now;
          setSelectionOwner(container, true);
          ensureRunning();
        }
        return;
      }

      if (e.pointerType && e.pointerType !== 'mouse') return;

      pointer.x = lx;
      pointer.y = ly;

      const activeDragEl = getDragOwner();
      if (
        !inRect ||
        (activeDragEl && activeDragEl !== container) ||
        isBlockedByHigherLayer(e.clientX, e.clientY)
      ) {
        pointer.inside = false;
        pointer.activeIdx = -1;
        setSelectionOwner(container, false);
        return;
      }

      pointer.inside = true;
      pointer.lastMoveAt = now;

      const selected = findSelectedGlyph(lx, ly, 6);
      pointer.activeIdx = selected;
      setSelectionOwner(container, selected !== -1);
    };

    const onPointerDown = (e) => {
      const p = propsRef.current;
      if (!layout || e.button > 0) return;
      if (pointer.dragIdx !== -1 && pointer.pointerId !== null && e.pointerId !== pointer.pointerId) {
        return;
      }
      const now = performance.now();
      markSweepGroupActivity(idleGroup, now);
      if (isBlockedByHigherLayer(e.clientX, e.clientY)) return;

      const isTouch = Boolean(e.pointerType && e.pointerType !== 'mouse');
      const hitPad = isTouch ? 12 : 6;
      const { x: lx, y: ly } = toLocalCoords(e.clientX, e.clientY);
      const hit = findSelectedGlyph(lx, ly, hitPad);
      if (hit === -1) return;

      pointer.x = lx;
      pointer.y = ly;
      pointer.inside = true;
      pointer.activeIdx = hit;
      pointer.lastMoveAt = now;
      setSelectionOwner(container, true);
      ensureRunning();

      if (p.draggable) {
        const g = glyphs[hit];
        pointer.dragIdx = hit;
        pointer.pointerId = e.pointerId ?? null;
        pointer.dragStartX = lx;
        pointer.dragStartY = ly;
        pointer.baseGlyphX = g.ox;
        pointer.baseGlyphY = g.oy;
        pointer.movedDist = 0;
        setDragOwner(container, true);
      } else if (p.clickKick) {
        triggerClickKick(hit);
      }
    };

    const triggerClickKick = (idx) => {
      const g = glyphs[idx];
      if (!g) return;
      const kick = Math.max(layout ? layout.fontSize * 1.9 : 240, 180);
      g.vy -= kick;
      g.kickGlow = 1;
      for (let i = 0; i < glyphs.length; i += 1) {
        if (i === idx || !glyphs[i].ch.trim()) continue;
        const dist = Math.abs(i - idx);
        const falloff = Math.max(0.26, 0.55 * Math.pow(0.88, dist - 1));
        glyphs[i].rippleDelay = dist * 0.04;
        glyphs[i].rippleImpulse = -kick * falloff;
      }
    };

    const onPointerUp = (e) => {
      const p = propsRef.current;
      if (pointer.dragIdx !== -1 && pointer.pointerId !== null && e?.pointerId !== undefined && e.pointerId !== pointer.pointerId) {
        return;
      }
      if (layout) {
        const now = performance.now();
        pointer.lastMoveAt = now;
        markSweepGroupActivity(idleGroup, now);
      }
      const isTouch = Boolean(e?.pointerType && e.pointerType !== 'mouse');
      if (pointer.dragIdx === -1) {
        if (isTouch) {
          pointer.inside = false;
          pointer.activeIdx = -1;
          setSelectionOwner(container, false);
        }
        return;
      }
      const idx = pointer.dragIdx;
      pointer.dragIdx = -1;
      pointer.pointerId = null;
      setDragOwner(container, false);
      const clickThreshold = isTouch ? 8 : 5;
      if (e?.type !== 'pointercancel' && pointer.movedDist < clickThreshold && p.clickKick) {
        triggerClickKick(idx);
      }
      if (isTouch) {
        pointer.inside = false;
        pointer.activeIdx = -1;
        setSelectionOwner(container, false);
        return;
      }
      if (layout && e && Number.isFinite(e.clientX)) {
        if (isBlockedByHigherLayer(e.clientX, e.clientY)) {
          pointer.inside = false;
          pointer.activeIdx = -1;
          setSelectionOwner(container, false);
          return;
        }
        const { x: lx, y: ly } = toLocalCoords(e.clientX, e.clientY);
        const selected = findSelectedGlyph(lx, ly, 6);
        pointer.activeIdx = selected;
        setSelectionOwner(container, selected !== -1);
      }
    };

    const onTouchStart = (e) => {
      const p = propsRef.current;
      if (!layout || !isInView || !p.draggable) return;
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (!touch) return;
      if (pointer.dragIdx !== -1) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (isBlockedByHigherLayer(touch.clientX, touch.clientY)) return;
      const { x: lx, y: ly } = toLocalCoords(touch.clientX, touch.clientY);
      if (findSelectedGlyph(lx, ly, 12) !== -1 && e.cancelable) {
        e.preventDefault();
      }
    };

    const onTouchMove = (e) => {
      if (pointer.dragIdx !== -1 && propsRef.current.draggable && e.cancelable) {
        e.preventDefault();
      }
    };

    const onPointerLeaveWindow = () => {
      if (pointer.dragIdx === -1) {
        pointer.inside = false;
        pointer.activeIdx = -1;
        setSelectionOwner(container, false);
      }
    };

    let lastTime = performance.now();
    let lastDrawAt = 0;
    let scrollingUntil = 0;
    let wasClearedOffscreen = false;
    let isFloating = false;
    let cachedIntroDone = false;
    let isInView = true;
    let drewCleanStatic = false;

    const onWindowScroll = () => {
      scrollingUntil = performance.now() + 110;
    };

    const ensureRunning = () => {
      if (!rafId && !destroyed) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const sweepMember = {
      container,
      isEnabled: () => Boolean(propsRef.current.sweep),
      isIntroDone: () => cachedIntroDone,
      getSpeed: () => Math.max(0.1, Number(propsRef.current.speed) || 1),
      isInteractiveBusy: () => {
        if (pointer.dragIdx !== -1 || pointer.activeIdx !== -1) return true;
        if (propsRef.current.reveal === 'radial' && pointer.inside) return true;
        for (let i = 0; i < glyphs.length; i += 1) {
          if (Math.abs(glyphs[i].ox) > 1 || Math.abs(glyphs[i].oy) > 1) return true;
        }
        return false;
      },
      isReadyInViewport: () => {
        if (!layout || layout.totalWidth <= 0 || !isInView) return false;
        return glyphs.some((g) => g.ch.trim());
      },
      getSelectableIndices: () => {
        const out = [];
        for (let i = 0; i < glyphs.length; i += 1) {
          if (glyphs[i].ch.trim()) out.push(i);
        }
        return out;
      },
      getSelBoxViewport: () => {
        if (selBox.alpha < 0.06 || selBox.source !== 'sweep') return null;
        const rect = container.getBoundingClientRect();
        const currRgb = selBox.accentRgb || (layout ? layout.accentRgb : null);
        return {
          x: rect.left + selBox.x,
          y: rect.top + selBox.y,
          w: selBox.w,
          h: selBox.h,
          accentRgb: currRgb ? [...currRgb] : null,
        };
      },
    };
    const unregisterSweepMember = registerSweepMember(idleGroup, sweepMember);

    function drawFrame(now) {
      rafId = 0;
      if (destroyed || !layout) return;

      const p = propsRef.current;
      if (!p.ready) {
        startTime = null;
        lastTime = now;
        cachedIntroDone = false;
        drewCleanStatic = false;
        if (!wasClearedOffscreen) {
          ctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
          ctx.clearRect(0, 0, isFixedCanvas ? layout.vw : layout.cw, isFixedCanvas ? layout.vh : layout.ch);
          wasClearedOffscreen = true;
        }
        return;
      }
      if (startTime === null) {
        startTime = now;
      }

      let hasMotion = pointer.dragIdx !== -1;
      let needsFixedCanvas = false;
      const leftLimit = Math.max(6, layout.padLeft - 24);
      const rightLimit = Math.max(6, layout.padRight - 24);
      const vertLimit = LOCAL_PAD_Y - 28;
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        if (Math.abs(g.ox) > 1 || Math.abs(g.oy) > 1) {
          hasMotion = true;
          if (g.ox < -leftLimit || g.ox > rightLimit || Math.abs(g.oy) > vertLimit) {
            needsFixedCanvas = true;
          }
        }
      }
      if (pointer.dragIdx !== -1 && (pointer.movedDist > 8 || needsFixedCanvas)) {
        needsFixedCanvas = true;
      }
      if (hasMotion !== isFloating) {
        isFloating = hasMotion;
        if (hasMotion) {
          container.setAttribute('data-tech-floating', 'true');
        } else {
          container.removeAttribute('data-tech-floating');
        }
        cachedZIndex = getLayerZIndex(container);
        container.__techTextZ = cachedZIndex;
      }
      if (needsFixedCanvas !== isFixedCanvas) {
        syncCanvasSize(needsFixedCanvas);
      }

      if (!hasMotion && !isInView) {
        if (!p.ready && !wasClearedOffscreen) {
          ctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
          ctx.clearRect(0, 0, isFixedCanvas ? layout.vw : layout.cw, isFixedCanvas ? layout.vh : layout.ch);
          selBox.alpha = 0;
          selBox.source = 'none';
          selBox.accentRgb = null;
          wasClearedOffscreen = true;
        }
        return;
      }

      rafId = requestAnimationFrame(drawFrame);

      // Pause redundant ambient idle redraws during active scrolling only once static frame is painted
      const isAmbientIdle = !pointer.inside && !hasMotion && cachedIntroDone;
      if (isAmbientIdle && drewCleanStatic && !wasClearedOffscreen && (now < scrollingUntil || now - lastDrawAt < 45)) {
        return;
      }
      lastDrawAt = now;

      const containerRect = isFixedCanvas ? container.getBoundingClientRect() : null;
      const originX = containerRect ? containerRect.left : layout.padLeft;
      const originY = containerRect ? containerRect.top : LOCAL_PAD_Y;

      const elapsedSec = (now - startTime) / 1000;
      let introT = 1;
      if (p.intro && p.intro !== 'none' && p.introDuration > 0) {
        introT = clamp(elapsedSec / Math.max(0.1, p.introDuration), 0, 1);
      }
      cachedIntroDone = introT >= 1;

      wasClearedOffscreen = false;

      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const spd = Math.max(0.1, Number(p.speed) || 1);

      // Keep speck count synced if prop changes
      if (speckParticles.length !== Math.max(0, Math.round(p.specks))) {
        initSpecks(p.specks);
      }

      // Spring stiffness & damping controlled by bounce (0 = smooth, 1 = bouncy)
      const b = clamp(Number(p.bounce) || 0.45, 0, 1);
      const stiffness = (190 + b * 140) * spd;
      const damping = Math.max(6, (1 - b * 0.68) * 26);
      const dampFactor = Math.exp(-damping * dt);

      // Coordinated idle sweep across connected TechText instances (random stay + ping-pong reverse)
      let sweepX = -9999;
      let sweepY = layout.baselineY - layout.fontAscent * 0.45;
      let sweepActive = false;
      let sweepIdx = -1;
      let handoffForSelf = null;

      if (p.sweep) {
        tickSweepGroup(idleGroup, now);
        if (
          idleGroup.wasIdle &&
          idleGroup.activeMember === sweepMember &&
          idleGroup.activeGlyphIdx >= 0 &&
          idleGroup.activeGlyphIdx < glyphs.length &&
          glyphs[idleGroup.activeGlyphIdx].ch.trim()
        ) {
          sweepActive = true;
          sweepIdx = idleGroup.activeGlyphIdx;
          if (
            idleGroup.handoff &&
            idleGroup.handoff.target === sweepMember &&
            !idleGroup.handoff.consumed
          ) {
            handoffForSelf = idleGroup.handoff;
            idleGroup.handoff.consumed = true;
          }
          const sg = glyphs[sweepIdx];
          if (selBox.alpha > 0.05 && selBox.source === 'sweep') {
            sweepX = selBox.x + selBox.w * 0.5;
            sweepY = selBox.y + selBox.h * 0.5;
          } else {
            sweepX = sg.x + sg.ox + sg.box.x + sg.box.w * 0.5;
            sweepY = sg.y + sg.oy + sg.box.y + sg.box.h * 0.5;
          }
        }
      }

      const activeX = pointer.inside ? pointer.x : sweepX;
      const activeY = pointer.inside ? pointer.y : sweepY;
      const hasProbe = (p.reveal === 'radial' && pointer.inside) || sweepActive;

      // Update per-glyph physics & reveal
      let maxReveal = 0;
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        if (g.rippleDelay > 0) {
          g.rippleDelay -= dt;
          if (g.rippleDelay <= 0) {
            g.vy += g.rippleImpulse;
            g.kickGlow = Math.max(g.kickGlow, 0.55);
            g.rippleImpulse = 0;
            g.rippleDelay = 0;
          }
        }

        if (pointer.dragIdx !== i) {
          g.vx = (g.vx - g.ox * stiffness * dt) * dampFactor;
          g.vy = (g.vy - g.oy * stiffness * dt) * dampFactor;
          g.ox += g.vx * dt;
          g.oy += g.vy * dt;
          if (
            Math.abs(g.ox) < 0.05 &&
            Math.abs(g.oy) < 0.05 &&
            Math.abs(g.vx) < 0.2 &&
            Math.abs(g.vy) < 0.2
          ) {
            g.ox = 0;
            g.oy = 0;
            g.vx = 0;
            g.vy = 0;
          }
        }

        if (g.kickGlow > 0) {
          g.kickGlow = Math.max(0, g.kickGlow - dt * 1.6 * spd);
        }

        let targetReveal = 0;
        if (p.intro === 'metrics' && introT < 1) {
          const charDelay = (i / Math.max(1, glyphs.length)) * 0.45;
          const localIntro = clamp((introT - charDelay) / 0.55, 0, 1);
          targetReveal = localIntro < 0.72 ? 1 : 0;
        } else if (g.ch.trim()) {
          const isSelected = pointer.dragIdx === i || pointer.activeIdx === i;
          const isSweepTarget = sweepActive && sweepIdx === i;
          if (isSelected || isSweepTarget || g.kickGlow > 0.15) {
            targetReveal = 1;
          }
        }

        const rate = 1 - Math.exp(-28 * spd * dt);
        g.reveal += (targetReveal - g.reveal) * rate;
        if (g.reveal > maxReveal) maxReveal = g.reveal;
        if (g.kickGlow > maxReveal) maxReveal = g.kickGlow;
      }

      const isStaticClean =
        isAmbientIdle &&
        !sweepActive &&
        !handoffForSelf &&
        selBox.alpha <= 0.01 &&
        maxReveal < 0.01;
      if (isStaticClean && drewCleanStatic) {
        return;
      }
      drewCleanStatic = isStaticClean;

      // Clear active canvas and align coordinates to container origin
      ctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
      ctx.clearRect(0, 0, isFixedCanvas ? layout.vw : layout.cw, isFixedCanvas ? layout.vh : layout.ch);
      ctx.save();
      ctx.translate(originX, originY);

      // Metric blueprint guides (cap height, x-height, baseline, descender)
      if (p.guides) {
        const yCap = layout.baselineY - layout.fontAscent;
        const yX = layout.baselineY - layout.xHeight;
        const yBase = layout.baselineY;
        const yDesc = layout.baselineY + layout.fontDescent;
        const guideLines = [
          ['CAP', yCap],
          ['X-H', yX],
          ['BASE', yBase],
          ['DESC', yDesc],
        ];
        ctx.save();
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = `rgba(${layout.colorRgb[0]}, ${layout.colorRgb[1]}, ${layout.colorRgb[2]}, 0.16)`;
        ctx.fillStyle = `rgba(${layout.colorRgb[0]}, ${layout.colorRgb[1]}, ${layout.colorRgb[2]}, 0.42)`;
        ctx.font = '9px "Space Mono", monospace';
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0.06em';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        for (let i = 0; i < guideLines.length; i += 1) {
          const [tag, gy] = guideLines[i];
          ctx.beginPath();
          ctx.moveTo(layout.startX - 24, gy);
          ctx.lineTo(layout.startX + layout.totalWidth + 24, gy);
          ctx.stroke();
          ctx.fillText(tag, layout.startX - 24, gy - 2);
        }
        ctx.restore();
      }

      // Compute intro offset/visibility helper per glyph
      const getIntroTransform = (i) => {
        if (!p.intro || p.intro === 'none' || introT >= 1) {
          return { dx: 0, dy: 0, alpha: 1 };
        }
        const stagger = (i / Math.max(1, glyphs.length)) * 0.28;
        const t = smoothstep(0, 1, clamp((introT - stagger) / 0.72, 0, 1));
        if (p.intro === 'type') {
          return { dx: 0, dy: 0, alpha: t > 0.1 ? 1 : 0 };
        }
        if (p.intro === 'assemble') {
          return { dx: 0, dy: (1 - t) * 18, alpha: t };
        }
        return { dx: 0, dy: 0, alpha: clamp(t * 1.6, 0, 1) };
      };

      const drawOutlinedGlyph = (targetCtx, g, x, y, alphaVal, strokeColor) => {
        if (alphaVal <= 0.01 || !g.ch.trim()) return;
        if (g.outlineBmp && strokeColor === layout.accentStr) {
          targetCtx.save();
          targetCtx.globalAlpha = alphaVal;
          targetCtx.drawImage(
            g.outlineBmp.canvas,
            x + g.outlineBmp.ox,
            y + g.outlineBmp.oy,
            g.outlineBmp.w,
            g.outlineBmp.h
          );
          targetCtx.restore();
          return;
        }
        targetCtx.save();
        targetCtx.translate(x, y);
        targetCtx.globalAlpha = alphaVal;
        targetCtx.strokeStyle = strokeColor;
        targetCtx.lineWidth = p.strokeWidth;
        targetCtx.lineJoin = 'round';
        targetCtx.lineCap = 'butt';
        targetCtx.setLineDash([p.dashLength, p.dashGap]);
        targetCtx.stroke(g.path);
        targetCtx.restore();
      };

      const drawSolidGlyph = (targetCtx, g, x, y, alphaVal, fillColor) => {
        if (alphaVal <= 0.01 || !g.ch.trim()) return;
        if (g.solidBmp && fillColor === layout.colorStr) {
          targetCtx.save();
          targetCtx.globalAlpha = alphaVal;
          targetCtx.drawImage(
            g.solidBmp.canvas,
            x + g.solidBmp.ox,
            y + g.solidBmp.oy,
            g.solidBmp.w,
            g.solidBmp.h
          );
          targetCtx.restore();
          return;
        }
        targetCtx.save();
        targetCtx.globalAlpha = alphaVal;
        targetCtx.font = layout.fontStr;
        targetCtx.textBaseline = 'alphabetic';
        targetCtx.textAlign = 'left';
        targetCtx.fillStyle = fillColor;
        targetCtx.fillText(g.ch, x, y);
        targetCtx.restore();
      };

      if (p.reveal === 'radial' && hasProbe && pointer.dragIdx === -1) {
        const { compCanvas, compCtx } = getCompCtx();
        // Radial mask reveal: smooth circular transition from solid to dashed vector outline
        const innerR = p.reach * clamp(1 - p.softness, 0.05, 0.9);
        const outerR = Math.max(innerR + 4, p.reach);

        // 1. Solid glyphs onto compCanvas, then punch soft hole around activeX/activeY
        const activeCw = isFixedCanvas ? layout.vw : layout.cw;
        const activeCh = isFixedCanvas ? layout.vh : layout.ch;
        compCtx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
        compCtx.clearRect(0, 0, activeCw, activeCh);
        compCtx.save();
        compCtx.translate(originX, originY);
        for (let i = 0; i < glyphs.length; i += 1) {
          const g = glyphs[i];
          const it = getIntroTransform(i);
          const gx = g.x + g.ox + it.dx;
          const gy = g.y + g.oy + it.dy;
          const solidAlpha = it.alpha * (1 - g.kickGlow);
          drawSolidGlyph(compCtx, g, gx, gy, solidAlpha, layout.colorStr);
        }
        const punchGrad = compCtx.createRadialGradient(
          activeX,
          activeY,
          innerR,
          activeX,
          activeY,
          outerR
        );
        punchGrad.addColorStop(0, 'rgba(0,0,0,1)');
        punchGrad.addColorStop(1, 'rgba(0,0,0,0)');
        compCtx.globalCompositeOperation = 'destination-out';
        compCtx.fillStyle = punchGrad;
        compCtx.beginPath();
        compCtx.arc(activeX, activeY, outerR + 2, 0, Math.PI * 2);
        compCtx.fill();
        compCtx.restore();

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(compCanvas, 0, 0);
        ctx.restore();

        // 2. Dashed vector outlines onto compCanvas, masked to inside radial reach
        compCtx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
        compCtx.clearRect(0, 0, activeCw, activeCh);
        compCtx.save();
        compCtx.translate(originX, originY);
        for (let i = 0; i < glyphs.length; i += 1) {
          const g = glyphs[i];
          const it = getIntroTransform(i);
          const gx = g.x + g.ox + it.dx;
          const gy = g.y + g.oy + it.dy;
          drawOutlinedGlyph(compCtx, g, gx, gy, it.alpha, layout.accentStr);
        }
        const keepGrad = compCtx.createRadialGradient(
          activeX,
          activeY,
          innerR,
          activeX,
          activeY,
          outerR
        );
        keepGrad.addColorStop(0, 'rgba(0,0,0,1)');
        keepGrad.addColorStop(1, 'rgba(0,0,0,0)');
        compCtx.globalCompositeOperation = 'destination-in';
        compCtx.fillStyle = keepGrad;
        compCtx.beginPath();
        compCtx.arc(activeX, activeY, outerR + 2, 0, Math.PI * 2);
        compCtx.fill();
        compCtx.restore();

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(compCanvas, 0, 0);
        ctx.restore();

        // Render kickGlow outlines for clicked letters outside radial mask
        for (let i = 0; i < glyphs.length; i += 1) {
          const g = glyphs[i];
          if (g.kickGlow > 0.01) {
            const it = getIntroTransform(i);
            drawOutlinedGlyph(
              ctx,
              g,
              g.x + g.ox + it.dx,
              g.y + g.oy + it.dy,
              g.kickGlow * it.alpha,
              layout.accentStr
            );
          }
        }
      } else {
        // Per-letter reveal without partial-opacity dimming on nearby glyphs
        for (let i = 0; i < glyphs.length; i += 1) {
          const g = glyphs[i];
          const it = getIntroTransform(i);
          const gx = g.x + g.ox + it.dx;
          const gy = g.y + g.oy + it.dy;

          if (g.reveal >= 0.45) {
            drawOutlinedGlyph(ctx, g, gx, gy, it.alpha, layout.accentStr);
          } else {
            drawSolidGlyph(ctx, g, gx, gy, it.alpha, layout.colorStr);
          }
        }
      }

      // Active character selection frame (tracks pointer selection or idle sweep), labels & specks
      const pointerIdx = pointer.dragIdx !== -1 ? pointer.dragIdx : pointer.activeIdx;
      const activeIdx = pointerIdx !== -1 ? pointerIdx : sweepIdx;
      const nextSource = pointerIdx !== -1 ? 'pointer' : sweepIdx !== -1 ? 'sweep' : 'none';
      const activeGlyph = activeIdx !== -1 ? glyphs[activeIdx] : null;
      const showActiveUI = Boolean(activeGlyph && activeGlyph.ch.trim());

      const dragOwner = getDragOwner();
      const anotherSelectionActive = Boolean(
        hasAnySelection(container) || (dragOwner && dragOwner !== container)
      );
      const handedOffToOtherSweep = Boolean(
        selBox.source === 'sweep' &&
          p.sweep &&
          idleGroup.wasIdle &&
          idleGroup.activeMember &&
          idleGroup.activeMember !== sweepMember
      );

      if (showActiveUI) {
        const padBox = 6;
        const tx = activeGlyph.x + activeGlyph.ox + activeGlyph.box.x - padBox;
        const ty = activeGlyph.y + activeGlyph.oy + activeGlyph.box.y - padBox;
        const tw = activeGlyph.box.w + padBox * 2;
        const th = activeGlyph.box.h + padBox * 2;

        if (handoffForSelf) {
          const rect = containerRect || container.getBoundingClientRect();
          selBox.x = handoffForSelf.x - rect.left;
          selBox.y = handoffForSelf.y - rect.top;
          selBox.w = handoffForSelf.w;
          selBox.h = handoffForSelf.h;
          selBox.radius = 0;
          selBox.alpha = 1;
          selBox.accentRgb = handoffForSelf.accentRgb ? [...handoffForSelf.accentRgb] : null;
        }

        if (!handoffForSelf && selBox.alpha < 0.06 && nextSource === 'pointer') {
          // Morph smoothly out of the 32x32 cursor circle into the character rectangle
          selBox.x = pointer.x - 16;
          selBox.y = pointer.y - 16;
          selBox.w = 32;
          selBox.h = 32;
          selBox.radius = 16;
          selBox.accentRgb = null;
        } else if (!handoffForSelf && selBox.alpha < 0.06) {
          selBox.x = tx;
          selBox.y = ty;
          selBox.w = tw;
          selBox.h = th;
          selBox.radius = 0;
          selBox.accentRgb = null;
        } else {
          const boxLerp = 1 - Math.exp(-20 * dt);
          selBox.x += (tx - selBox.x) * boxLerp;
          selBox.y += (ty - selBox.y) * boxLerp;
          selBox.w += (tw - selBox.w) * boxLerp;
          selBox.h += (th - selBox.h) * boxLerp;
          selBox.radius += (0 - selBox.radius) * Math.min(1, boxLerp * 1.15);
          if (nextSource === 'pointer') {
            selBox.accentRgb = null;
          } else if (selBox.accentRgb) {
            const colorLerp = 1 - Math.exp(-16 * dt);
            selBox.accentRgb[0] += (layout.accentRgb[0] - selBox.accentRgb[0]) * colorLerp;
            selBox.accentRgb[1] += (layout.accentRgb[1] - selBox.accentRgb[1]) * colorLerp;
            selBox.accentRgb[2] += (layout.accentRgb[2] - selBox.accentRgb[2]) * colorLerp;
            if (
              Math.abs(layout.accentRgb[0] - selBox.accentRgb[0]) < 0.5 &&
              Math.abs(layout.accentRgb[1] - selBox.accentRgb[1]) < 0.5 &&
              Math.abs(layout.accentRgb[2] - selBox.accentRgb[2]) < 0.5
            ) {
              selBox.accentRgb = null;
            }
          }
        }
        selBox.source = nextSource;
        selBox.alpha = Math.min(1, selBox.alpha + dt * (nextSource === 'pointer' ? 14 : 9));
      } else if (anotherSelectionActive || handedOffToOtherSweep) {
        // Guarantee strictly one character selection exists across connected instances and overlays
        selBox.alpha = 0;
        selBox.source = 'none';
        selBox.radius = 0;
        selBox.accentRgb = null;
      } else {
        if (selBox.source === 'pointer' && selBox.alpha > 0.02) {
          // Morph cleanly back from character rectangle toward the 32x32 circle cursor
          const shrinkLerp = 1 - Math.exp(-16 * dt);
          const cx = pointer.x - 16;
          const cy = pointer.y - 16;
          selBox.x += (cx - selBox.x) * shrinkLerp;
          selBox.y += (cy - selBox.y) * shrinkLerp;
          selBox.w += (32 - selBox.w) * shrinkLerp;
          selBox.h += (32 - selBox.h) * shrinkLerp;
          selBox.radius += (16 - selBox.radius) * shrinkLerp;
        }
        selBox.alpha = Math.max(0, selBox.alpha - dt * 10);
        if (selBox.alpha <= 0.01) {
          selBox.source = 'none';
          selBox.radius = 0;
          selBox.accentRgb = null;
        }
      }

      if (selBox.alpha > 0.01) {
        const boxRgb = selBox.accentRgb
          ? [
              Math.round(selBox.accentRgb[0]),
              Math.round(selBox.accentRgb[1]),
              Math.round(selBox.accentRgb[2]),
            ]
          : layout.accentRgb;
        const boxAccentStr = selBox.accentRgb
          ? `rgb(${boxRgb[0]}, ${boxRgb[1]}, ${boxRgb[2]})`
          : layout.accentStr;

        // Blinking square speck particles both inside and outside the active selection box
        if (p.specks > 0 && showActiveUI) {
          ctx.save();
          for (let i = 0; i < speckParticles.length; i += 1) {
            const sp = speckParticles[i];
            sp.rx += (sp.vx * dt) / Math.max(selBox.w, 40);
            sp.ry += (sp.vy * dt) / Math.max(selBox.h, 40);
            sp.life += dt * 1.2;
            if (sp.life > 1 || sp.rx < -0.52 || sp.rx > 1.52 || sp.ry < -0.42 || sp.ry > 1.42) {
              spawnSpeck(sp, false);
            }
            const blink = Math.sin(sp.life * Math.PI) * (0.45 + 0.55 * Math.sin(elapsedSec * 9 + sp.phase));
            const alphaVal = clamp(blink, 0, 1) * selBox.alpha;
            if (alphaVal <= 0.05) continue;
            const px = selBox.x + sp.rx * selBox.w;
            const py = selBox.y + sp.ry * selBox.h;
            const sz = sp.size;
            ctx.globalAlpha = alphaVal;
            ctx.fillStyle = sp.accent ? boxAccentStr : layout.colorStr;
            ctx.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), Math.round(sz), Math.round(sz));
          }
          ctx.restore();
        }

        // Morphing circle-to-rectangle selection cursor frame matching text color
        if (p.selection) {
          ctx.save();
          ctx.globalAlpha = selBox.alpha;
          ctx.strokeStyle = `rgba(${boxRgb[0]}, ${boxRgb[1]}, ${boxRgb[2]}, 0.85)`;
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

          // Crisp corner ticks grow cleanly as the circle squares into a rectangle
          const tick = 7 * (1 - clamp(selBox.radius / 12, 0, 1));
          if (tick > 0.6) {
            ctx.strokeStyle = boxAccentStr;
            ctx.lineWidth = 2;
            ctx.beginPath();
            // Top-left
            ctx.moveTo(selBox.x, selBox.y + tick);
            ctx.lineTo(selBox.x, selBox.y);
            ctx.lineTo(selBox.x + tick, selBox.y);
            // Top-right
            ctx.moveTo(selBox.x + selBox.w - tick, selBox.y);
            ctx.lineTo(selBox.x + selBox.w, selBox.y);
            ctx.lineTo(selBox.x + selBox.w, selBox.y + tick);
            // Bottom-right
            ctx.moveTo(selBox.x + selBox.w, selBox.y + selBox.h - tick);
            ctx.lineTo(selBox.x + selBox.w, selBox.y + selBox.h);
            ctx.lineTo(selBox.x + selBox.w - tick, selBox.y + selBox.h);
            // Bottom-left
            ctx.moveTo(selBox.x + tick, selBox.y + selBox.h);
            ctx.lineTo(selBox.x, selBox.y + selBox.h);
            ctx.lineTo(selBox.x, selBox.y + selBox.h - tick);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Technical measurement labels
        if (p.labels && activeGlyph) {
          ctx.save();
          ctx.globalAlpha = selBox.alpha;
          ctx.font = '10px "Space Mono", monospace';
          if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
          ctx.textBaseline = 'bottom';
          ctx.textAlign = 'left';

          const gw = Math.round(activeGlyph.box.w);
          const gh = Math.round(activeGlyph.box.h);
          const isDragged =
            Math.abs(activeGlyph.ox) > 1 || Math.abs(activeGlyph.oy) > 1;
          const labelText = isDragged
            ? `${activeGlyph.ch} · Δ${Math.round(activeGlyph.ox)},${Math.round(activeGlyph.oy)}`
            : `${activeGlyph.ch} · ${gw}×${gh}`;

          const tw = ctx.measureText(labelText).width;
          const pillW = tw + 10;
          const pillH = 16;
          const minX = isFixedCanvas ? -containerRect.left + 8 : -layout.padLeft + 6;
          const maxX = Math.max(
            minX,
            isFixedCanvas
              ? layout.vw - containerRect.left - pillW - 8
              : layout.width + layout.padRight - pillW - 6
          );
          const minY = isFixedCanvas ? -containerRect.top + 8 : -LOCAL_PAD_Y + 6;
          const maxY = Math.max(
            minY,
            isFixedCanvas
              ? layout.vh - containerRect.top - pillH - 8
              : layout.height + LOCAL_PAD_Y - pillH - 6
          );
          const lx = clamp(selBox.x, minX, maxX);
          const aboveY = selBox.y - pillH - 4;
          const checkOccludedAbove = () => {
            if (isDragged) return false;
            if (occludedAboveCache.has(activeIdx)) return occludedAboveCache.get(activeIdx);
            const rect = containerRect || container.getBoundingClientRect();
            const vy = rect.top + aboveY + pillH * 0.5;
            const samples = [lx + pillW * 0.25, lx + pillW * 0.75];
            let hit = false;
            for (let si = 0; si < samples.length; si += 1) {
              const vx = rect.left + samples[si];
              const topEl = document.elementFromPoint(vx, vy);
              if (
                topEl &&
                topEl !== container &&
                !container.contains(topEl) &&
                !topEl.contains(container) &&
                topEl.closest('button, a, header, [data-tech-text], [data-tech-frame], img, p, h1, h2, h3, figure')
              ) {
                hit = true;
                break;
              }
            }
            occludedAboveCache.set(activeIdx, hit);
            return hit;
          };
          const belowY = Math.min(maxY, selBox.y + selBox.h + 4);
          const ly = aboveY >= minY && !checkOccludedAbove() ? aboveY : belowY;

          ctx.fillStyle =
            document.documentElement.dataset.theme === 'dark'
              ? 'rgba(6, 32, 43, 0.92)'
              : 'rgba(245, 238, 221, 0.94)';
          ctx.fillRect(lx, ly, pillW, pillH);
          ctx.strokeStyle = `rgba(${boxRgb[0]}, ${boxRgb[1]}, ${boxRgb[2]}, 0.7)`;
          ctx.lineWidth = 1;
          ctx.strokeRect(lx, ly, pillW, pillH);
          ctx.fillStyle = layout.colorStr;
          ctx.fillText(labelText, lx + 5, ly + pillH - 3);
          ctx.restore();
        }
      }

      ctx.restore();
    }

    const ro = new ResizeObserver(() => rebuildLayout());
    ro.observe(container);
    ro.observe(measureEl);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isInView = entry.isIntersecting;
              if (isInView) {
                ensureRunning();
              } else if (pointer.dragIdx === -1) {
                pointer.inside = false;
                pointer.activeIdx = -1;
                setSelectionOwner(container, false);
              }
            },
            { rootMargin: '320px' }
          )
        : null;
    io?.observe(container);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!destroyed) rebuildLayout();
      });
    }
    rebuildLayout();

    container.__techTextZ = cachedZIndex;
    container.__techTextWake = ensureRunning;
    container.__techTextHasHit = (clientX, clientY) => {
      if (!layout || !isInView) return false;
      const { x: lx, y: ly } = toLocalCoords(clientX, clientY);
      return findSelectedGlyph(lx, ly) !== -1;
    };

    const moveCaptureOpts = { capture: true, passive: true };
    const touchPassiveFalseOpts = { passive: false };
    window.addEventListener('resize', rebuildLayout);
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, moveCaptureOpts);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('touchstart', onTouchStart, touchPassiveFalseOpts);
    window.addEventListener('touchmove', onTouchMove, touchPassiveFalseOpts);
    document.addEventListener('mouseout', onPointerLeaveWindow);
    window.addEventListener('blur', onPointerLeaveWindow);

    if (propsRef.current.ready) ensureRunning();

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      unregisterSweepMember();
      delete container.__techTextHasHit;
      delete container.__techTextWake;
      delete container.__techTextZ;
      setSelectionOwner(container, false);
      setDragOwner(container, false);
      container.removeAttribute('data-tech-floating');
      window.removeEventListener('resize', rebuildLayout);
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('mouseout', onPointerLeaveWindow);
      window.removeEventListener('blur', onPointerLeaveWindow);
    };
  }, [text, fontFamily, fontSize, fontWeight, letterSpacing, color, accentColor, align, sweepGroup]);

  const alignClass =
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  return (
    <div
      ref={containerRef}
      data-tech-text="true"
      className={`pointer-events-none relative select-none ${alignClass} ${className}`}
      style={{
        ...style,
        ...(fontFamily ? { fontFamily } : {}),
        ...(typeof fontSize === 'number' ? { fontSize: `${fontSize}px` } : {}),
        ...(fontWeight ? { fontWeight } : {}),
        ...(letterSpacing !== undefined ? { letterSpacing } : {}),
        ...(color ? { color } : {}),
      }}
    >
      {/* Hidden typography probe preserving exact responsive layout height & computed font styles */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible block whitespace-pre"
      >
        {text}
      </span>
      <span className="sr-only">{text}</span>

      {/* Container-local canvas at rest; promotes to viewport-fixed while dragging letters */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 block"
        style={{ letterSpacing: '0px' }}
      />
    </div>
  );
}
