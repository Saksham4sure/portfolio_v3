import { useEffect, useRef, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { api } from '../lib/api.js';
import { ARCHIVE_EASES, gsap, useGSAP } from '../lib/gsap.js';
import { getPointer, isPointerDirectlyOver, subscribeScrollSync } from '../lib/pointerState.js';
import { lockScroll } from '../lib/scrollLock.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import EmailCopyButton, { copyToClipboard } from './EmailCopyButton.jsx';
import Magnetic from './Magnetic.jsx';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  timeline: '',
  message: '',
  website: '',
};

const TIMELINE_OPTIONS = ['ASAP', '1–2 Months', 'Flexible', 'Just Exploring'];

/**
 * Full-Viewport Interactive Closing Poster + Layered Project Brief Drawer.
 * Zero 2-column form card! Moving the pointer casts a circular burnt-orange
 * clip-path inversion layer across monumental typography.
 */
export default function ContactSection() {
  const { site } = useSite();
  const posterRef = useRef(null);
  const invertLayerRef = useRef(null);
  const drawerOverlayRef = useRef(null);
  const drawerBackdropRef = useRef(null);
  const drawerAccentRef = useRef(null);
  const drawerRef = useRef(null);
  const drawerContentRef = useRef(null);
  const nameInputRef = useRef(null);
  const toastRef = useRef(null);
  const toastBarRef = useRef(null);
  const copyTimerRef = useRef(0);
  const scanTlsRef = useRef([]);
  const drawerTlRef = useRef(null);
  const hasOpenedRef = useRef(false);
  const spotStateRef = useRef({ x: 50, y: 50, tx: 50, ty: 50, r: 0, tr: 0, raf: 0 });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [copied, setCopied] = useState(false);
  const [copyBurst, setCopyBurst] = useState(0);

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

  useEffect(() => {
    const syncSpotlight = (p) => {
      const el = posterRef.current;
      if (!el || prefersReducedMotion()) return;
      const s = spotStateRef.current;
      if (!p.active || !isPointerDirectlyOver(el, p.x, p.y)) {
        if (s.tr > 0) {
          s.tr = 0;
          ensureSpotlightLoop();
        }
        return;
      }
      const r = el.getBoundingClientRect();
      const nx = ((p.x - r.left) / Math.max(r.width, 1)) * 100;
      const ny = ((p.y - r.top) / Math.max(r.height, 1)) * 100;
      if (s.r < 0.5) {
        s.x = nx;
        s.y = ny;
      }
      s.tx = nx;
      s.ty = ny;
      s.tr = 18;
      ensureSpotlightLoop();
    };

    const unsubscribe = subscribeScrollSync(syncSpotlight);
    const initialPtr = getPointer();
    if (initialPtr.active) syncSpotlight(initialPtr);

    return () => {
      unsubscribe();
      if (spotStateRef.current.raf) cancelAnimationFrame(spotStateRef.current.raf);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      scanTlsRef.current.forEach((tl) => tl?.kill?.());
    };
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

  // Smooth multi-layer rising project brief sheet (backdrop → terracotta sheet → charcoal surface → staggered fields)
  useEffect(() => {
    const overlay = drawerOverlayRef.current;
    const backdrop = drawerBackdropRef.current;
    const accent = drawerAccentRef.current;
    const drawer = drawerRef.current;
    const content = drawerContentRef.current;
    if (!overlay || !backdrop || !accent || !drawer || !content) return undefined;

    const items = content.querySelectorAll('[data-brief-item]');
    const rules = content.querySelectorAll('[data-brief-rule]');
    const allTargets = [backdrop, accent, drawer, ...items, ...rules];

    drawerTlRef.current?.kill();
    gsap.killTweensOf(allTargets);

    if (prefersReducedMotion()) {
      if (drawerOpen) {
        hasOpenedRef.current = true;
        gsap.set(overlay, { display: 'block', pointerEvents: 'auto' });
        gsap.set(backdrop, { opacity: 1 });
        gsap.set([accent, drawer], { yPercent: 0 });
        gsap.set(items, { y: 0, opacity: 1 });
        gsap.set(rules, { scaleX: 1 });
      } else {
        gsap.set(overlay, { display: 'none', pointerEvents: 'none' });
        gsap.set(backdrop, { opacity: 0 });
        gsap.set([accent, drawer], { yPercent: 100 });
      }
      return undefined;
    }

    if (drawerOpen) {
      hasOpenedRef.current = true;
      gsap.set(overlay, { display: 'block', pointerEvents: 'auto' });
      gsap.set(backdrop, { opacity: 0 });
      gsap.set([accent, drawer], { y: 0, yPercent: 100, force3D: true });
      gsap.set(items, { y: 24, opacity: 0, force3D: true });
      gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%', force3D: true });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(items, { clearProps: 'transform' });
          gsap.set(rules, { clearProps: 'transform' });
          nameInputRef.current?.focus({ preventScroll: true });
        },
      });

      tl.to(backdrop, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0)
        .fromTo(
          accent,
          { y: 0, yPercent: 100 },
          { y: 0, yPercent: 0, duration: 0.78, ease: ARCHIVE_EASES.drawer },
          0
        )
        .fromTo(
          drawer,
          { y: 0, yPercent: 100 },
          { y: 0, yPercent: 0, duration: 0.86, ease: ARCHIVE_EASES.drawer },
          0.09
        )
        .to(
          rules,
          { scaleX: 1, duration: 0.68, stagger: 0.06, ease: ARCHIVE_EASES.editorial },
          0.4
        )
        .to(
          items,
          {
            y: 0,
            opacity: 1,
            duration: 0.64,
            stagger: 0.045,
            ease: ARCHIVE_EASES.editorial,
          },
          0.38
        );

      drawerTlRef.current = tl;
    } else if (hasOpenedRef.current) {
      gsap.set(overlay, { pointerEvents: 'none' });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(overlay, { display: 'none' });
          gsap.set([accent, drawer], { yPercent: 100 });
          gsap.set(backdrop, { opacity: 0 });
        },
      });

      tl.to(
        items,
        { y: -12, opacity: 0, duration: 0.22, stagger: 0.015, ease: 'power2.in' },
        0
      )
        .to(rules, { scaleX: 0, duration: 0.22, ease: 'power2.in' }, 0)
        .to(drawer, { yPercent: 100, duration: 0.58, ease: ARCHIVE_EASES.drawer }, 0.08)
        .to(accent, { yPercent: 100, duration: 0.6, ease: ARCHIVE_EASES.drawer }, 0.14)
        .to(backdrop, { opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 0.22);

      drawerTlRef.current = tl;
    } else {
      gsap.set(overlay, { display: 'none', pointerEvents: 'none' });
      gsap.set(backdrop, { opacity: 0 });
      gsap.set([accent, drawer], { yPercent: 100 });
    }

    return () => {
      drawerTlRef.current?.kill();
      gsap.killTweensOf(allTargets);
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

  // Animate email scan-line + toast confirmation cleanly on copy
  useEffect(() => {
    if (!copyBurst) return undefined;
    const poster = posterRef.current;
    const toast = toastRef.current;
    const toastBar = toastBarRef.current;
    const reduced = prefersReducedMotion();

    scanTlsRef.current.forEach((tl) => tl?.kill?.());
    scanTlsRef.current = [];

    if (!reduced && poster) {
      const scanLines = poster.querySelectorAll('[data-email-scan]');
      if (scanLines.length) {
        const scanTl = gsap.timeline();
        scanTl
          .set(scanLines, { scaleX: 0, opacity: 1, transformOrigin: '0% 50%' })
          .to(scanLines, { scaleX: 1, duration: 0.36, ease: ARCHIVE_EASES.editorial })
          .set(scanLines, { transformOrigin: '100% 50%' })
          .to(scanLines, { scaleX: 0, duration: 0.42, ease: 'power2.inOut' }, '+=0.14');
        scanTlsRef.current.push(scanTl);
      }
    }

    if (toast) {
      gsap.killTweensOf([toast, toastBar].filter(Boolean));
      const toastTl = gsap.timeline();
      if (reduced) {
        toastTl.set(toast, { opacity: 1, y: 0 });
        if (toastBar) toastTl.set(toastBar, { scaleX: 0 });
        toastTl.to(toast, { opacity: 0, duration: 0.15 }, '+=1.9');
      } else {
        toastTl.fromTo(
          toast,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, ease: 'expo.out' },
          0
        );
        if (toastBar) {
          toastTl.fromTo(
            toastBar,
            { scaleX: 1, transformOrigin: '0% 50%' },
            { scaleX: 0, duration: 2.0, ease: 'none' },
            0.1
          );
        }
        toastTl.to(
          toast,
          { y: 10, opacity: 0, duration: 0.32, ease: 'power2.in' },
          2.1
        );
      }
      scanTlsRef.current.push(toastTl);
    }

    return undefined;
  }, [copyBurst]);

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
    const ok = await copyToClipboard(email);
    if (!ok) return;
    setCopied(true);
    setCopyBurst((n) => n + 1);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2100);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });

    const compiledMessage = form.timeline
      ? `[Timeline: ${form.timeline}]\n\n${form.message.trim()}`
      : form.message.trim();

    try {
      const res = await api.contact.submit({
        name: form.name,
        email: form.email,
        subject: form.subject || 'Project Idea Inquiry',
        message: compiledMessage,
        website: form.website,
      });
      setStatus({
        type: 'success',
        text: res.message || 'Your idea is in my inbox — I will get back to you soon.',
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Failed to send message.' });
    } finally {
      setSubmitting(false);
    }
  };

  const openBrief = () => {
    setStatus({ type: '', text: '' });
    setDrawerOpen(true);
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

          <div data-contact-cta className="flex flex-col items-start gap-2 sm:items-end">
            <Magnetic strength={0.28} maxOffset={10}>
              <button
                type="button"
                onClick={openBrief}
                data-cursor-label="BRIEF"
                className={`group/cta relative inline-flex cursor-pointer items-center gap-3 overflow-hidden px-7 py-4 font-mono text-xs font-semibold tracking-[0.2em] uppercase transition-transform duration-300 hover:scale-[1.03] ${
                  inverted ? 'bg-[#090909] text-[#E9E5DD]' : 'bg-[#C46B42] text-[#090909] hover:bg-[#E9E5DD]'
                }`}
              >
                <span>Share Your Idea</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                >
                  ↗
                </span>
              </button>
            </Magnetic>
            <span
              className={`font-mono text-[9.5px] tracking-[0.18em] uppercase ${
                inverted ? 'text-[#090909]/75' : 'text-[#77736D]'
              }`}
            >
              Tell me about your project or idea
            </span>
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
            <div className="relative inline-block pb-1">
              <a
                href={`mailto:${email}`}
                data-cursor-label="EMAIL"
                className="break-all font-condensed text-2xl font-semibold tracking-[0.015em] uppercase sm:text-3xl"
              >
                {email}
              </a>
              {/* Sweeping underline scan played cleanly when email is copied */}
              <span
                data-email-scan
                aria-hidden="true"
                style={{ transform: 'scaleX(0)' }}
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left ${
                  inverted ? 'bg-[#090909]' : 'bg-[#C46B42]'
                }`}
              />
            </div>

            <EmailCopyButton copied={copied} onClick={handleCopy} inverted={inverted} />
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

      {/* Minimal Archive Email Copy Toast */}
      <div
        ref={toastRef}
        role="status"
        aria-live="polite"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed bottom-6 right-5 z-[150] w-[calc(100%-2.5rem)] max-w-xs overflow-hidden border border-[rgba(196,107,66,0.55)] bg-[#111110]/95 px-4 py-3 text-[#E9E5DD] shadow-2xl backdrop-blur-sm sm:right-8"
      >
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.18em] uppercase">
          <span className="inline-flex items-center gap-2 text-[#C46B42]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C46B42]" />
            Email Copied
          </span>
          <span className="text-[#77736D]">Ready</span>
        </div>
        <p className="mt-1 truncate font-mono text-[11px] text-[#E9E5DD]/90">{email}</p>
        <span
          ref={toastBarRef}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[#C46B42]"
        />
      </div>

      {/* Layered Rising Project & Idea Brief Drawer */}
      <div
        ref={drawerOverlayRef}
        style={{ display: 'none' }}
        className="pointer-events-none fixed inset-0 z-[160] overflow-hidden"
      >
        {/* Soft Obsidian Backdrop */}
        <div
          ref={drawerBackdropRef}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="absolute inset-0 bg-[#090909]/80 backdrop-blur-[4px]"
        />

        {/* Leading Terracotta Accent Curtain */}
        <div
          ref={drawerAccentRef}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 top-0 bg-[#C46B42] will-change-transform sm:top-6"
        />

        {/* Primary Charcoal Brief Surface */}
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Share your project or idea with Saksham"
          data-lenis-prevent
          className="absolute inset-x-0 bottom-0 top-0 flex flex-col overflow-y-auto overscroll-contain bg-[#111110] px-5 pb-12 pt-8 text-[#E9E5DD] will-change-transform sm:top-6 sm:px-10 md:px-16"
        >
          <div ref={drawerContentRef} className="mx-auto w-full max-w-[1040px]">
            <div data-brief-item className="flex items-center justify-between gap-4 pb-5">
              <span className="font-mono text-[10.5px] tracking-[0.2em] text-[#C46B42] uppercase">
                Project Brief // Share Your Idea
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                data-cursor-label="CLOSE"
                className="shrink-0 cursor-pointer whitespace-nowrap font-mono text-xs tracking-[0.18em] text-[#E9E5DD] uppercase transition-colors hover:text-[#C46B42]"
              >
                [ Close × ]
              </button>
            </div>

            <div
              data-brief-rule
              aria-hidden="true"
              className="h-px w-full bg-[rgba(233,229,221,0.16)]"
            />

            <div data-brief-item className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <h3 className="font-display text-[clamp(2.5rem,6.5vw,5rem)] leading-[0.92] uppercase">
                Tell me about your{' '}
                <span className="font-serif font-normal italic text-[#C46B42]">idea.</span>
              </h3>
              <p className="max-w-sm font-sans text-sm leading-relaxed text-[#AAA69E]">
                A crisp concept, redesign, or rough spark — share the details and I&apos;ll reply with next steps.
              </p>
            </div>

            {status.type === 'success' ? (
              <div
                data-brief-item
                role="status"
                className="mt-12 border border-[#C46B42]/50 bg-[#171715] px-6 py-10 sm:px-10"
              >
                <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#C46B42] uppercase">
                  ● Received
                </p>
                <p className="mt-3 font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-[0.95] uppercase">
                  Thanks for sharing your idea.
                </p>
                <p className="mt-3 max-w-lg font-sans text-sm leading-relaxed text-[#AAA69E]">
                  {status.text}
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="cursor-pointer bg-[#C46B42] px-6 py-3 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#090909] uppercase transition-colors hover:bg-[#E9E5DD]"
                  >
                    Back to Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus({ type: '', text: '' })}
                    className="cursor-pointer border border-[rgba(233,229,221,0.22)] px-6 py-3 font-mono text-[11px] tracking-[0.18em] text-[#E9E5DD] uppercase transition-colors hover:border-[#C46B42] hover:text-[#C46B42]"
                  >
                    Send Another Note
                  </button>
                </div>
              </div>
            ) : (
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

                {/* 01 / Project Type */}
                <div data-brief-item>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                    01 / What are we building?
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2.5">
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
                </div>

                {/* 02 / Contact Info */}
                <div data-brief-item className="grid gap-8 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                      02 / Name *
                    </span>
                    <input
                      ref={nameInputRef}
                      type="text"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your name"
                      className="mt-2 w-full border-b border-[rgba(233,229,221,0.24)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] transition-colors focus:border-[#C46B42] focus:outline-none"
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
                      className="mt-2 w-full border-b border-[rgba(233,229,221,0.24)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] transition-colors focus:border-[#C46B42] focus:outline-none"
                    />
                  </label>
                </div>

                {/* 03 / Subject & Timeline */}
                <div data-brief-item className="grid gap-8 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                      03 / Project Title or Topic
                    </span>
                    <input
                      type="text"
                      maxLength={150}
                      value={form.subject}
                      onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="Portfolio redesign, SaaS MVP, store..."
                      className="mt-2 w-full border-b border-[rgba(233,229,221,0.24)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] transition-colors focus:border-[#C46B42] focus:outline-none"
                    />
                  </label>

                  <div>
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                      Timeline (Optional)
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {TIMELINE_OPTIONS.map((opt) => {
                        const active = form.timeline === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, timeline: p.timeline === opt ? '' : opt }))}
                            className={`cursor-pointer border px-3 py-1.5 font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors ${
                              active
                                ? 'border-[#C46B42] bg-[#C46B42]/20 text-[#E9E5DD]'
                                : 'border-[rgba(233,229,221,0.16)] text-[#AAA69E] hover:border-[#E9E5DD] hover:text-[#E9E5DD]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 04 / Idea Details */}
                <label data-brief-item className="block">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#AAA69E] uppercase">
                    04 / Your Idea &amp; Goals *
                  </span>
                  <textarea
                    rows={4}
                    required
                    maxLength={3900}
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="What are you imagining? Share the problem, vision, features, or any inspiration links..."
                    className="mt-2 w-full resize-y border-b border-[rgba(233,229,221,0.24)] bg-transparent pb-3 font-sans text-base text-[#E9E5DD] placeholder:text-[#77736D] transition-colors focus:border-[#C46B42] focus:outline-none"
                  />
                </label>

                {status.type === 'error' && (
                  <p
                    role="status"
                    className="border border-rose-500/40 bg-rose-950/30 px-4 py-3 font-mono text-xs text-rose-200"
                  >
                    {status.text}
                  </p>
                )}

                <div
                  data-brief-rule
                  aria-hidden="true"
                  className="h-px w-full bg-[rgba(233,229,221,0.14)]"
                />

                <div data-brief-item className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#77736D] uppercase">
                    {site.contact?.responseNote}
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    data-cursor-label="SEND"
                    className="cursor-pointer bg-[#C46B42] px-8 py-4 font-mono text-xs font-semibold tracking-[0.2em] text-[#090909] uppercase transition-colors hover:bg-[#E9E5DD] disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Send Your Idea ↗'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
