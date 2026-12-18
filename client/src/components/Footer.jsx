import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import sakshamLogo from '../assets/saksham-logo.svg';
import { useLenis } from '../context/LenisContext.jsx';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import DirectionalFlipButton from './DirectionalFlipButton.jsx';
import { SOCIAL_LINKS } from './Navbar.jsx';
import ScrollRevealWords from './ScrollRevealWords.jsx';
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
  const topSweepRef = useRef(null);
  const gridRef = useRef(null);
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
      const logoMark = footer.querySelector('[data-footer-logo]');
      const brandItems = footer.querySelectorAll('[data-footer-brand]');
      const clockPill = footer.querySelector('[data-footer-clock]');
      const navLinks = footer.querySelectorAll('[data-footer-link]');
      const emailCard = footer.querySelector('[data-footer-email]');
      const emailScan = footer.querySelector('[data-footer-scan]');
      const socialLinks = footer.querySelectorAll('[data-footer-social]');
      const wordmarkWrap = footer.querySelector('[data-footer-wordmark]');
      const colophonLeft = footer.querySelector('[data-footer-colophon-left]');
      const colophonRight = footer.querySelector('[data-footer-colophon-right]');
      const colophon = footer.querySelector('[data-footer-colophon]');

      if (prefersReducedMotion) {
        setWordmarkReady(true);
        gsap.set(
          [
            ...cols,
            logoMark,
            ...brandItems,
            clockPill,
            ...navLinks,
            emailCard,
            ...socialLinks,
            wordmarkWrap,
            colophonLeft,
            colophonRight,
          ].filter(Boolean),
          { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
        );
        if (emailScan) gsap.set(emailScan, { opacity: 0 });
        if (ruleRef.current) gsap.set(ruleRef.current, { scaleX: 1 });
        if (topSweepRef.current) gsap.set(topSweepRef.current, { scaleX: 1 });
        return;
      }

      // Synchronously pre-set initial hidden states before first paint so nothing blips
      if (cols.length) gsap.set(cols, { y: 24, opacity: 0 });
      if (logoMark) gsap.set(logoMark, { rotate: -180, scale: 0.55, opacity: 0 });
      if (brandItems.length) gsap.set(brandItems, { y: 14, opacity: 0 });
      if (clockPill) gsap.set(clockPill, { x: -16, opacity: 0 });
      if (navLinks.length) gsap.set(navLinks, { y: 24, rotate: 2, opacity: 0 });
      if (emailCard) gsap.set(emailCard, { y: 18, scale: 0.96, opacity: 0 });
      if (emailScan) gsap.set(emailScan, { scaleX: 0, opacity: 0 });
      if (socialLinks.length) gsap.set(socialLinks, { y: 12, opacity: 0 });
      if (wordmarkWrap) gsap.set(wordmarkWrap, { opacity: 0 });
      if (colophonLeft) gsap.set(colophonLeft, { x: -16, opacity: 0 });
      if (colophonRight) gsap.set(colophonRight, { x: 16, opacity: 0 });

      // 1. Scrubbed top terracotta highlight sweep & architectural grid parallax
      if (topSweepRef.current) {
        gsap.fromTo(
          topSweepRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: '50% 50%',
            scrollTrigger: {
              trigger: footer,
              start: 'top 94%',
              end: 'top 62%',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (gridRef.current) {
        gsap.fromTo(
          gridRef.current,
          { y: 24 },
          {
            y: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2. Top 3-column Awwwards entrance choreography (always replays when scrolling back down)
      const topTl = gsap.timeline({
        defaults: { force3D: true },
        scrollTrigger: {
          trigger: footer,
          start: 'top 88%',
          end: 'max',
          toggleActions: 'play none none reverse',
          invalidateOnRefresh: true,
        },
      });

      if (cols.length) {
        topTl.to(cols, { y: 0, opacity: 1, duration: 0.72, stagger: 0.08, ease: 'power3.out' }, 0);
      }
      if (logoMark) {
        topTl.to(logoMark, { rotate: 0, scale: 1, opacity: 1, duration: 0.85, ease: 'back.out(1.5)' }, 0.05);
      }
      if (brandItems.length) {
        topTl.to(brandItems, { y: 0, opacity: 1, duration: 0.65, stagger: 0.06, ease: 'power3.out' }, 0.1);
      }
      if (clockPill) {
        topTl.to(clockPill, { x: 0, opacity: 1, duration: 0.68, ease: 'power3.out' }, 0.22);
      }
      if (navLinks.length) {
        topTl.to(navLinks, { y: 0, rotate: 0, opacity: 1, duration: 0.7, stagger: 0.055, ease: 'power4.out' }, 0.12);
      }
      if (emailCard) {
        topTl.to(emailCard, { y: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'expo.out' }, 0.14);
      }
      if (emailScan) {
        topTl
          .to(emailScan, { scaleX: 1, opacity: 1, duration: 0.45, ease: 'power3.out', transformOrigin: '0% 50%' }, 0.34)
          .to(emailScan, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 0.78);
      }
      if (socialLinks.length) {
        topTl.to(socialLinks, { y: 0, opacity: 1, duration: 0.52, stagger: 0.05, ease: 'power3.out' }, 0.24);
      }

      // 3. Scrubbed hairline rule before the monumental wordmark
      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            transformOrigin: '0% 50%',
            scrollTrigger: {
              trigger: ruleRef.current,
              start: 'top 95%',
              end: 'top 66%',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 4. Monumental SAKSHAM wordmark fade + replayable TechText blueprint metrics reveal
      // Keep wordmarkWrap transform-free so TechText's position:fixed drag canvas never breaks scrollHeight
      if (wordmarkWrap) {
        gsap.to(wordmarkWrap, {
          opacity: 1,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wordmarkWrap,
            start: 'top 94%',
            end: 'max',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
            onEnter: () => setWordmarkReady(true),
            onLeaveBack: () => setWordmarkReady(false),
          },
        });
      }

      // 5. Opposing horizontal glides on Bottom Colophon & Back-to-Top
      if (colophon) {
        const colophonTl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: {
            trigger: colophon,
            start: 'top 99%',
            end: 'max',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });
        if (colophonLeft) {
          colophonTl.to(colophonLeft, { x: 0, opacity: 1, duration: 0.68, ease: 'power3.out' }, 0);
        }
        if (colophonRight) {
          colophonTl.to(colophonRight, { x: 0, opacity: 1, duration: 0.68, ease: 'power3.out' }, 0.06);
        }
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
      {/* Scrubbed top terracotta highlight sweep along border-t */}
      <div
        ref={topSweepRef}
        aria-hidden="true"
        className="gsap-pre-scale-x pointer-events-none absolute inset-x-0 top-0 z-20 h-[1.5px] origin-center bg-gradient-to-r from-transparent via-[#DC6C57]/80 to-transparent"
      />

      {/* Clipped background effects container so grid & spotlight never bleed past footer bottom */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          ref={gridRef}
          className="pointer-events-none absolute -inset-y-10 inset-x-0 opacity-[0.22] will-change-transform"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Pointer-tracking terracotta ambient glow */}
        <div
          ref={spotRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 top-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(220,108,87,0.16)_0%,rgba(220,108,87,0.05)_44%,transparent_72%)] transition-opacity duration-300 will-change-transform"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Top 3-Column Editorial Grid */}
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          {/* Col 1: Brand, Word-Reveal Bio & Live Local Time */}
          <div data-footer-reveal className="gsap-pre-hide md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                data-footer-logo
                src={sakshamLogo}
                width={28}
                height={35}
                decoding="async"
                alt=""
                aria-hidden="true"
                className="gsap-pre-hide h-7 w-auto select-none"
              />
              <div data-footer-brand className="gsap-pre-hide">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#DC6C57] uppercase">
                  Portfolio Edition 03
                </p>
                <p className="font-display text-lg font-bold tracking-tight text-[#F2EFE9]">
                  Saksham Shrestha
                </p>
              </div>
            </div>

            <ScrollRevealWords
              text="Independent creative developer blending thoughtful visual architecture, fluid motion choreography, and resilient full-stack engineering."
              className="mt-5 max-w-sm text-sm leading-relaxed text-[#F2EFE9]"
              start="top 95%"
              end="top 70%"
            />

            <div
              data-footer-clock
              className="gsap-pre-hide mt-6 inline-flex items-center gap-3 rounded-lg border border-[#3E3A38] bg-[#18191B]/90 px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-[#ACA7A1] uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC6C57]" />
              <span>Kathmandu, NP &middot; {localTime}</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div data-footer-reveal className="gsap-pre-hide md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#DC6C57] uppercase">
              Index
            </p>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((item) => (
                <li key={item.target} className="overflow-hidden">
                  <button
                    type="button"
                    data-footer-link
                    onClick={() => handleNavJump(item.target)}
                    className="gsap-pre-hide cursor-pointer font-display text-sm font-medium text-[#F2EFE9] focus-visible:outline-none"
                  >
                    <WaveFlipText text={item.label} flipClassName="text-[#DC6C57]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Direct Contact & Socials */}
          <div data-footer-reveal className="gsap-pre-hide md:col-span-4">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#DC6C57] uppercase">
              Direct Line
            </p>

            <button
              type="button"
              data-footer-email
              onClick={handleCopyEmail}
              className="gsap-pre-hide group relative mt-4 flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-xl border border-[#3E3A38] bg-[#18191B] px-4 py-3 text-left transition-colors duration-200 hover:border-[#DC6C57]/75"
            >
              <span
                data-footer-scan
                aria-hidden="true"
                className="gsap-pre-hide gsap-pre-scale-x pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left bg-gradient-to-r from-[#DC6C57] via-[#E68875] to-transparent"
              />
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
                  data-footer-social
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="gsap-pre-hide font-display text-xs font-medium text-[#E5E1DC]"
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
          className="gsap-pre-scale-x mt-14 h-px w-full origin-left bg-gradient-to-r from-[#3E3A38] via-[#DC6C57]/45 to-[#3E3A38]"
        />

        {/* Monumental Interactive TechText Wordmark (extra top space so label pill clears divider) */}
        <div
          data-footer-wordmark
          className="gsap-pre-hide relative pb-6 pt-12 has-[[data-tech-floating='true']]:z-40 sm:pb-8 sm:pt-14"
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
            introDuration={0.85}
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
          <div
            data-footer-colophon-left
            className="gsap-pre-hide flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] tracking-[0.12em] text-[#8E8983] uppercase"
          >
            <span>SAKSHAM&reg; {new Date().getFullYear()} &mdash; All Rights Reserved.</span>
            <span className="hidden text-white/20 sm:inline">|</span>
            <span>27&deg; 43&apos; N &middot; 85&deg; 19&apos; E</span>
          </div>

          <div data-footer-colophon-right className="gsap-pre-hide">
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
      </div>
    </footer>
  );
}
