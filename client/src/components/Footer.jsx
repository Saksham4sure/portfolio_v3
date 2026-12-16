import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import sakshamLogo from '../assets/saksham-logo.svg';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import { SOCIAL_LINKS } from './Navbar.jsx';
import TechText from './TechText.jsx';
import WaveFlipText from './WaveFlipText.jsx';

const EMAIL_ADDRESS = 'sakshamorig123@gmail.com';

const FOOTER_LINKS = [
  { label: 'Home', target: '#hero' },
  { label: 'Skills', target: '#skills' },
  { label: 'About', target: '#about' },
  { label: 'Projects', target: '#projects' },
  { label: 'Contact', target: '#contact' },
];

function getKathmanduTime() {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kathmandu',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'GMT +5:45';
  }
}

async function copyEmail(text) {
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

export default function Footer() {
  const footerRef = useRef(null);
  const spotRef = useRef(null);
  const ruleRef = useRef(null);
  const pointerRafRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const copyTimerRef = useRef(null);

  const { scrollTo } = useLenis();
  const location = useLocation();
  const navigate = useNavigate();

  const [wordmarkReady, setWordmarkReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState(getKathmanduTime);

  useEffect(() => {
    const timer = setInterval(() => {
      setLocalTime(getKathmanduTime());
    }, 30000);
    return () => {
      clearInterval(timer);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const updateSpotlight = useCallback(() => {
    pointerRafRef.current = 0;
    const spot = spotRef.current;
    if (!spot) return;
    const { x, y, inside } = pointerRef.current;
    spot.style.opacity = inside ? '1' : '0';
    if (inside) {
      spot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
  }, []);

  const handlePointerMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const el = footerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      inside: true,
    };
    if (!pointerRafRef.current) {
      pointerRafRef.current = requestAnimationFrame(updateSpotlight);
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0, inside: false };
    if (!pointerRafRef.current) {
      pointerRafRef.current = requestAnimationFrame(updateSpotlight);
    }
  };

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const cols = footer.querySelectorAll('[data-footer-reveal]');
      const wordmarkWrap = footer.querySelector('[data-footer-wordmark]');
      const colophon = footer.querySelector('[data-footer-colophon]');

      if (prefersReducedMotion) {
        setWordmarkReady(true);
        if (ruleRef.current) gsap.set(ruleRef.current, { scaleX: 1 });
        return;
      }

      if (cols.length) {
        gsap.fromTo(
          cols,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: footer,
              start: 'top 85%',
              once: true,
              onEnter: () => setWordmarkReady(true),
            },
          }
        );
      }

      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.0,
            ease: 'expo.out',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: footer,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }

      if (wordmarkWrap) {
        gsap.fromTo(
          wordmarkWrap,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wordmarkWrap,
              start: 'top 92%',
              once: true,
              onEnter: () => setWordmarkReady(true),
            },
          }
        );
      }

      if (colophon) {
        gsap.fromTo(
          colophon,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: colophon,
              start: 'top 96%',
              once: true,
            },
          }
        );
      }
    },
    { scope: footerRef }
  );

  useEffect(() => {
    if (location.pathname !== '/') {
      setWordmarkReady(true);
    }
  }, [location.pathname]);

  const handleNavJump = (target) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollTo(target === '#hero' ? 0 : target, { offset: 0 }), 140);
      return;
    }
    scrollTo(target === '#hero' ? 0 : target, { offset: 0 });
  };

  const handleCopyEmail = async () => {
    const ok = await copyEmail(EMAIL_ADDRESS);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer
      ref={footerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-x-clip border-t border-[#3E3A38] bg-[#111214] px-6 pb-8 pt-16 text-[#F2EFE9] sm:px-10 sm:pt-20 md:px-12"
    >
      {/* Subtle blueprint grid + grain texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Pointer-tracking terracotta ambient glow */}
      <div
        ref={spotRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 top-0 z-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(220,108,87,0.16)_0%,rgba(220,108,87,0.05)_44%,transparent_72%)] transition-opacity duration-300 will-change-transform"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Top 3-Column Editorial Grid */}
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          {/* Col 1: Brand & Live Local Time */}
          <div data-footer-reveal className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={sakshamLogo}
                alt=""
                aria-hidden="true"
                className="h-7 w-auto select-none"
              />
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#DC6C57] uppercase">
                  Portfolio Edition 03
                </p>
                <p className="font-display text-lg font-bold tracking-tight text-[#F2EFE9]">
                  Saksham Shrestha
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#B8B3AD]">
              Independent creative developer blending thoughtful visual architecture, fluid motion
              choreography, and resilient full-stack engineering.
            </p>

            <div className="mt-6 inline-flex items-center gap-3 rounded-lg border border-[#3E3A38] bg-[#18191B]/90 px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-[#ACA7A1] uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#DC6C57]" />
              <span>Kathmandu, NP &middot; {localTime}</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div data-footer-reveal className="md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#DC6C57] uppercase">
              Index
            </p>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((item) => (
                <li key={item.target}>
                  <button
                    type="button"
                    onClick={() => handleNavJump(item.target)}
                    className="cursor-pointer font-display text-sm font-medium text-[#F2EFE9] focus-visible:outline-none"
                  >
                    <WaveFlipText text={item.label} flipClassName="text-[#DC6C57]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Direct Contact & Socials */}
          <div data-footer-reveal className="md:col-span-4">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#DC6C57] uppercase">
              Direct Line
            </p>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="group mt-4 flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#3E3A38] bg-[#18191B] px-4 py-3 text-left transition-colors duration-200 hover:border-[#DC6C57]/75"
            >
              <span className="truncate font-mono text-xs text-[#F2EFE9]">{EMAIL_ADDRESS}</span>
              <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[#DC6C57] uppercase">
                {copied ? 'COPIED ✓' : 'COPY'}
              </span>
            </button>

            <p className="mt-6 font-mono text-[10px] tracking-[0.18em] text-[#A6A19B] uppercase">
              Socials
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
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

        {/* Animated Hairline Divider */}
        <div
          ref={ruleRef}
          aria-hidden="true"
          className="mt-14 h-px w-full bg-gradient-to-r from-[#3E3A38] via-[#DC6C57]/45 to-[#3E3A38]"
        />

        {/* Monumental Interactive TechText Wordmark */}
        <div
          data-footer-wordmark
          className="relative py-6 has-[[data-tech-floating='true']]:z-40 sm:py-8"
        >
          <TechText
            text="SAKSHAM"
            fontSize="auto"
            fontWeight={400}
            letterSpacing="0.02em"
            color="#F2EFE9"
            accentColor="#DC6C57"
            align="center"
            reach={180}
            softness={0.7}
            dashLength={5}
            dashGap={3}
            strokeWidth={1.5}
            reveal="letter"
            specks={16}
            selection
            labels
            draggable
            bounce={0.45}
            clickKick
            intro="metrics"
            introDuration={1.1}
            ready={wordmarkReady}
            guides={false}
            sweep
            sweepGroup="footer-wordmark"
            speed={0.95}
            className="font-condensed mx-auto w-full text-center text-[clamp(4.4rem,22vw,16.5rem)] leading-[0.82] uppercase"
          />
        </div>

        {/* Bottom Colophon & Back To Top */}
        <div
          data-footer-colophon
          className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center"
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] tracking-[0.12em] text-[#8E8983] uppercase">
            <span>SAKSHAM&reg; {new Date().getFullYear()} &mdash; All Rights Reserved.</span>
            <span className="hidden text-white/20 sm:inline">|</span>
            <span>27&deg; 43&apos; N &middot; 85&deg; 19&apos; E</span>
          </div>

          <DirectionalFlipButton
            label="Back to Top"
            showArrow
            onClick={() => scrollTo(0)}
            ariaLabel="Back to top of page"
            className="h-[32px] gap-2.5 px-3.5"
            textClassName="text-[11px] font-normal"
          />
        </div>
      </div>
    </footer>
  );
}
