import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import { SOCIAL_LINKS } from './Navbar.jsx';
import ScrollRevealWords from './ScrollRevealWords.jsx';
import WaveFlipText from './WaveFlipText.jsx';

const QUICK_TOPICS = [
  'A Website',
  'A Web App',
  'An E-commerce Store',
  'A Full-Stack Product',
];

const CONTACT_HEADLINE_LINES = ["LET'S BUILD", 'SOMETHING MEANINGFUL.'];

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

export default function ContactSection() {
  const sectionRef = useRef(null);
  const bgGlowRef = useRef(null);
  const headerRuleRef = useRef(null);
  const formParallaxRef = useRef(null);
  const formCardRef = useRef(null);
  const formSpotRef = useRef(null);
  const rafRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, inside: false });

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const updateSpot = useCallback(() => {
    rafRef.current = 0;
    const spot = formSpotRef.current;
    if (!spot) return;
    const { x, y, inside } = pointerRef.current;
    spot.style.opacity = inside ? '1' : '0';
    if (inside) {
      spot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
  }, []);

  const handleCardMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const el = formCardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      inside: true,
    };
    if (!rafRef.current) rafRef.current = requestAnimationFrame(updateSpot);
  };

  const handleCardLeave = () => {
    pointerRef.current = { x: 0, y: 0, inside: false };
    if (!rafRef.current) rafRef.current = requestAnimationFrame(updateSpot);
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const titleLines = section.querySelectorAll('[data-contact-line]');
      const eyebrowBar = section.querySelector('[data-contact-bar]');
      const leftItems = section.querySelectorAll('[data-contact-reveal]');
      const chips = section.querySelectorAll('[data-contact-chip]');
      const dossierCard = section.querySelector('[data-contact-dossier]');
      const dossierRule = section.querySelector('[data-contact-dossier-rule]');
      const formReticles = section.querySelectorAll('[data-contact-reticle]');
      const formBaselines = section.querySelectorAll('[data-contact-baseline]');
      const formBody = section.querySelector('[data-contact-form-body]');

      if (prefersReducedMotion) {
        gsap.set(
          [
            ...titleLines,
            eyebrowBar,
            ...leftItems,
            ...chips,
            dossierCard,
            dossierRule,
            headerRuleRef.current,
            formCardRef.current,
            ...formReticles,
            ...formBaselines,
            formBody,
          ].filter(Boolean),
          { opacity: 1, x: 0, y: 0, scale: 1, scaleX: 1, skewY: 0, rotateX: 0 }
        );
        return;
      }

      // Synchronously pre-hide before first paint so elements never blip before trigger
      if (titleLines.length) gsap.set(titleLines, { y: 42, skewY: 2, opacity: 0 });
      if (eyebrowBar) gsap.set(eyebrowBar, { scaleX: 0 });
      if (leftItems.length) gsap.set(leftItems, { y: 20, opacity: 0 });
      if (chips.length) gsap.set(chips, { y: 16, scale: 0.92, opacity: 0 });
      if (dossierCard) gsap.set(dossierCard, { y: 26, opacity: 0 });
      if (dossierRule) gsap.set(dossierRule, { scaleX: 0 });
      if (formCardRef.current) {
        gsap.set(formCardRef.current, { y: 38, rotateX: 4, scale: 0.97, opacity: 0, transformPerspective: 950 });
      }
      if (formReticles.length) gsap.set(formReticles, { scale: 1.5, opacity: 0 });
      if (formBaselines.length) gsap.set(formBaselines, { scaleX: 0 });
      if (formBody) gsap.set(formBody, { y: 14, opacity: 0 });

      // 1. Scrubbed ambient spotlight parallax
      if (bgGlowRef.current) {
        gsap.fromTo(
          bgGlowRef.current,
          { y: -24 },
          {
            y: 24,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2. Replayable Awwwards Header & Scope Chips Choreography
      const headTl = gsap.timeline({
        defaults: { force3D: true },
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          end: 'bottom 2%',
          toggleActions: 'play reverse play reverse',
          invalidateOnRefresh: true,
        },
      });

      if (eyebrowBar) {
        headTl.to(eyebrowBar, { scaleX: 1, duration: 0.55, ease: 'power3.out', transformOrigin: '0% 50%' }, 0);
      }
      if (leftItems.length) {
        headTl.to(leftItems, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.04);
      }
      if (titleLines.length) {
        headTl.to(titleLines, { y: 0, skewY: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: 'power4.out' }, 0.06);
      }
      if (chips.length) {
        headTl.to(chips, { y: 0, scale: 1, opacity: 1, duration: 0.55, stagger: 0.045, ease: 'back.out(1.35)' }, 0.14);
      }

      // 3. Scrubbed hairline rule drawing across header
      if (headerRuleRef.current) {
        gsap.fromTo(
          headerRuleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              end: 'top 40%',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (dossierCard) {
        const dossierTl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: {
            trigger: dossierCard,
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });
        dossierTl.to(dossierCard, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' });
        if (dossierRule) {
          dossierTl.to(dossierRule, { scaleX: 1, duration: 0.65, ease: 'power3.inOut', transformOrigin: '0% 50%' }, 0.14);
        }
      }

      // 5. Desktop counter-depth parallax wrapper around the form plate
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (!formParallaxRef.current) return;
        gsap.fromTo(
          formParallaxRef.current,
          { y: 16 },
          {
            y: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // 6. Replayable Architectural Drafting Board Form Reveal
      if (formCardRef.current) {
        const formTl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: {
            trigger: formCardRef.current,
            start: 'top 86%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });

        formTl.to(formCardRef.current, {
          y: 0,
          rotateX: 0,
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: 'expo.out',
        });

        if (formReticles.length) {
          formTl.to(
            formReticles,
            { scale: 1, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'back.out(1.7)' },
            0.16
          );
        }
        if (formBody) {
          formTl.to(formBody, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }, 0.14);
        }
        if (formBaselines.length) {
          formTl.to(
            formBaselines,
            { scaleX: 1, duration: 0.65, stagger: 0.06, ease: 'power3.inOut', transformOrigin: '0% 50%' },
            0.2
          );
        }
      }

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectTopic = (topic) => {
    setForm((prev) => ({
      ...prev,
      subject: prev.subject === topic ? '' : topic,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });

    try {
      const res = await api.contact.submit(form);
      setStatus({ type: 'success', text: res.message || 'Message sent!' });
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Failed to send message' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#3E3A38] bg-[#16171A] px-6 py-24 sm:px-10 md:px-12 md:py-28"
    >
      {/* Subtle atmospheric spotlight */}
      <div
        ref={bgGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-16 -inset-y-24 z-0 bg-[radial-gradient(circle_at_78%_34%,rgba(220,108,87,0.10),transparent_48%),radial-gradient(circle_at_14%_72%,rgba(242,239,233,0.035),transparent_52%)] will-change-transform"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p
              data-contact-reveal
              className="gsap-pre-hide inline-flex items-center gap-2.5 font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase"
            >
              <span data-contact-bar className="gsap-pre-scale-x inline-block h-[1.5px] w-4 origin-left bg-[#DC6C57]" />
              <span>Contact</span>
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl">
              {CONTACT_HEADLINE_LINES.map((line) => (
                <span key={line} className="block overflow-hidden">
                  <span data-contact-line className="gsap-pre-hide inline-block origin-bottom-left will-change-transform">
                    {line}
                  </span>
                </span>
              ))}
            </h2>
          </div>

          <div
            data-contact-reveal
            className="gsap-pre-hide inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] text-[#ACA7A1] uppercase"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC6C57]" />
            <span>Open For Select Projects</span>
          </div>
        </div>

        <div
          ref={headerRuleRef}
          aria-hidden="true"
          className="gsap-pre-scale-x mt-8 h-px w-full origin-left bg-gradient-to-r from-[#3E3A38] via-[#DC6C57]/45 to-[#3E3A38]/40"
        />

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Word-Reveal Narrative + Topic Selector + Capabilities Dossier */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-6">
              <ScrollRevealWords
                text="Have an ambitious product, interactive web experience, or full-stack engineering challenge in mind? Drop a note and let's craft it properly."
                className="max-w-md text-base leading-relaxed text-[#F2EFE9] sm:text-lg"
                start="top 88%"
                end="top 52%"
              />

              {/* Quick Topic Chips */}
              <div>
                <p
                  data-contact-reveal
                  className="gsap-pre-hide font-mono text-[10px] tracking-[0.16em] text-[#8E8983] uppercase"
                >
                  - What&apos;s on your mind?
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_TOPICS.map((topic) => {
                    const isSelected = form.subject === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        data-contact-chip
                        onClick={() => handleSelectTopic(topic)}
                        className={`gsap-pre-hide cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-[10.5px] tracking-[0.06em] transition-colors duration-200 ${
                          isSelected
                            ? 'border-[#DC6C57] bg-[#DC6C57]/18 text-[#F2EFE9]'
                            : 'border-[#4A4542] bg-[#191A1D] text-[#D8D3CE] hover:border-[#B8B3AD]/80 hover:text-[#F2EFE9]'
                        }`}
                      >
                        <WaveFlipText text={topic} flipClassName="text-[#DC6C57]" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Capabilities & Social Connect Card */}
            <div
              data-contact-dossier
              className="gsap-pre-hide max-w-md space-y-4 rounded-xl border border-[#3E3A38] bg-[#191A1D] p-5"
            >
              <div className="grid grid-cols-2 gap-4 pb-4">
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#8E8983] uppercase">
                    Status
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-display text-sm font-medium text-[#F2EFE9]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#DC6C57]" />
                    <span>Available</span>
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#8E8983] uppercase">
                    Say Hello
                  </p>
                  <p className="mt-1 font-display text-sm font-medium text-[#F2EFE9]">
                    Anytime
                  </p>
                </div>
              </div>

              <div
                data-contact-dossier-rule
                aria-hidden="true"
                className="gsap-pre-scale-x h-px w-full origin-left bg-white/[0.08]"
              />

              <div>
                <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#8E8983] uppercase">
                  Connect Elsewhere
                </p>
                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-display text-xs font-medium text-[#E5E1DC]"
                    >
                      <WaveFlipText text={social.name} flipClassName="text-[#DC6C57]" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Spotlight Form Card */}
          <div ref={formParallaxRef} className="lg:col-span-7 will-change-transform">
            <form
              ref={formCardRef}
              onSubmit={handleSubmit}
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
              className="gsap-pre-hide relative overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#141517] p-6 shadow-[0_14px_34px_rgba(0,0,0,0.38)] transition-colors duration-300 hover:border-[#DC6C57]/45 sm:p-8 lg:p-10"
            >
              {/* Architectural corner L-reticles */}
              <span
                data-contact-reticle
                aria-hidden="true"
                className="gsap-pre-hide pointer-events-none absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-[#DC6C57]/75"
              />
              <span
                data-contact-reticle
                aria-hidden="true"
                className="gsap-pre-hide pointer-events-none absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-[#F2EFE9]/45"
              />
              <span
                data-contact-reticle
                aria-hidden="true"
                className="gsap-pre-hide pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-[#F2EFE9]/45"
              />
              <span
                data-contact-reticle
                aria-hidden="true"
                className="gsap-pre-hide pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-[#DC6C57]/75"
              />

              {/* Pointer-tracking terracotta glow */}
              <div
                ref={formSpotRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute left-0 top-0 z-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(220,108,87,0.14)_0%,rgba(242,239,233,0.03)_45%,transparent_72%)] transition-opacity duration-300 will-change-transform"
              />

              <div data-contact-form-body className="gsap-pre-hide relative z-10 space-y-6">
                {/* Invisible anti-bot honeypot */}
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-px w-px opacity-0"
                />
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="group relative">
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[10px] tracking-[0.15em] text-[#A6A19B] uppercase"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Jane Doe"
                      className="mt-2 w-full bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none"
                    />
                    <span
                      data-contact-baseline
                      aria-hidden="true"
                      className="gsap-pre-scale-x pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left bg-[#3E3A38]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#DC6C57] transition-transform duration-300 ease-out group-focus-within:scale-x-100"
                    />
                  </div>

                  <div className="group relative">
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[10px] tracking-[0.15em] text-[#A6A19B] uppercase"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="jane@example.com"
                      className="mt-2 w-full bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none"
                    />
                    <span
                      data-contact-baseline
                      aria-hidden="true"
                      className="gsap-pre-scale-x pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left bg-[#3E3A38]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#DC6C57] transition-transform duration-300 ease-out group-focus-within:scale-x-100"
                    />
                  </div>
                </div>

                <div className="group relative">
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-[10px] tracking-[0.15em] text-[#A6A19B] uppercase"
                  >
                    Project Scope
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Interactive Web Experience, Full-Stack Build..."
                    className="mt-2 w-full bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none"
                  />
                  <span
                    data-contact-baseline
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-[#3E3A38]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#DC6C57] transition-transform duration-300 ease-out group-focus-within:scale-x-100"
                  />
                </div>

                <div className="group relative">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10px] tracking-[0.15em] text-[#A6A19B] uppercase"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell me about your goals, timeline, and vision..."
                    className="mt-2 w-full resize-y bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none"
                  />
                  <span
                    data-contact-baseline
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-[#3E3A38]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#DC6C57] transition-transform duration-300 ease-out group-focus-within:scale-x-100"
                  />
                </div>

                {status.text && (
                  <p
                    className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
                      status.type === 'success'
                        ? 'border-[#DC6C57]/55 bg-[#DC6C57]/15 text-[#F2EFE9]'
                        : 'border-rose-500/35 bg-rose-950/30 text-rose-300'
                    }`}
                  >
                    {status.text}
                  </p>
                )}

                <div className="pt-2">
                  <DirectionalFlipButton
                    type="submit"
                    disabled={submitting}
                    label={submitting ? 'Sending...' : 'Send Message'}
                    showArrow
                    variant="light"
                    ariaLabel="Send message"
                    className="h-[38px] px-5"
                    textClassName="text-[12px] font-medium"
                  />
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
