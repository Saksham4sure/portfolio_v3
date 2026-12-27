import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { lockScroll } from '../lib/scrollLock.js';

const ASPECT_PRESETS = [
  { id: 'preview', label: 'Preview', ratioLabel: '1 : 1.05', value: 1 / 1.05 },
  { id: 'square', label: 'Square', ratioLabel: '1 : 1', value: 1 },
  { id: 'portrait', label: 'Portrait', ratioLabel: '4 : 5', value: 0.8 },
  { id: 'landscape', label: 'Landscape', ratioLabel: '4 : 3', value: 4 / 3 },
];

const WIDTH_PRESETS = [600, 800, 1200];

const FORMAT_OPTIONS = [
  { mime: 'image/webp', ext: 'webp', label: 'WebP', quality: 0.88 },
  { mime: 'image/jpeg', ext: 'jpg', label: 'JPEG', quality: 0.9 },
  { mime: 'image/png', ext: 'png', label: 'PNG', quality: undefined },
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function canvasToBlobAsync(canvas, mime, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

/**
 * Zero-dependency Crop & Resize modal tailored for Skill Hover Preview images.
 * Supports drag-to-pan (mouse & touch), zoom slider/wheel, aspect presets
 * (defaulting to the exact 1:1.05 hover preview ratio), cover/contain fit,
 * resize width presets/custom px, and format selection (WebP / JPEG / PNG).
 */
export default function SkillImageCropperModal({
  file = null,
  imageUrl = '',
  skillTitle = 'Skill',
  uploading = false,
  onCancel,
  onConfirm,
}) {
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const dragRef = useRef(null);
  const imgRef = useRef(null);

  const [sourceUrl, setSourceUrl] = useState('');
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [boxSize, setBoxSize] = useState({ w: 0, h: 0 });
  const [loadError, setLoadError] = useState('');
  const [exportError, setExportError] = useState('');
  const [processing, setProcessing] = useState(false);

  const [aspectId, setAspectId] = useState('preview');
  const [fitMode, setFitMode] = useState('cover');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [outputWidth, setOutputWidth] = useState(800);
  const [formatMime, setFormatMime] = useState('image/webp');
  const [showGrid, setShowGrid] = useState(true);

  const isRemote = !file && Boolean(imageUrl);
  const aspectPreset = useMemo(
    () => ASPECT_PRESETS.find((p) => p.id === aspectId) || ASPECT_PRESETS[0],
    [aspectId]
  );
  const formatOption = useMemo(
    () => FORMAT_OPTIONS.find((f) => f.mime === formatMime) || FORMAT_OPTIONS[0],
    [formatMime]
  );
  const clampedOutW = useMemo(() => {
    const num = Number(outputWidth);
    if (!Number.isFinite(num)) return 800;
    return clamp(Math.round(num), 200, 2400);
  }, [outputWidth]);
  const outH = Math.max(1, Math.round(clampedOutW / aspectPreset.value));

  // Lock page scroll and wire Escape close
  useEffect(() => {
    const release = lockScroll();
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !uploading && !processing) onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      release();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onCancel, processing, uploading]);

  // Create/revoke object URL for local File uploads
  useEffect(() => {
    setLoadError('');
    setExportError('');
    setNaturalSize({ w: 0, h: 0 });
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    if (file) {
      const url = URL.createObjectURL(file);
      setSourceUrl(url);
      return () => URL.revokeObjectURL(url);
    }

    setSourceUrl(imageUrl || '');
    return undefined;
  }, [file, imageUrl]);

  // Track rendered crop frame size accurately for pan clamping & export math
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const measure = () => {
      const r = frame.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setBoxSize({ w: r.width, h: r.height });
      }
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(frame);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [aspectId]);

  const computeGeometry = useCallback(
    (nextZoom = zoom, nextOffset = offset) => {
      if (!naturalSize.w || !naturalSize.h || !boxSize.w || !boxSize.h) return null;
      const baseScale =
        fitMode === 'contain'
          ? Math.min(boxSize.w / naturalSize.w, boxSize.h / naturalSize.h)
          : Math.max(boxSize.w / naturalSize.w, boxSize.h / naturalSize.h);
      const scale = baseScale * nextZoom;
      const dispW = naturalSize.w * scale;
      const dispH = naturalSize.h * scale;
      const maxX = Math.max(0, (dispW - boxSize.w) * 0.5);
      const maxY = Math.max(0, (dispH - boxSize.h) * 0.5);
      const x = clamp(nextOffset.x, -maxX, maxX);
      const y = clamp(nextOffset.y, -maxY, maxY);
      const left = (boxSize.w - dispW) * 0.5 + x;
      const top = (boxSize.h - dispH) * 0.5 + y;
      return { scale, dispW, dispH, maxX, maxY, x, y, left, top };
    },
    [boxSize.h, boxSize.w, fitMode, naturalSize.h, naturalSize.w, offset, zoom]
  );

  const geom = useMemo(() => computeGeometry(), [computeGeometry]);

  // Keep offset clamped whenever box, zoom, aspect, or fitMode changes
  useEffect(() => {
    if (!geom) return;
    if (Math.abs(geom.x - offset.x) > 0.1 || Math.abs(geom.y - offset.y) > 0.1) {
      setOffset({ x: geom.x, y: geom.y });
    }
  }, [geom, offset.x, offset.y]);

  const handlePointerDown = (e) => {
    if (!geom || uploading || processing) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: geom.x,
      originY: geom.y,
    };
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const next = computeGeometry(zoom, { x: drag.originX + dx, y: drag.originY + dy });
    if (next) setOffset({ x: next.x, y: next.y });
  };

  const handlePointerUp = (e) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      dragRef.current = null;
    }
  };

  // Attach non-passive wheel listener so scroll-to-zoom never scrolls the modal backdrop
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const onWheel = (e) => {
      if (!naturalSize.w || uploading || processing) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => clamp(Number((z + step).toFixed(2)), 1, 3));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [naturalSize.w, processing, uploading]);

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setExportError('');
  };

  const handleApply = async () => {
    const img = imgRef.current;
    if (!img || !geom || !naturalSize.w || !naturalSize.h) return;

    setProcessing(true);
    setExportError('');
    try {
      const canvas = document.createElement('canvas');
      canvas.width = clampedOutW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable in this browser.');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (fitMode === 'contain' || formatOption.mime === 'image/jpeg') {
        ctx.fillStyle = '#111110';
        ctx.fillRect(0, 0, clampedOutW, outH);
      }

      if (fitMode === 'contain') {
        const rx = clampedOutW / boxSize.w;
        const ry = outH / boxSize.h;
        ctx.drawImage(img, geom.left * rx, geom.top * ry, geom.dispW * rx, geom.dispH * ry);
      } else {
        const rawSrcW = boxSize.w / geom.scale;
        const rawSrcH = boxSize.h / geom.scale;
        const srcW = Math.min(naturalSize.w, rawSrcW);
        const srcH = Math.min(naturalSize.h, rawSrcH);
        const srcX = clamp(-geom.left / geom.scale, 0, Math.max(0, naturalSize.w - srcW));
        const srcY = clamp(-geom.top / geom.scale, 0, Math.max(0, naturalSize.h - srcH));
        ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, clampedOutW, outH);
      }

      let blob = await canvasToBlobAsync(canvas, formatOption.mime, formatOption.quality);
      let usedExt = formatOption.ext;
      let usedMime = formatOption.mime;
      if (!blob) {
        blob = await canvasToBlobAsync(canvas, 'image/jpeg', 0.9);
        usedExt = 'jpg';
        usedMime = 'image/jpeg';
      }
      if (!blob) throw new Error('Failed to encode cropped image.');

      if (blob.size > 5 * 1024 * 1024) {
        throw new Error(
          `Cropped image is ${formatBytes(blob.size)} (exceeds 5 MB limit). Reduce width or switch to WebP/JPEG.`
        );
      }

      const baseName = String(skillTitle || 'skill')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'skill';
      const outFile = new File([blob], `${baseName}-${clampedOutW}x${outH}.${usedExt}`, {
        type: usedMime,
      });

      await onConfirm?.(outFile);
    } catch (err) {
      if (err?.name === 'SecurityError') {
        setExportError(
          'This external image blocks browser cropping (CORS). Please upload the image file locally to crop and resize it.'
        );
      } else {
        setExportError(err?.message || 'Failed to crop image.');
      }
    } finally {
      setProcessing(false);
    }
  };

  const busy = processing || uploading;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-crop-modal-title"
      data-lenis-prevent
      onClick={() => {
        if (!busy) onCancel?.();
      }}
      className="fixed inset-0 z-[140] flex items-center justify-center overflow-y-auto bg-[#090909]/88 p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl border border-[rgba(233,229,221,0.16)] bg-[#111110] text-[#E9E5DD]"
      >
        <span aria-hidden="true" className="block h-[2px] w-full bg-[#C46B42]" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[rgba(233,229,221,0.12)] px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#C46B42] uppercase">
              Skill Image Studio
            </p>
            <h3
              id="skill-crop-modal-title"
              className="truncate font-display text-2xl tracking-[0.01em] uppercase"
            >
              Crop &amp; Resize — {skillTitle || 'Skill'}
            </h3>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="shrink-0 cursor-pointer font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase transition-colors hover:text-[#E9E5DD] disabled:opacity-40"
          >
            Cancel [Esc]
          </button>
        </div>

        {/* Body: Interactive Stage + Controls */}
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
          {/* Interactive Crop Stage */}
          <div className="flex flex-col items-center justify-center gap-3 lg:col-span-7">
            <div
              ref={stageRef}
              className="flex w-full items-center justify-center border border-[rgba(233,229,221,0.12)] bg-[#090909] p-5 sm:p-7"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(233,229,221,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(233,229,221,0.04) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              <div
                ref={frameRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  aspectRatio: String(aspectPreset.value),
                  width: aspectPreset.value >= 1 ? 'min(100%, 400px)' : 'min(100%, 340px)',
                }}
                className={`relative select-none touch-none overflow-hidden border border-[#C46B42]/75 bg-[#111110] ${
                  naturalSize.w ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
              >
                {sourceUrl && (
                  <img
                    ref={imgRef}
                    src={sourceUrl}
                    alt=""
                    draggable={false}
                    crossOrigin={isRemote && /^https?:\/\//i.test(sourceUrl) ? 'anonymous' : undefined}
                    onLoad={(e) => {
                      const imgEl = e.currentTarget;
                      setLoadError('');
                      setNaturalSize({
                        w: imgEl.naturalWidth || 0,
                        h: imgEl.naturalHeight || 0,
                      });
                    }}
                    onError={() => {
                      setLoadError(
                        'Could not load this image for cropping. If it is hosted externally, upload the image file locally instead.'
                      );
                    }}
                    style={
                      geom
                        ? {
                            position: 'absolute',
                            left: `${geom.left}px`,
                            top: `${geom.top}px`,
                            width: `${geom.dispW}px`,
                            height: `${geom.dispH}px`,
                            maxWidth: 'none',
                          }
                        : { opacity: 0 }
                    }
                    className="pointer-events-none select-none"
                  />
                )}

                {/* Rule-of-thirds drafting overlay */}
                {showGrid && naturalSize.w > 0 && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    <span className="absolute inset-y-0 left-1/3 w-px bg-[#E9E5DD]/20" />
                    <span className="absolute inset-y-0 left-2/3 w-px bg-[#E9E5DD]/20" />
                    <span className="absolute inset-x-0 top-1/3 h-px bg-[#E9E5DD]/20" />
                    <span className="absolute inset-x-0 top-2/3 h-px bg-[#E9E5DD]/20" />
                  </div>
                )}

                {/* Corner registration ticks */}
                <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 border-l-2 border-t-2 border-[#C46B42]" />
                <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 border-r-2 border-t-2 border-[#C46B42]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-[#C46B42]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 border-[#C46B42]" />

                {!naturalSize.w && !loadError && (
                  <div className="flex h-full w-full items-center justify-center font-mono text-[10px] tracking-[0.16em] text-[#77736D] uppercase">
                    Loading image...
                  </div>
                )}
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#77736D] uppercase">
              <span>Drag to pan · Scroll to zoom</span>
              {naturalSize.w > 0 && (
                <span>
                  Source: {naturalSize.w}×{naturalSize.h}
                  {file ? ` · ${formatBytes(file.size)}` : ''}
                </span>
              )}
            </div>
          </div>

          {/* Right Controls Column */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div className="space-y-5">
              {/* Aspect Ratio Presets */}
              <div>
                <p className="mb-2 font-mono text-[10px] tracking-[0.16em] text-[#AAA69E] uppercase">
                  Crop Ratio
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ASPECT_PRESETS.map((preset) => {
                    const active = aspectId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAspectId(preset.id)}
                        className={`cursor-pointer border px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'border-[#C46B42] bg-[#C46B42]/15 text-[#E9E5DD]'
                            : 'border-[rgba(233,229,221,0.14)] bg-[#090909] text-[#AAA69E] hover:border-[rgba(233,229,221,0.3)] hover:text-[#E9E5DD]'
                        }`}
                      >
                        <span className="block font-mono text-[10px] uppercase">{preset.label}</span>
                        <span className="block font-mono text-[9px] text-[#77736D]">
                          {preset.ratioLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fit Mode */}
              <div>
                <p className="mb-2 font-mono text-[10px] tracking-[0.16em] text-[#AAA69E] uppercase">
                  Fit Mode
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'cover', label: 'Fill & Crop' },
                    { id: 'contain', label: 'Fit Inside' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setFitMode(mode.id);
                        setOffset({ x: 0, y: 0 });
                      }}
                      className={`cursor-pointer border px-2.5 py-2 font-mono text-[10px] uppercase transition-colors ${
                        fitMode === mode.id
                          ? 'border-[#C46B42] bg-[#C46B42]/15 text-[#E9E5DD]'
                          : 'border-[rgba(233,229,221,0.14)] bg-[#090909] text-[#AAA69E] hover:text-[#E9E5DD]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Zoom Slider */}
              <div>
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                  <span className="text-[#AAA69E]">Zoom</span>
                  <span className="text-[#C46B42] tabular-nums">{zoom.toFixed(2)}×</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoom((z) => clamp(Number((z - 0.1).toFixed(2)), 1, 3))}
                    className="h-7 w-7 shrink-0 cursor-pointer border border-[rgba(233,229,221,0.16)] bg-[#090909] font-mono text-xs text-[#E9E5DD] hover:border-[#C46B42]"
                  >
                    −
                  </button>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.02"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#C46B42]"
                  />
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoom((z) => clamp(Number((z + 0.1).toFixed(2)), 1, 3))}
                    className="h-7 w-7 shrink-0 cursor-pointer border border-[rgba(233,229,221,0.16)] bg-[#090909] font-mono text-xs text-[#E9E5DD] hover:border-[#C46B42]"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Output Resize Dimensions */}
              <div>
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                  <span className="text-[#AAA69E]">Resize Output (px)</span>
                  <span className="text-[#E9E5DD] tabular-nums">
                    {clampedOutW} × {outH}
                  </span>
                </div>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {WIDTH_PRESETS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setOutputWidth(w)}
                      className={`cursor-pointer border px-2.5 py-1 font-mono text-[10px] tabular-nums transition-colors ${
                        clampedOutW === w
                          ? 'border-[#C46B42] bg-[#C46B42]/15 text-[#E9E5DD]'
                          : 'border-[rgba(233,229,221,0.14)] bg-[#090909] text-[#AAA69E] hover:text-[#E9E5DD]'
                      }`}
                    >
                      {w}px
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <input
                    type="number"
                    min="200"
                    max="2400"
                    step="10"
                    aria-label="Output width in pixels"
                    value={outputWidth}
                    onChange={(e) => setOutputWidth(e.target.value)}
                    onBlur={() => setOutputWidth(clampedOutW)}
                    className="w-full border border-[rgba(233,229,221,0.16)] bg-[#090909] px-2.5 py-1.5 font-mono text-xs text-[#E9E5DD] outline-none focus:border-[#C46B42]"
                  />
                  <span className="font-mono text-[10px] text-[#77736D]">×</span>
                  <div className="border border-[rgba(233,229,221,0.1)] bg-[#090909]/60 px-2.5 py-1.5 font-mono text-xs text-[#77736D] tabular-nums">
                    {outH} px
                  </div>
                </div>
              </div>

              {/* Format & Helpers */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(233,229,221,0.1)] pt-4">
                <div className="flex items-center gap-1.5">
                  {FORMAT_OPTIONS.map((fmt) => (
                    <button
                      key={fmt.mime}
                      type="button"
                      onClick={() => setFormatMime(fmt.mime)}
                      className={`cursor-pointer border px-2 py-1 font-mono text-[9.5px] uppercase transition-colors ${
                        formatMime === fmt.mime
                          ? 'border-[#C46B42] bg-[#C46B42]/15 text-[#E9E5DD]'
                          : 'border-[rgba(233,229,221,0.14)] bg-[#090909] text-[#77736D] hover:text-[#E9E5DD]'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 font-mono text-[9.5px] uppercase">
                  <button
                    type="button"
                    onClick={() => setShowGrid((v) => !v)}
                    className="cursor-pointer text-[#AAA69E] hover:text-[#E9E5DD]"
                  >
                    {showGrid ? 'Hide Grid' : 'Show Grid'}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="cursor-pointer text-[#AAA69E] hover:text-[#C46B42]"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {(loadError || exportError) && (
              <p className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-mono text-[10px] leading-relaxed text-rose-200">
                {loadError || exportError}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 border-t border-[rgba(233,229,221,0.12)] pt-4">
              <button
                type="button"
                disabled={busy}
                onClick={onCancel}
                className="cursor-pointer border border-[rgba(233,229,221,0.18)] px-4 py-2 font-mono text-[10.5px] tracking-[0.14em] text-[#AAA69E] uppercase transition-colors hover:border-[#E9E5DD] hover:text-[#E9E5DD] disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy || !naturalSize.w || Boolean(loadError)}
                onClick={handleApply}
                className="cursor-pointer border border-[#C46B42] bg-[#C46B42] px-5 py-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[#090909] uppercase transition-colors hover:bg-[#d87c52] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? 'Uploading...' : 'Apply & Upload'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
