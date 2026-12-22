import { useEffect, useRef, useState } from 'react';
import sculptureArt from '../assets/hero-card-03.webp';
import sakshamPortrait from '../assets/saksham.webp';
import { useSite } from '../context/SiteContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import { bindImagePointer } from '../lib/imageTouch.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import TypeReveal from './TypeReveal.jsx';

const WARP_VS = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const WARP_FS = `
  precision mediump float;
  uniform sampler2D u_tex;
  uniform vec2 u_res;
  uniform vec2 u_imgRes;
  uniform vec2 u_mouse;
  uniform float u_hover;
  uniform float u_time;
  varying vec2 v_uv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
  }

  vec2 coverUv(vec2 uv, vec2 r, vec2 i) {
    float rr = r.x / max(r.y, 1.0);
    float ir = i.x / max(i.y, 1.0);
    vec2 s = uv;
    if (rr > ir) {
      float k = ir / rr;
      s.y = (uv.y - 0.14) * k + 0.14;
    } else {
      float k = rr / ir;
      s.x = (uv.x - 0.5) * k + 0.5;
    }
    return clamp(s, 0.002, 0.998);
  }

  void main() {
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 diff = v_uv - u_mouse;
    float dist = length(vec2(diff.x * aspect, diff.y));

    // Domain-warp field from the lab shader applied directly to portrait UVs
    vec2 nUv = v_uv * 3.4;
    float q = fbm(nUv + u_time * 0.18);
    float r = fbm(nUv + q * 1.4 - u_time * 0.12);
    float field = exp(-dist * 2.6) * u_hover;

    vec2 ripple = normalize(diff + vec2(0.0001)) * sin(dist * 22.0 - u_time * 4.2) * 0.018 * field;
    vec2 warpOffset = vec2(q - 0.5, r - 0.5) * 0.055 * field + ripple;
    vec2 uv = coverUv(v_uv + warpOffset, u_res, u_imgRes);

    // Subtle chromatic edge split where warped
    float ca = 0.006 * field;
    float red = texture2D(u_tex, clamp(uv + vec2(ca, 0.0), 0.002, 0.998)).r;
    float green = texture2D(u_tex, uv).g;
    float blue = texture2D(u_tex, clamp(uv - vec2(ca, 0.0), 0.002, 0.998)).b;
    float lum = dot(vec3(red, green, blue), vec3(0.299, 0.587, 0.114));
    lum = smoothstep(0.08, 0.94, lum);

    // Subtle topographic contour lines appearing inside the cursor warp zone
    float contour = 1.0 - smoothstep(0.02, 0.075, abs(fract(r * 9.0) - 0.5));
    vec3 col = mix(vec3(0.036), vec3(0.914, 0.898, 0.867), lum);
    vec3 orange = vec3(0.769, 0.420, 0.259);
    col = mix(col, orange, contour * field * 0.72);
    col += (hash(gl_FragCoord.xy + u_time) - 0.5) * 0.025;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileGl(gl, type, src) {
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
 * Interactive WebGL domain-warp portrait plate combining the lab's GLSL contour
 * warp shader directly over Saksham's monochrome photograph.
 */
function WarpPortrait({ src, alt, className = '' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || !src) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return bindImagePointer(wrap);

    const vs = compileGl(gl, gl.VERTEX_SHADER, WARP_VS);
    const fs = compileGl(gl, gl.FRAGMENT_SHADER, WARP_FS);
    if (!vs || !fs) return bindImagePointer(wrap);

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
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

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uTex = gl.getUniformLocation(prog, 'u_tex');
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uImgRes = gl.getUniformLocation(prog, 'u_imgRes');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uHover = gl.getUniformLocation(prog, 'u_hover');
    const uTime = gl.getUniformLocation(prog, 'u_time');

    let disposed = false;
    let loaded = false;
    let visible = true;
    let touchMode = false;
    let rafId = 0;
    const imgSize = { w: 1, h: 1 };
    const ptr = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35, h: 0, th: 0 };
    const t0 = performance.now();

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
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
        loaded = true;
        resize();
        setReady(true);
      } catch {
        setReady(false);
      }
    };
    img.onerror = () => {
      if (!disposed) setReady(false);
    };
    img.src = src;

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      if (!loaded || !visible || document.hidden) return;
      const posEase = touchMode ? 0.16 : 0.09;
      const hoverEase = touchMode ? (ptr.th > ptr.h ? 0.16 : 0.06) : 0.075;
      ptr.x += (ptr.tx - ptr.x) * posEase;
      ptr.y += (ptr.ty - ptr.y) * posEase;
      ptr.h += (ptr.th - ptr.h) * hoverEase;
      gl.uniform1i(uTex, 0);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uImgRes, imgSize.w, imgSize.h);
      gl.uniform2f(uMouse, ptr.x, ptr.y);
      gl.uniform1f(uHover, ptr.h);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    rafId = requestAnimationFrame(loop);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => {
            visible = entries.some((e) => e.isIntersecting);
          })
        : null;
    io?.observe(wrap);

    const onContextLost = (e) => {
      e.preventDefault();
      if (!disposed) setReady(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const unbindPointer = bindImagePointer(wrap, {
      onActivate: (nx, ny, isTouch) => {
        touchMode = isTouch;
        ptr.tx = nx;
        ptr.ty = ny;
        if (ptr.h < 0.06) {
          ptr.x = nx;
          ptr.y = ny;
        }
        ptr.th = 1;
      },
      onDeactivate: (isTouch) => {
        touchMode = isTouch;
        ptr.th = 0;
      },
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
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
      data-cursor-label="WARP"
      className={`group relative touch-pan-y select-none overflow-hidden bg-[#090909] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover object-top grayscale contrast-125 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[touch-active=true]:scale-[1.045] ${
          ready ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {!ready && (
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at var(--touch-x, 50%) var(--touch-y, 50%), rgba(196,107,66,0.32), transparent 58%)',
          }}
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500 group-data-[touch-active=true]:opacity-100"
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

/**
 * Full-bleed Archival Chalk-Paper Monograph (#E9E5DD inversion).
 */
export default function AboutSection() {
  const { site } = useSite();
  const sectionRef = useRef(null);
  const plateMainRef = useRef(null);
  const plateCropRef = useRef(null);
  const plateArtRef = useRef(null);
  const bgWordRef = useRef(null);

  const portraitSrc = site.hero?.portraitUrl || sakshamPortrait;
  const bio = site.about?.bioParagraphs || [];
  const techInterests = site.about?.technicalInterests || [];
  const personalInterests = site.about?.personalInterests || [];
  const journey = site.about?.journey || [];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      if (plateMainRef.current) {
        gsap.fromTo(
          plateMainRef.current,
          { y: 24 },
          {
            y: -28,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
          }
        );
      }
      if (plateCropRef.current) {
        gsap.fromTo(
          plateCropRef.current,
          { y: -32, rotate: -3 },
          {
            y: 44,
            rotate: 2,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
          }
        );
      }
      if (plateArtRef.current) {
        gsap.fromTo(
          plateArtRef.current,
          { y: 40, rotate: 2 },
          {
            y: -36,
            rotate: -1.5,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
          }
        );
      }
      if (bgWordRef.current) {
        gsap.fromTo(
          bgWordRef.current,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const steps = section.querySelectorAll('[data-journey-step]');
      if (steps.length && !prefersReducedMotion()) {
        steps.forEach((step, idx) => {
          gsap.fromTo(
            step,
            { y: 20 + idx * 6, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: step.parentElement || section,
                start: 'top 95%',
                end: `top ${Math.max(48, 66 - idx * 4)}%`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }
    },
    { scope: sectionRef, dependencies: [journey.length] }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#E9E5DD] py-24 text-[#090909] sm:py-32 lg:py-40"
    >
      <div
        ref={bgWordRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[6%] select-none whitespace-nowrap font-display text-[26vw] leading-none text-[#090909]/[0.055] uppercase"
      >
        {site.fullName || 'SAKSHAM SHRESTHA'}
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-5 sm:px-8 md:px-10">
        <TypeReveal
          as="p"
          variant="settle"
          contentKey={site.about?.eyebrow || '05 / THE HUMAN BEHIND THE CODE'}
          options={{ mode: 'toggle', y: 8, start: 'top 92%' }}
          className="font-mono text-[10.5px] font-semibold tracking-[0.22em] text-[#C46B42] uppercase"
        >
          {site.about?.eyebrow || '05 / THE HUMAN BEHIND THE CODE'}
        </TypeReveal>
        <TypeReveal
          as="p"
          variant="settle"
          contentKey={`${site.location}-${site.coordinates}`}
          options={{ mode: 'toggle', y: 8, start: 'top 92%' }}
          className="font-mono text-[10.5px] tracking-[0.18em] text-[#090909]/60 uppercase"
        >
          {`${site.location} · ${site.coordinates}`}
        </TypeReveal>
      </div>

      <div className="relative z-10 mx-auto mt-10 max-w-[1680px] px-5 sm:px-8 md:px-10">
        <TypeReveal
          as="h2"
          variant="continuous"
          contentKey="about-heading-saksham"
          options={{
            start: 'top 94%',
            end: 'top 46%',
            scrub: true,
            from: { yPercent: 22, opacity: 0.25 },
            to: { yPercent: 0, opacity: 1 },
          }}
          className="font-display text-[clamp(3.2rem,12vw,10.5rem)] leading-[0.88] tracking-[-0.02em] text-[#090909] uppercase"
        >
          Saksham <span className="font-serif font-normal italic text-[#C46B42]">Shrestha</span>
        </TypeReveal>

        <div className="relative mt-10 grid gap-8 lg:mt-6 lg:min-h-[680px] lg:grid-cols-12 lg:gap-0">
          {/* Plate 01: Interactive GLSL Warp Portrait */}
          <div
            ref={plateMainRef}
            className="relative z-10 mx-auto w-[84%] max-w-[440px] lg:col-span-5 lg:col-start-2 lg:mx-0 lg:w-full lg:max-w-none lg:pt-8"
          >
            <div className="relative bg-[#090909] p-2 shadow-[0_32px_70px_rgba(9,9,9,0.28)]">
              <WarpPortrait
                src={portraitSrc}
                alt={site.hero?.portraitAlt || site.fullName}
                className="aspect-[4/5] w-full"
              />
              <p className="mt-2 flex justify-between font-mono text-[9px] tracking-[0.16em] text-[#E9E5DD]/80 uppercase">
                <span>PRINT 01 // FULL</span>
                <span className="text-[#C46B42]">KTM-NP</span>
              </p>
            </div>
          </div>

          <div
            ref={plateCropRef}
            className="relative z-20 ml-auto -mt-20 w-[52%] max-w-[230px] lg:col-span-3 lg:col-start-7 lg:-ml-16 lg:mt-0 lg:w-full lg:max-w-[270px] lg:self-start"
          >
            <div className="bg-[#C46B42] p-2 shadow-[0_24px_50px_rgba(9,9,9,0.22)]">
              <div className="aspect-square overflow-hidden bg-[#090909]">
                <img
                  src={portraitSrc}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="h-full w-full origin-[50%_24%] scale-[2.15] object-cover object-top grayscale contrast-150"
                />
              </div>
              <p className="mt-1.5 font-mono text-[8.5px] font-semibold tracking-[0.16em] text-[#090909] uppercase">
                DETAIL // 2.15×
              </p>
            </div>
          </div>

          <div
            ref={plateArtRef}
            className="relative z-0 hidden w-full max-w-[290px] lg:col-span-3 lg:col-start-10 lg:block lg:self-end lg:-ml-8 lg:mb-10"
          >
            <div className="bg-[#171715] p-1.5 shadow-[0_24px_60px_rgba(9,9,9,0.25)]">
              <div className="overflow-hidden">
                <img
                  src={sculptureArt}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="aspect-[4/5] w-full origin-bottom-right scale-[1.2] object-cover grayscale contrast-115"
                />
              </div>
              <p className="mt-1.5 font-mono text-[8.5px] tracking-[0.16em] text-[#AAA69E] uppercase">
                STUDY // FORM
              </p>
            </div>
          </div>

          {site.about?.philosophy && (
            <blockquote className="relative z-30 mt-6 lg:col-span-7 lg:col-start-5 lg:-mt-40 lg:self-end">
              <TypeReveal
                as="p"
                variant="line"
                contentKey={site.about.philosophy}
                options={{
                  start: 'top 94%',
                  end: 'center 58%',
                  scrub: true,
                  yPercent: 92,
                  fromOpacity: 0.15,
                }}
                className="bg-[#090909] px-5 py-4 font-serif text-[clamp(1.6rem,3.4vw,2.9rem)] leading-[1.12] italic text-[#E9E5DD] sm:px-7 sm:py-5"
              >
                {`“${site.about.philosophy}”`}
              </TypeReveal>
            </blockquote>
          )}
        </div>

        <div className="mt-20 grid gap-8 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          {bio.map((paragraph, idx) => {
            const colClass =
              idx === 0
                ? 'lg:col-span-4 lg:col-start-1'
                : idx === 1
                  ? 'lg:col-span-4 lg:col-start-5 lg:mt-10'
                  : 'lg:col-span-4 lg:col-start-9 lg:mt-20';
            return (
              <div key={idx} className={colClass}>
                <TypeReveal
                  as="p"
                  variant="settle"
                  contentKey={`about-note-label-${idx}`}
                  options={{ mode: 'toggle', y: 8, start: 'top 92%' }}
                  className="mb-3 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#C46B42] uppercase"
                >
                  {`NOTE 0${idx + 1}`}
                </TypeReveal>
                <TypeReveal
                  as="p"
                  variant="line"
                  contentKey={`about-note-${idx}-${paragraph}`}
                  options={{
                    mode: 'toggle',
                    start: 'top 92%',
                    duration: 0.64 + idx * 0.05,
                    stagger: 0.045,
                    yPercent: 85,
                    fromOpacity: 0.15,
                  }}
                  className="font-sans text-[15px] leading-[1.7] text-[#090909]/85 sm:text-[15.5px]"
                >
                  {paragraph}
                </TypeReveal>
              </div>
            );
          })}
        </div>

        <div className="mt-20 grid gap-10 border-t border-[#090909]/18 pt-10 md:grid-cols-2">
          <div>
            <TypeReveal
              as="p"
              variant="settle"
              options={{ mode: 'toggle', y: 8, start: 'top 92%' }}
              className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#C46B42] uppercase"
            >
              Technical Focus
            </TypeReveal>
            <TypeReveal
              as="p"
              variant="line"
              contentKey={techInterests.join('|')}
              options={{ mode: 'toggle', start: 'top 90%', duration: 0.68, stagger: 0.05, yPercent: 95 }}
              className="mt-3 font-condensed text-2xl leading-[1.2] font-semibold text-[#090909] uppercase sm:text-3xl"
            >
              {techInterests.join('  /  ')}
            </TypeReveal>
          </div>
          <div>
            <TypeReveal
              as="p"
              variant="settle"
              options={{ mode: 'toggle', y: 8, start: 'top 92%' }}
              className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#C46B42] uppercase"
            >
              Personal Curiosities
            </TypeReveal>
            <TypeReveal
              as="p"
              variant="line"
              contentKey={personalInterests.join('|')}
              options={{ mode: 'toggle', start: 'top 90%', duration: 0.72, stagger: 0.06, yPercent: 95 }}
              className="mt-3 font-serif text-2xl leading-[1.25] italic text-[#090909] sm:text-3xl"
            >
              {personalInterests.join('  ·  ')}
            </TypeReveal>
          </div>
        </div>

        {journey.length > 0 && (
          <div className="mt-20 border-t-2 border-[#090909] pt-8">
            <TypeReveal
              as="p"
              variant="settle"
              options={{ mode: 'toggle', y: 8, start: 'top 92%' }}
              className="mb-8 font-mono text-[10px] font-semibold tracking-[0.22em] text-[#090909] uppercase"
            >
              Trajectory / Development Ruler
            </TypeReveal>
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {journey.map((step, idx) => (
                <div
                  key={`${step.year}-${idx}`}
                  data-journey-step
                  className="relative border-l border-[#090909]/30 pl-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-0 h-2.5 w-2.5 bg-[#C46B42]"
                  />
                  <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#C46B42] uppercase">
                    {step.year}
                  </span>
                  <h3 className="mt-2 font-condensed text-2xl leading-tight font-bold text-[#090909] uppercase">
                    {step.title}
                  </h3>
                  <p className="mt-2 font-sans text-xs leading-[1.6] text-[#090909]/75 sm:text-[13.5px]">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
