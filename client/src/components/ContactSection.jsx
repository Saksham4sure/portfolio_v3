import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import WaveFlipText from './WaveFlipText.jsx';

const EMAIL_ADDRESS = 'sakshamorig123@gmail.com';

const QUICK_TOPICS = [
  'Full-Stack Product',
  'Creative Frontend',
  'Motion & Interactive',
  'Collaboration',
];

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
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

export default function ContactSection() {
  const sectionRef = useRef(null);
  const headerRuleRef = useRef(null);
  const formCardRef = useRef(null);
  const formSpotRef = useRef(null);
  const rafRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const copyTimerRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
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

      const leftItems = section.querySelectorAll('[data-contact-reveal]');
      const formFields = section.querySelectorAll('[data-contact-field]');

      if (leftItems.length) {
        gsap.fromTo(
          leftItems,
          { y: 26, opacity: 0 },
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
            },
          }
        );
      }

      if (headerRuleRef.current) {
        gsap.fromTo(
          headerRuleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.95,
            ease: 'expo.out',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (formCardRef.current) {
        gsap.fromTo(
          formCardRef.current,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: formCardRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      if (formFields.length) {
        gsap.fromTo(
          formFields,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.07,
            delay: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: formCardRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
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

  const handleCopyEmail = async () => {
    const ok = await copyText(EMAIL_ADDRESS);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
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
      className="relative overflow-x-clip border-t border-[#3E3A38] bg-[#16171A] px-6 py-24 sm:px-10 md:px-12 md:py-28"
    >
      {/* Subtle atmospheric spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_78%_30%,rgba(220,108,87,0.10),transparent_48%),radial-gradient(circle_at_14%_72%,rgba(242,239,233,0.035),transparent_52%)]"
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
            <h2
              data-contact-reveal
              className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:mt-2 sm:text-3xl md:text-4xl"
            >
              LET&apos;S BUILD SOMETHING MEANINGFUL.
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
          className="mt-8 h-px w-full bg-[#3E3A38]"
        />

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Narrative + Topic Selector + Copy Email */}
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
              <div data-contact-reveal>
                <p className="font-mono text-[10px] tracking-[0.16em] text-[#8E8983] uppercase">
                  00 // Select Scope (Optional)
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_TOPICS.map((topic) => {
                    const isSelected = form.subject === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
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

            {/* Direct Email Strip */}
            <div data-contact-reveal>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#8E8983] uppercase">
                Direct Email
              </p>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="mt-2.5 flex w-full max-w-md cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#3E3A38] bg-[#191A1D] px-4 py-3.5 text-left transition-colors duration-200 hover:border-[#DC6C57]/75"
              >
                <span className="truncate font-mono text-xs text-[#F2EFE9]">
                  {EMAIL_ADDRESS}
                </span>
                <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[#DC6C57] uppercase">
                  {copied ? 'COPIED ✓' : 'COPY'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Spotlight Form Card */}
          <div className="lg:col-span-7">
            <form
              ref={formCardRef}
              onSubmit={handleSubmit}
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
              className="relative overflow-hidden rounded-2xl border border-[#3E3A38] bg-[#141517] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#DC6C57]/45 sm:p-8 lg:p-10"
            >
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
                      01 // Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Jane Doe"
                      className="mt-2 w-full border-b border-[#3E3A38] bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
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
                      02 // Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="jane@example.com"
                      className="mt-2 w-full border-b border-[#3E3A38] bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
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
                    03 // Project Scope
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Interactive Web Experience, Full-Stack Build..."
                    className="mt-2 w-full border-b border-[#3E3A38] bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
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
                    04 // Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell me about your goals, timeline, and vision..."
                    className="mt-2 w-full resize-y border-b border-[#3E3A38] bg-transparent pb-2.5 text-sm text-[#F2EFE9] placeholder:text-[#6E6A65] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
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
