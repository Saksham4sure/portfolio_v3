import { useEffect, useRef, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { api } from '../lib/api.js';
import { ARCHIVE_EASES, gsap, useGSAP } from '../lib/gsap.js';
import { lockScroll } from '../lib/scrollLock.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import Magnetic from './Magnetic.jsx';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

async function copyText(val) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(val);
      return true;
    } catch {
      // Fallback below for restricted clipboard permissions / non-HTTPS local testing
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = val;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Full-Viewport Interactive Closing Poster + Slide-Up Transmission Drawer.
 * Zero 2-column form card! Moving the pointer casts a circular burnt-orange
 * clip-path inversion layer across monumental typography.
 */
export default function ContactSection() {
  const { site } = useSite();
  const posterRef = useRef(null);
  const invertLayerRef = useRef(null);
  const drawerRef = useRef(null);
  const hasOpenedRef = useRef(false);
  const spotStateRef = useRef({ x: 50, y: 50, tx: 50, ty: 50, r: 0, tr: 0, raf: 0 });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [copied, setCopied] = useState(false);

  const headlineLines =
    site.contact?.headlineLines?.length >= 3
      ? site.contact.headlineLines
      : ["LET'S MAKE", 'SOMETHING', 'MATTER.'];

  const email = site.contact?.email || 'sakshamorig123@gmail.com';
  const topics = site.contact?.topics || ['Website', 'Web App', 'Full-Stack'];

  const stepSpotlight = () => {
    const inv = invertLayerRef.current;
    const s = spotStateRef.current;
    if (!inv) {
      s.raf = 0;
      return;
    }
    s.x += (s.tx - s.x) * 0.1;
    s.y += (s.ty - s.y) * 0.1;
    s.r += (s.tr - s.r) * 0.085;
    inv.style.clipPath = `circle(${s.r.toFixed(2)}vmax at ${s.x.toFixed(2)}% ${s.y.toFixed(2)}%)`;

    const settled =
      Math.abs(s.tx - s.x) < 0.03 &&
      Math.abs(s.ty - s.y) < 0.03 &&
      Math.abs(s.tr - s.r) < 0.04;
    if (settled) {
      s.x = s.tx;
      s.y = s.ty;
      s.r = s.tr;
      inv.style.clipPath = `circle(${s.r.toFixed(2)}vmax at ${s.x.toFixed(2)}% ${s.y.toFixed(2)}%)`;
      s.raf = 0;
    } else {
      s.raf = requestAnimationFrame(stepSpotlight);
    }
  };

  const ensureSpotlightLoop = () => {
    if (!spotStateRef.current.raf) {
      spotStateRef.current.raf = requestAnimationFrame(stepSpotlight);
    }
  };

  useEffect(() => () => {
    if (spotStateRef.current.raf) cancelAnimationFrame(spotStateRef.current.raf);
  }, []);

  const onPosterMove = (e) => {
    const el = posterRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const s = spotStateRef.current;
    const nx = ((e.clientX - r.left) / Math.max(r.width, 1)) * 100;
    const ny = ((e.clientY - r.top) / Math.max(r.height, 1)) * 100;
    if (s.r < 0.5) {
      s.x = nx;
      s.y = ny;
    }
    s.tx = nx;
    s.ty = ny;
    s.tr = 18;
    ensureSpotlightLoop();
  };

  const onPosterLeave = () => {
    spotStateRef.current.tr = 0;
    ensureSpotlightLoop();
  };

  useEffect(() => {
    if (!drawerOpen) return undefined;
    return lockScroll();
  }, [drawerOpen]);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return undefined;
    gsap.killTweensOf(drawer);

    if (drawerOpen) {
      hasOpenedRef.current = true;
      gsap.set(drawer, { display: 'flex', pointerEvents: 'auto' });
      gsap.fromTo(
        drawer,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.72, ease: ARCHIVE_EASES.drawer }
      );
    } else if (hasOpenedRef.current) {
      gsap.set(drawer, { pointerEvents: 'none' });
      gsap.to(drawer, {
        yPercent: 100,
        duration: 0.52,
        ease: ARCHIVE_EASES.drawer,
        onComplete: () => {
          gsap.set(drawer, { display: 'none' });
        },
      });
    } else {
      gsap.set(drawer, { display: 'none', pointerEvents: 'none', yPercent: 100 });
    }
    return () => {
      gsap.killTweensOf(drawer);
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  // Silky reversible reveal + separate smoothed horizontal drift across BOTH
  // obsidian base and inverted burnt-orange spotlight layers (0.0px delta).
  useGSAP(
    () => {
      const poster = posterRef.current;
      if (!poster || prefersReducedMotion()) return;

      const metaEls = poster.querySelectorAll('[data-contact-meta]');
      const line0 = poster.querySelectorAll('[data-contact-line="0"]');
      const line1 = poster.querySelectorAll('[data-contact-line="1"]');
      const line2 = poster.querySelectorAll('[data-contact-line="2"]');
      const drift0 = poster.querySelectorAll('[data-contact-drift="0"]');
      const drift1 = poster.querySelectorAll('[data-contact-drift="1"]');
      const drift2 = poster.querySelectorAll('[data-contact-drift="2"]');
      const introEls = poster.querySelectorAll('[data-contact-intro]');
      const ctaEls = poster.querySelectorAll('[data-contact-cta]');
      const ruleEls = poster.querySelectorAll('[data-contact-rule]');
      const footerEls = poster.querySelectorAll('[data-contact-footer-content]');

      // 1. Scroll-scrubbed entrance choreography (masked curtain rise + hairline draw)
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: poster,
          start: 'top 96%',
          end: 'center 56%',
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });

      if (metaEls.length) {
        revealTl.fromTo(
          metaEls,
          { y: 18, opacity: 0.08 },
          { y: 0, opacity: 1, duration: 0.32, stagger: 0.05, ease: 'power2.out' },
          0
        );
      }

      [line0, line1, line2].forEach((line, idx) => {
        if (!line.length) return;
        revealTl.fromTo(
          line,
          { yPercent: 108, opacity: 0.15 },
          { yPercent: 0, opacity: 1, duration: 0.48, ease: 'power2.out' },
          0.06 + idx * 0.09
        );
      });

      if (introEls.length) {
        revealTl.fromTo(
          introEls,
          { y: 22, opacity: 0.06 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' },
          0.42
        );
      }

      if (ctaEls.length) {
        revealTl.fromTo(
          ctaEls,
          { y: 20, scale: 0.96, opacity: 0.06 },
          { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: 'power2.out' },
          0.5
        );
      }

      if (ruleEls.length) {
        revealTl.fromTo(
          ruleEls,
          { scaleX: 0, transformOrigin: '0% 50%' },
          { scaleX: 1, duration: 0.46, ease: 'power2.out' },
          0.44
        );
      }

      if (footerEls.length) {
        revealTl.fromTo(
          footerEls,
          { y: 16, opacity: 0.06 },
          { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out' },
          0.58
        );
      }

      // 2. Separate smoothed continuous horizontal drift on outer wrappers
      const driftTl = gsap.timeline({
        scrollTrigger: {
          trigger: poster,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      if (drift0.length) {
        driftTl.fromTo(drift0, { xPercent: -3.5 }, { xPercent: 0, duration: 1, ease: 'none' }, 0);
      }
      if (drift1.length) {
        driftTl.fromTo(drift1, { xPercent: 4.5 }, { xPercent: 0, duration: 1, ease: 'none' }, 0);
      }
      if (drift2.length) {
        driftTl.fromTo(drift2, { xPercent: -2.5 }, { xPercent: 0, duration: 1, ease: 'none' }, 0);
      }
    },
    { scope: posterRef, dependencies: [headlineLines.join('|')] }
  );

  const handleCopy = async () => {
    const ok = await copyText(email);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await api.contact.submit(form);
      setStatus({ type: 'success', text: res.message || 'Transmission received.' });
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Failed to send message.' });
    } finally {
      setSubmitting(false);
    }
  };

  const renderPosterTypography = (inverted = false) => (
    <div
      data-spotlight-layer={inverted ? 'inverted' : 'base'}
      className="flex min-h-[88dvh] w-full flex-col justify-between px-5 pb-10 pt-24 sm:px-8 md:px-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px] tracking-[0.22em] uppercase">
        <span data-contact-meta className={inverted ? 'text-[#090909]' : 'text-[#C46B42]'}>
          {site.contact?.eyebrow || '07 / THE EXIT'}
        </span>
        <span data-contact-meta className={inverted ? 'text-[#090909]' : 'text-[#AAA69E]'}>
          ● {site.availability?.label || 'Available for Select Work'}
        </span>
      </div>

      {/* Monumental Edge-to-Edge Poster Statement */}
      <div className="my-auto py-8">
        <h2
          data-contact-headline
          className={`font-display select-none text-[clamp(3.6rem,15.5vw,14.5rem)] leading-[0.86] tracking-[-0.02em] uppercase ${
            inverted ? 'text-[#090909]' : 'text-[#E9E5DD]'
          }`}
        >
          <span data-contact-drift="0" className="type-reveal-mask block overflow-hidden">
            <span data-contact-line="0" className="block">
              {headlineLines[0]}
            </span>
          </span>
          <span data-contact-drift="1" className="type-reveal-mask block overflow-hidden text-right font-serif font-normal italic tracking-[-0.025em]">
            <span data-contact-line="1" className="block">
              {headlineLines[1]}
            </span>
          </span>
          <span data-contact-drift="2" className="type-reveal-mask block overflow-hidden">
            <span data-contact-line="2" className="block">
              {headlineLines[2]?.replace(/\.$/, '')}
              <span className={inverted ? 'text-[#E9E5DD]' : 'text-[#C46B42]'}>.</span>
            </span>
          </span>
        </h2>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <p
            data-contact-intro
            className={`max-w-md font-sans text-sm leading-relaxed sm:text-[15px] ${inverted ? 'text-[#090909]/85' : 'text-[#AAA69E]'}`}
          >
            {site.contact?.intro}
          </p>

          <div data-contact-cta>
            <Magnetic strength={0.28} maxOffset={10}>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                data-cursor-label="WRITE"
                className={`cursor-pointer px-7 py-4 font-mono text-xs font-semibold tracking-[0.2em] uppercase transition-transform duration-300 hover:scale-[1.03] ${
                  inverted ? 'bg-[#090909] text-[#E9E5DD]' : 'bg-[#C46B42] text-[#090909] hover:bg-[#E9E5DD]'
                }`}
              >
                [ Open Transmission ↗ ]
              </button>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* Edge-to-Edge Email & Social Horizon */}
      <div data-contact-footer className="relative pt-6">
        <span
          data-contact-rule
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-px ${inverted ? 'bg-[#090909]/30' : 'bg-[rgba(233,229,221,0.14)]'}`}
        />
        <div
          data-contact-footer-content
          className="flex flex-col justify-between gap-5 md:flex-row md:items-center"
        >
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${email}`}
              data-cursor-label="EMAIL"
              className="break-all font-condensed text-2xl font-semibold tracking-[0.015em] uppercase sm:text-3xl"
            >
              {email}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className={`cursor-pointer font-mono text-[10px] tracking-[0.18em] uppercase underline underline-offset-4 ${
                inverted ? 'text-[#090909]' : 'text-[#C46B42]'
              }`}
            >
              {copied ? 'Copied ✓' : 'Copy'}
            </button>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10.5px] tracking-[0.18em] uppercase">
            {(site.socials || []).map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="me noopener noreferrer"
                className="transition-opacity hover:opacity-70"
              >
                {social.name} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="contact"
      ref={posterRef}
      onPointerMove={onPosterMove}
      onPointerLeave={onPosterLeave}
      className="relative overflow-hidden bg-[#090909] text-[#E9E5DD]"
    >
      {/* Base Obsidian Poster */}
      {renderPosterTypography(false)}

      {/* Pointer-Tracked Circular Burnt-Orange Inversion Spotlight (rAF-smoothed ease) */}
      <div
        ref={invertLayerRef}
        aria-hidden="true"
        style={{ clipPath: 'circle(0vmax at 50% 50%)' }}
        className="pointer-events-none absolute inset-0 z-10 hidden bg-[#C46B42] will-change-[clip-path] lg:block"
      >
        {renderPosterTypography(true)}
      </div>

      {/* Slide-Up Full-Bleed Transmission Form Sheet */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Send message to Saksham"
        data-lenis-prevent
        style={{ display: 'none', transform: 'translateY(100%)' }}
        className="fixed inset-0 z-[160] flex-col overflow-y-auto overscroll-contain bg-[#171715] px-5 pb-12 pt-8 text-[#E9E5DD] sm:px-10 md:px-16"
      >
        <div className="mx-auto w-full max-w-[1080px]">
          <div className="flex items-center justify-between border-b border-[rgba(233,229,221,0.16)] pb-5">
            <span className="font-mono text-[10.5px] tracking-[0.2em] text-[#C46B42] uppercase">
              Transmission // Direct To Archive Inbox
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="cursor-pointer font-mono text-xs tracking-[0.18em] text-[#E9E5DD] uppercase hover:text-[#C46B42]"
            >
              [ Close × ]
            </button>
          </div>

          <h3 className="mt-8 font-display text-[clamp(2.6rem,7vw,5.4rem)] leading-[0.9] uppercase">
            Start a <span className="font-serif font-normal italic text-[#C46B42]">Dialogue.</span>
          </h3>

          <form onSubmit={handleSubmit} className="mt-10 space-y-8">
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-px w-px opacity-0"
            />

            <div className="flex flex-wrap gap-3">
              {topics.map((topic) => {
                const selected = form.subject === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, subject: p.subject === topic ? '' : topic }))}
                    className={`cursor-pointer border px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors ${
                      selected
                        ? 'border-[#C46B42] bg-[#C46B42] text-[#090909]'
                        : 'border-[rgba(233,229,221,0.2)] text-[#AAA69E] hover:border-[#E9E5DD] hover:text-[#E9E5DD]'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-8 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                  Name *
                </span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your name"
                  className="mt-2 w-full border-b border-[rgba(233,229,221,0.26)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] focus:border-[#C46B42] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                  Email *
                </span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@domain.com"
                  className="mt-2 w-full border-b border-[rgba(233,229,221,0.26)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] focus:border-[#C46B42] focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                Subject
              </span>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                placeholder="Website, web app, creative frontend..."
                className="mt-2 w-full border-b border-[rgba(233,229,221,0.26)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] focus:border-[#C46B42] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                Message *
              </span>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                placeholder="Tell me what we should build..."
                className="mt-2 w-full resize-y border-b border-[rgba(233,229,221,0.26)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] focus:border-[#C46B42] focus:outline-none"
              />
            </label>

            {status.text && (
              <p
                role="status"
                className={`border px-4 py-3 font-mono text-xs ${
                  status.type === 'success'
                    ? 'border-[#C46B42] bg-[#C46B42]/15 text-[#E9E5DD]'
                    : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                }`}
              >
                {status.text}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#77736D] uppercase">
                {site.contact?.responseNote}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer bg-[#C46B42] px-8 py-4 font-mono text-xs font-semibold tracking-[0.2em] text-[#090909] uppercase transition-colors hover:bg-[#E9E5DD] disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Transmission ↗'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
