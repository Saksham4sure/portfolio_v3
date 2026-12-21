import { useEffect, useRef, useState } from 'react';
import { bindImagePointer } from '../lib/imageTouch.js';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform sampler2D u_tex;
  uniform vec2 u_res;
  uniform vec2 u_imgRes;
  uniform vec2 u_mouse;
  uniform float u_hover;
  uniform float u_time;
  varying vec2 v_uv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 imgRes) {
    float rRatio = res.x / max(res.y, 1.0);
    float iRatio = imgRes.x / max(imgRes.y, 1.0);
    vec2 scaled = uv;
    if (rRatio > iRatio) {
      float s = iRatio / rRatio;
      scaled.y = (uv.y - 0.16) * s + 0.16;
    } else {
      float s = rRatio / iRatio;
      scaled.x = (uv.x - 0.5) * s + 0.5;
    }
    return clamp(scaled, 0.0, 1.0);
  }

  void main() {
    vec2 uv = v_uv;
    vec2 diff = uv - u_mouse;
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 aspectDiff = vec2(diff.x * aspect, diff.y);
    float dist = length(aspectDiff);

    float wave = sin(dist * 24.0 - u_time * 4.2) * exp(-dist * 3.8);
    float pull = exp(-dist * 4.3);
    vec2 offset = normalize(diff + vec2(0.0001)) * (wave * 0.019 + pull * 0.025) * u_hover;

    float zoom = mix(1.0, 1.038, u_hover);
    vec2 zUv = (uv - 0.5) / zoom + 0.5;
    vec2 sampleUv = coverUv(zUv + offset, u_res, u_imgRes);
    vec3 col = texture2D(u_tex, sampleUv).rgb;

    // Silver-gelatin monochrome conversion with crisp contrast
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    lum = smoothstep(0.08, 0.92, lum);
    lum = pow(lum, 1.04);

    // Subtle halftone dot-matrix raster
    float gridSize = max(5.0, u_res.x / 88.0);
    vec2 cell = fract(gl_FragCoord.xy / gridSize) - 0.5;
    float cellDist = length(cell);
    float dotRadius = mix(0.08, 0.58, lum);
    float halftone = 1.0 - smoothstep(dotRadius - 0.08, dotRadius + 0.08, cellDist);

    // Blend clean monochrome photo with crisp editorial dot-matrix texture
    float mixed = mix(lum, halftone * (0.28 + lum * 0.72), 0.34);

    // Deep obsidian shadows & warm chalk highlights
    vec3 baseDark = vec3(0.039, 0.039, 0.036);
    vec3 baseLight = vec3(0.914, 0.898, 0.867);
    vec3 outCol = mix(baseDark, baseLight, mixed);

    // Selective burnt-orange highlight band following displaced cursor aura
    vec3 burntOrange = vec3(0.769, 0.420, 0.259);
    float aura = exp(-dist * 3.2) * u_hover;
    float warmMask = smoothstep(0.28, 0.74, lum) * (0.26 + 0.72 * aura);
    outCol = mix(outCol, burntOrange, warmMask * 0.42);

    // Subtle horizontal scanline modulation
    float scan = sin(gl_FragCoord.y * 1.15) * 0.025;
    outCol += scan;

    // Subtle archival edge vignette
    float vig = smoothstep(0.95, 0.26, length((uv - 0.5) * vec2(1.05, 0.95)));
    outCol *= mix(0.74, 1.0, vig);

    gl_FragColor = vec4(outCol, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Monochrome halftone / dot-matrix portrait with real-time WebGL cursor- and
 * touch-reactive displacement and selective burnt-orange highlight wash.
 * Gracefully degrades to a crisp CSS halftone monochrome portrait with touch
 * pulse response on reduced motion, CORS-restricted images, or non-WebGL browsers.
 */
export default function HalftonePortrait({ src, alt, className = '', cursorLabel = 'INSPECT' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglActive, setWebglActive] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || !src) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setWebglActive(false);
      return undefined;
    }

    const gl =
      canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'default' }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) {
      setWebglActive(false);
      return bindImagePointer(wrap);
    }

    let disposed = false;
    let rafId = 0;
    let visible = true;
    let imgReady = false;
    let touchMode = false;
    const imgSize = { w: 1, h: 1 };
    const mouse = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35, hover: 0, thover: 0 };

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglActive(false);
      return bindImagePointer(wrap);
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglActive(false);
      return bindImagePointer(wrap);
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(program, 'u_tex');
    const uRes = gl.getUniformLocation(program, 'u_res');
    const uImgRes = gl.getUniformLocation(program, 'u_imgRes');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uHover = gl.getUniformLocation(program, 'u_hover');
    const uTime = gl.getUniformLocation(program, 'u_time');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 1.75);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      try {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        imgSize.w = img.naturalWidth || 1;
        imgSize.h = img.naturalHeight || 1;
        imgReady = true;
        resize();
        setWebglActive(true);
      } catch {
        setWebglActive(false);
      }
    };
    img.onerror = () => {
      if (!disposed) setWebglActive(false);
    };
    img.src = src;

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(wrap);

    const onContextLost = (e) => {
      e.preventDefault();
      if (!disposed) setWebglActive(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const unbindPointer = bindImagePointer(wrap, {
      onActivate: (nx, ny, isTouch) => {
        touchMode = isTouch;
        mouse.tx = nx;
        mouse.ty = ny;
        if (mouse.hover < 0.06) {
          mouse.x = nx;
          mouse.y = ny;
        }
        mouse.thover = 1;
      },
      onDeactivate: (isTouch) => {
        touchMode = isTouch;
        mouse.thover = 0;
      },
    });

    const startTime = performance.now();
    const render = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(render);
      if (!visible || !imgReady || document.hidden) return;

      const posEase = touchMode ? 0.16 : 0.1;
      const hoverEase = touchMode ? (mouse.thover > mouse.hover ? 0.16 : 0.06) : 0.085;
      mouse.x += (mouse.tx - mouse.x) * posEase;
      mouse.y += (mouse.ty - mouse.y) * posEase;
      mouse.hover += (mouse.thover - mouse.hover) * hoverEase;

      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uTex, 0);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uImgRes, imgSize.w, imgSize.h);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uHover, mouse.hover);
      gl.uniform1f(uTime, (now - startTime) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      unbindPointer();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src]);

  return (
    <div
      ref={wrapRef}
      data-cursor-label={cursorLabel}
      className={`group relative touch-pan-y select-none overflow-hidden bg-[#111110] ${className}`}
    >
      {/* Always-mounted semantic image fallback */}
      <img
        src={src}
        alt={alt}
        width={900}
        height={1200}
        decoding="async"
        fetchPriority="high"
        className={`portrait-mono h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.055] group-data-[touch-active=true]:scale-[1.055] ${
          webglActive ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {!webglActive && (
        <>
          <div
            aria-hidden="true"
            className="portrait-halftone-fallback pointer-events-none absolute inset-0 opacity-45 transition-opacity duration-500 group-hover:opacity-60 group-data-[touch-active=true]:opacity-65"
          />
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle at var(--touch-x, 70%) var(--touch-y, 25%), rgba(196,107,66,0.34), transparent 58%)',
            }}
            className="pointer-events-none absolute inset-0 opacity-75 mix-blend-screen transition-opacity duration-500 group-hover:opacity-100 group-data-[touch-active=true]:opacity-100"
          />
        </>
      )}

      {/* WebGL Halftone & Displacement Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
          webglActive ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
