import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import { SOCIAL_LINKS } from './Navbar.jsx';
import WaveFlipText from './WaveFlipText.jsx';

const QUICK_TOPICS = [
  'Full-Stack Product',
  'Creative Frontend',
  'Motion & Interactive',
  'Collaboration',
];

const CONTACT_HEADLINE_LINES = [
  ["LET'S", 'BUILD'],
  ['SOMETHING', 'MEANINGFUL.'],
];

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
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
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const titleWords = section.querySelectorAll('[data-contact-word]');
      const leftItems = section.querySelectorAll('[data-contact-reveal]');
      const chips = section.querySelectorAll('[data-contact-chip]');
      const dossierCard = section.querySelector('[data-contact-dossier]');
      const cardRule = section.querySelector('[data-contact-card-rule]');
      const specItems = section.querySelectorAll('[data-contact-spec]');
      const socialItems = section.querySelectorAll('[data-contact-social]');
      const formFields = section.querySelectorAll('[data-contact-field]');
      const formBaselines = section.querySelectorAll('[data-contact-baseline]');
      const formReticles = section.querySelectorAll('[data-contact-reticle]');

      // 1. Scrubbed ambient spotlight parallax
      if (bgGlowRef.current) {
        gsap.fromTo(
          bgGlowRef.current,
          { y: -28 },
          {
            y: 28,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2. Masked tilted word-by-word headline entrance
      if (titleWords.length) {
        gsap.fromTo(
          titleWords,
          { yPercent: 118, rotate: 2.5, opacity: 0 },
          {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.05,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 82%',
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 3. Header metadata & narrative glide
      if (leftItems.length) {
        gsap.fromTo(
          leftItems,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 4. Scrubbed hairline rule drawing across header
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
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 5. Tactile stagger for quick scope topic chips
      if (chips.length) {
        gsap.fromTo(
          chips,
          { y: 16, scale: 0.92, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            stagger: 0.055,
            delay: 0.14,
            ease: 'back.out(1.35)',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: chips[0],
              start: 'top 88%',
              once: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 6. Capabilities & Social dossier card micro-choreography
      if (dossierCard) {
        const dossierTl = gsap.timeline({
          scrollTrigger: {
            trigger: dossierCard,
            start: 'top 88%',
            once: true,
            invalidateOnRefresh: true,
          },
        });

        dossierTl.fromTo(
          dossierCard,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );

        if (cardRule) {
          dossierTl.fromTo(
            cardRule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.65,
              ease: 'power3.inOut',
              transformOrigin: '0% 50%',
              clearProps: 'transform',
            },
            0.16
          );
        }

        if (specItems.length) {
          dossierTl.fromTo(
            specItems,
            { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.2
          );
        }

        if (socialItems.length) {
          dossierTl.fromTo(
            socialItems,
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.52,
              stagger: 0.05,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.3
          );
        }
      }

      // 7. Desktop counter-depth parallax wrapper around the form plate (never conflicts with formCardRef entrance)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (!formParallaxRef.current) return;
        gsap.fromTo(
          formParallaxRef.current,
          { y: 18 },
          {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // 8. Form plate curtain entrance + corner reticles + drafted field baselines
      if (formCardRef.current) {
        const formTl = gsap.timeline({
          scrollTrigger: {
            trigger: formCardRef.current,
            start: 'top 86%',
            once: true,
            invalidateOnRefresh: true,
          },
        });

        formTl.fromTo(
          formCardRef.current,
          {
            y: 44,
            scale: 0.975,
            opacity: 0,
            clipPath: 'inset(0% 0% 16% 0%)',
          },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.95,
            ease: 'expo.out',
            clearProps: 'transform,opacity,clipPath',
          }
        );

        if (formReticles.length) {
          formTl.fromTo(
            formReticles,
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.45,
              stagger: 0.05,
              ease: 'back.out(2)',
              clearProps: 'transform,opacity',
            },
            0.22
          );
        }

        if (formFields.length) {
          formTl.fromTo(
            formFields,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.065,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.16
          );
        }

        if (formBaselines.length) {
          formTl.fromTo(
            formBaselines,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.7,
              stagger: 0.07,
              ease: 'power3.inOut',
              transformOrigin: '0% 50%',
              clearProps: 'transform',
            },
            0.22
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
      {/* Subtle atmospheric spotlight (oversized bleed so edges never clip inside section) */}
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
              className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase"
            >
              Contact
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl">
              {CONTACT_HEADLINE_LINES.map((words, lIdx) => (
                <span key={lIdx} className="flex flex-wrap gap-x-[0.26em]">
                  {words.map((word) => (
                    <span key={word} className="inline-block overflow-hidden">
                      <span
                        data-contact-word
                        className="inline-block origin-bottom-left will-change-transform"
                      >
                        {word}
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </h2>
          </div>

          <div
            data-contact-reveal
            className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] text-[#ACA7A1] uppercase"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#DC6C57]" />
            <span>Open For Select Projects</span>
          </div>
        </div>

        <div
          ref={headerRuleRef}
          aria-hidden="true"
          className="mt-8 h-px w-full bg-gradient-to-r from-[#3E3A38] via-[#DC6C57]/45 to-[#3E3A38]/40"
        />

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Narrative + Topic Selector + Capabilities Dossier */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-6">
              <p
                data-contact-reveal
                className="max-w-md text-base leading-relaxed text-[#B8B3AD] sm:text-lg"
              >
                Have an ambitious product, interactive web experience, or full-stack engineering
                challenge in mind? Drop a note and let&apos;s craft it properly.
              </p>

              {/* Quick Topic Chips */}
              <div>
                <p
                  data-contact-reveal
                  className="font-mono text-[10px] tracking-[0.16em] text-[#8E8983] uppercase"
                >
                  Select Scope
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
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-[10.5px] tracking-[0.06em] transition-colors duration-200 ${
                          isSelected
                            ? 'border-[#DC6C57] bg-[#DC6C57]/15 text-[#F2EFE9]'
                            : 'border-[#3E3A38] bg-[#191A1D] text-[#B8B3AD] hover:border-[#B8B3AD]/70 hover:text-[#F2EFE9]'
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
              className="max-w-md space-y-4 rounded-xl border border-[#3E3A38] bg-[#191A1D] p-5"
            >
              <div className="grid grid-cols-2 gap-4 pb-4">
                <div data-contact-spec>
                  <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#8E8983] uppercase">
                    Focus
                  </p>
                  <p className="mt-1 font-display text-sm font-medium text-[#F2EFE9]">
                    Motion &amp; Full-Stack
                  </p>
                </div>
                <div data-contact-spec>
                  <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#8E8983] uppercase">
                    Collaboration
                  </p>
                  <p className="mt-1 font-display text-sm font-medium text-[#F2EFE9]">
                    Remote &middot; Worldwide
                  </p>
                </div>
              </div>

              <div
                data-contact-card-rule
                aria-hidden="true"
                className="h-px w-full bg-white/[0.08]"
              />

              <div>
                <p
                  data-contact-spec
                  className="font-mono text-[9.5px] tracking-[0.14em] text-[#8E8983] uppercase"
                >
                  Connect Elsewhere
                </p>
                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.name}
                      data-contact-social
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
              className="relative overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#141517] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#DC6C57]/45 sm:p-8 lg:p-10"
            >
              {/* Architectural corner L-reticles */}
              <span
                data-contact-reticle
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-[#DC6C57]/70"
              />
              <span
                data-contact-reticle
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-[#F2EFE9]/40"
              />
              <span
                data-contact-reticle
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-[#F2EFE9]/40"
              />
              <span
                data-contact-reticle
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-[#DC6C57]/70"
              />

              {/* Pointer-tracking terracotta glow */}
              <div
                ref={formSpotRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute left-0 top-0 z-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(220,108,87,0.14)_0%,rgba(242,239,233,0.03)_45%,transparent_72%)] transition-opacity duration-300 will-change-transform"
              />

              <div className="relative z-10 space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div data-contact-field className="group relative">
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
                      className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-[#3E3A38]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#DC6C57] transition-transform duration-300 ease-out group-focus-within:scale-x-100"
                    />
                  </div>

                  <div data-contact-field className="group relative">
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
                      className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-[#3E3A38]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#DC6C57] transition-transform duration-300 ease-out group-focus-within:scale-x-100"
                    />
                  </div>
                </div>

                <div data-contact-field className="group relative">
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

                <div data-contact-field className="group relative">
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

                <div data-contact-field className="pt-2">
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
