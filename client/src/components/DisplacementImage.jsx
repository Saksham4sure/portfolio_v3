import { useEffect, useRef, useState } from 'react';
import { bindImagePointer } from '../lib/imageTouch.js';

const VS = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FS = `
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
      scaled.y = (uv.y - 0.5) * s + 0.5;
    } else {
      float s = rRatio / iRatio;
      scaled.x = (uv.x - 0.5) * s + 0.5;
    }
    return scaled;
  }

  void main() {
    vec2 d = v_uv - u_mouse;
    float dist = length(d * vec2(u_res.x / max(u_res.y, 1.0), 1.0));
    float ripple = sin(dist * 28.0 - u_time * 5.0) * exp(-dist * 4.5);
    vec2 disp = normalize(d + vec2(0.0001)) * ripple * 0.014 * u_hover;

    float zoom = mix(1.0, 1.055, u_hover);
    vec2 zUv = (v_uv - 0.5) / zoom + 0.5;
    vec2 baseUv = coverUv(zUv + disp, u_res, u_imgRes);

    // Subtle RGB chromatic split on displacement peak
    float ca = ripple * 0.005 * u_hover;
    float r = texture2D(u_tex, clamp(baseUv + vec2(ca, 0.0), 0.001, 0.999)).r;
    float g = texture2D(u_tex, clamp(baseUv, 0.001, 0.999)).g;
    float b = texture2D(u_tex, clamp(baseUv - vec2(ca, 0.0), 0.001, 0.999)).b;
    vec3 col = vec3(r, g, b);

    // Slight archival desaturation at rest, richer tone on hover
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(lum), col, mix(0.78, 1.02, u_hover));

    // Tiny burnt-orange edge warmth on peak ripple
    col = mix(col, vec3(0.769, 0.420, 0.259), abs(ripple) * 0.18 * u_hover);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function buildShader(gl, type, src) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/**
 * Interactive project image with WebGL fluid ripple displacement on desktop hover
 * and mobile touch pulse. Automatically falls back to crisp CSS zoom/contrast/sheen
 * when WebGL or CORS is unavailable.
 */
export default function DisplacementImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  cursorLabel = 'VIEW',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [shaderReady, setShaderReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || !src) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setShaderReady(false);
      return undefined;
    }

    const gl =
      canvas.getContext('webgl', { alpha: false, antialias: false }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) {
      setShaderReady(false);
      return bindImagePointer(wrap);
    }

    let disposed = false;
    let rafId = 0;
    let active = false;
    let touchMode = false;
    let ready = false;
    const imgSize = { w: 1, h: 1 };
    const state = { mx: 0.5, my: 0.5, tx: 0.5, ty: 0.5, h: 0, th: 0 };

    const vs = buildShader(gl, gl.VERTEX_SHADER, VS);
    const fs = buildShader(gl, gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) {
      setShaderReady(false);
      return bindImagePointer(wrap);
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setShaderReady(false);
      return bindImagePointer(wrap);
    }

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const pos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(prog, 'u_tex');
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uImgRes = gl.getUniformLocation(prog, 'u_imgRes');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uHover = gl.getUniformLocation(prog, 'u_hover');
    const uTime = gl.getUniformLocation(prog, 'u_time');

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const startTime = performance.now();
    const drawFrame = (now) => {
      if (!ready || disposed) return;
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uTex, 0);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uImgRes, imgSize.w, imgSize.h);
      gl.uniform2f(uMouse, state.mx, state.my);
      gl.uniform1f(uHover, state.h);
      gl.uniform1f(uTime, (now - startTime) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (now) => {
      if (disposed) return;
      const posEase = touchMode ? 0.18 : 0.1;
      const hoverEase = touchMode ? (state.th > state.h ? 0.18 : 0.06) : 0.08;
      state.mx += (state.tx - state.mx) * posEase;
      state.my += (state.ty - state.my) * posEase;
      state.h += (state.th - state.h) * hoverEase;
      drawFrame(now);
      if (active || state.h > 0.005) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        state.h = 0;
        drawFrame(now);
      }
    };

    const ensureLoop = () => {
      if (!rafId && ready) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      try {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        imgSize.w = img.naturalWidth || 1;
        imgSize.h = img.naturalHeight || 1;
        ready = true;
        resize();
        drawFrame(performance.now());
        setShaderReady(true);
      } catch {
        setShaderReady(false);
      }
    };
    img.onerror = () => {
      if (!disposed) setShaderReady(false);
    };
    img.src = src;

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      if (!ready) return;
      resize();
      drawFrame(performance.now());
    }) : null;
    ro?.observe(wrap);

    const onContextLost = (e) => {
      e.preventDefault();
      if (!disposed) setShaderReady(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const unbindPointer = bindImagePointer(wrap, {
      onActivate: (nx, ny, isTouch) => {
        touchMode = isTouch;
        state.tx = nx;
        state.ty = ny;
        if (state.h < 0.06) {
          state.mx = nx;
          state.my = ny;
        }
        state.th = 1;
        active = true;
        ensureLoop();
      },
      onDeactivate: (isTouch) => {
        touchMode = isTouch;
        state.th = 0;
        active = false;
        ensureLoop();
      },
    });

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      unbindPointer();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src]);

  return (
    <div
      ref={wrapRef}
      data-cursor-label={cursorLabel}
      className={`group relative touch-pan-y select-none overflow-hidden bg-[#171715] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          shaderReady
            ? 'opacity-0'
            : 'opacity-100 saturate-[0.78] group-hover:scale-[1.045] group-hover:saturate-100 group-data-[touch-active=true]:scale-[1.045] group-data-[touch-active=true]:saturate-100'
        } ${imgClassName}`}
      />
      {!shaderReady && (
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at var(--touch-x, 50%) var(--touch-y, 50%), rgba(196,107,66,0.28), transparent 56%)',
          }}
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500 group-data-[touch-active=true]:opacity-100"
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
          shaderReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
