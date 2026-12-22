import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import ArchiveButton from '../components/ArchiveButton.jsx';
import DisplacementImage from '../components/DisplacementImage.jsx';
import TransitionLink from '../components/TransitionLink.jsx';
import TypeReveal from '../components/TypeReveal.jsx';
import { useLenis } from '../context/LenisContext.jsx';
import { api } from '../lib/api.js';
import { ARCHIVE_EASES, gsap, useGSAP } from '../lib/gsap.js';
import { lockScroll } from '../lib/scrollLock.js';
import { prefersReducedMotion } from '../lib/textMotion.js';
import {
  SITE_PROFILE,
  applyPageSeo,
  buildProjectSchema,
  getSiteOrigin,
  truncateDescription,
} from '../lib/seo.js';

function cleanText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/^\s*card\s+summary\s*:\s*/i, '').trim();
}

function safeUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function splitParagraphs(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function getOptimisticProject(state, slug) {
  const c = state?.project;
  if (!c || c.slug !== slug) return null;
  return Object.hasOwn(c, 'createdAt') ? c : null;
}

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const { getLenis } = useLenis();
  const pageRef = useRef(null);

  const initialOptimistic = getOptimisticProject(location.state, slug);
  const [project, setProject] = useState(initialOptimistic);
  const [prevProject, setPrevProject] = useState(null);
  const [nextProject, setNextProject] = useState(null);
  const [loading, setLoading] = useState(!initialOptimistic);
  const [error, setError] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    setLightboxIdx(null);
  }, [slug, getLenis]);

  useEffect(() => {
    let active = true;
    const optimistic = getOptimisticProject(location.state, slug);
    if (optimistic) {
      setProject(optimistic);
      setLoading(false);
    } else {
      setProject(null);
      setLoading(true);
    }
    setError('');
    setPrevProject(null);
    setNextProject(null);

    api.projects
      .getBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProject(res.project);
        setPrevProject(res.prevProject || null);
        setNextProject(res.nextProject || null);
      })
      .catch((err) => {
        if (!active) return;
        if (!optimistic) setError(err.message || 'Project not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, location.state]);

  useEffect(() => {
    const origin = getSiteOrigin();
    if (project?.title) {
      applyPageSeo({
        title: project.seoTitle
          ? `${project.seoTitle} — ${SITE_PROFILE.name}`
          : `${project.title} — ${SITE_PROFILE.name} | Archive`,
        ogTitle: `${project.title} — ${SITE_PROFILE.name}`,
        description: truncateDescription(
          project.seoDescription || cleanText(project.summary) || project.description
        ),
        keywords: [
          project.title,
          project.category,
          ...(Array.isArray(project.techStack) ? project.techStack : []),
          SITE_PROFILE.name,
        ].filter(Boolean),
        path: `/projects/${encodeURIComponent(project.slug || slug)}`,
        type: 'article',
        image: project.imageUrl || SITE_PROFILE.ogImagePath,
        schema: buildProjectSchema(origin, project),
      });
    } else if (!loading && error) {
      applyPageSeo({
        title: `Entry Not Found — ${SITE_PROFILE.name}`,
        path: `/projects/${encodeURIComponent(slug || '')}`,
        robots: 'noindex, nofollow',
        schema: null,
      });
    }
  }, [project, loading, error, slug]);

  const gallery = useMemo(
    () => (Array.isArray(project?.gallery) ? project.gallery.filter((g) => g?.imageUrl) : []),
    [project]
  );

  useEffect(() => {
    if (lightboxIdx === null || gallery.length === 0) return undefined;
    return lockScroll();
  }, [lightboxIdx, gallery.length]);

  useEffect(() => {
    if (lightboxIdx === null || gallery.length === 0) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % gallery.length);
      else if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, gallery.length]);

  const narrativeSections = useMemo(() => {
    if (!project) return [];
    const list = [];
    const overview = splitParagraphs(project.description);
    if (overview.length > 0) {
      list.push({ id: 'overview', num: '01', label: 'Overview', title: 'Context & Vision', paragraphs: overview });
    } else if (project.summary) {
      list.push({ id: 'overview', num: '01', label: 'Overview', title: 'Brief', paragraphs: [cleanText(project.summary)] });
    }
    const challenge = splitParagraphs(project.challenge);
    if (challenge.length > 0) {
      list.push({ id: 'challenge', num: String(list.length + 1).padStart(2, '0'), label: 'Challenge', title: 'Constraints', paragraphs: challenge });
    }
    const solution = splitParagraphs(project.solution);
    if (solution.length > 0) {
      list.push({ id: 'solution', num: String(list.length + 1).padStart(2, '0'), label: 'Solution', title: 'Architecture & Craft', paragraphs: solution });
    }
    return list;
  }, [project]);

  useGSAP(
    () => {
      const root = pageRef.current;
      if (!root || loading || !project) return;
      if (prefersReducedMotion()) return;

      const wipes = root.querySelectorAll('[data-pd-wipe]');
      if (wipes.length) {
        gsap.fromTo(
          wipes,
          { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.64,
            stagger: 0.08,
            ease: ARCHIVE_EASES.veil,
            onComplete: () => gsap.set(wipes, { clearProps: 'clipPath,opacity,willChange' }),
          }
        );
      }

      const heroTitle = root.querySelector('[data-pd-hero-title]');
      if (heroTitle) {
        gsap.fromTo(
          heroTitle,
          { scale: 1, yPercent: 0, transformOrigin: '0% 50%' },
          {
            scale: 0.96,
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: heroTitle,
              start: 'top 25%',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const ledgerItems = root.querySelectorAll('[data-pd-ledger]');
      if (ledgerItems.length) {
        gsap.fromTo(
          ledgerItems,
          { y: 14, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.56,
            stagger: 0.06,
            ease: ARCHIVE_EASES.editorial,
            scrollTrigger: {
              trigger: ledgerItems[0].parentElement || root,
              start: 'top 95%',
              end: 'bottom 4%',
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const media = root.querySelector('[data-pd-media]');
      if (media) {
        gsap.fromTo(
          media,
          { clipPath: 'inset(8% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: media,
              start: 'top 95%',
              end: 'top 40%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      root.querySelectorAll('[data-pd-stagger-list]').forEach((list) => {
        const items = list.querySelectorAll('li');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { x: -16, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.045,
            ease: ARCHIVE_EASES.editorial,
            scrollTrigger: {
              trigger: list,
              start: 'top 92%',
              end: 'bottom 6%',
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          }
        );
      });

      root.querySelectorAll('[data-pd-scroll]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0.3 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'bottom 6%',
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          }
        );
      });
    },
    { scope: pageRef, dependencies: [loading, project?.slug] }
  );

  if (loading) {
    return (
      <main className="mx-auto min-h-[100dvh] max-w-[1680px] px-5 pb-24 pt-28 sm:px-8 md:px-10">
        <div className="h-4 w-32 animate-pulse bg-[#171715]" />
        <div className="mt-8 h-20 w-3/4 animate-pulse bg-[#171715]" />
        <div className="mt-12 aspect-[16/9] w-full animate-pulse bg-[#111110]" />
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="mx-auto flex min-h-[80vh] max-w-[1680px] flex-col items-start justify-center px-5 pb-24 pt-28 sm:px-8 md:px-10">
        <p className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
          404 // Archive Entry Missing
        </p>
        <h1 className="font-display mt-3 text-[clamp(3rem,9vw,7rem)] leading-[0.88] text-[#E9E5DD] uppercase">
          Entry Not Found.
        </h1>
        <p className="mt-4 max-w-md font-sans text-sm text-[#AAA69E]">
          {error || 'This case study could not be located or has been archived.'}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ArchiveButton label="Back to Archives" to="/" state={{ scrollTo: '#projects' }} variant="accent" />
          <ArchiveButton label="Home" to="/" variant="outline" />
        </div>
      </main>
    );
  }

  const liveHref = safeUrl(project.liveUrl);
  const repoHref = safeUrl(project.repoUrl);
  const highlights = Array.isArray(project.highlights) ? project.highlights.filter(Boolean) : [];
  const techStack = Array.isArray(project.techStack) ? project.techStack.filter(Boolean) : [];

  return (
    <main ref={pageRef} className="overflow-x-clip bg-[#090909] pb-20 pt-24 text-[#E9E5DD] sm:pt-28">
      <div className="mx-auto max-w-[1680px] px-5 sm:px-8 md:px-10">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(233,229,221,0.12)] pb-5">
          <TransitionLink
            to="/"
            state={{ scrollTo: '#projects' }}
            transitionLabel="SELECTED ARCHIVES"
            data-pd-wipe
            className="inline-flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.16em] text-[#AAA69E] uppercase transition-colors hover:text-[#C46B42]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Selected Archives</span>
          </TransitionLink>
          <span data-pd-wipe className="font-mono text-[10px] tracking-[0.16em] text-[#77736D] uppercase">
            ENTRY // {project.slug}
          </span>
        </div>

        {/* Hero Title & Summary */}
        <header className="mt-10 sm:mt-14">
          <TypeReveal
            as="p"
            variant="settle"
            immediate
            contentKey={`${project.slug}-cat`}
            options={{ y: 10, duration: 0.65 }}
            className="font-mono text-[10.5px] tracking-[0.18em] text-[#C46B42] uppercase"
          >
            {`${project.category || 'Case Study'}${project.year ? ` · ${project.year}` : ''}`}
          </TypeReveal>
          <div data-pd-hero-title>
            <TypeReveal
              as="h1"
              variant="word"
              immediate
              contentKey={project.title}
              options={{ duration: 0.96, stagger: 0.075, yPercent: 108, ease: 'expo.out' }}
              className="font-display mt-3 text-[clamp(2.8rem,8.2vw,6.8rem)] leading-[1.03] tracking-[0.005em] text-[#E9E5DD] uppercase"
            >
              {project.title}
            </TypeReveal>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <TypeReveal
              as="p"
              variant="line"
              immediate
              contentKey={cleanText(project.summary)}
              options={{ duration: 0.78, stagger: 0.07, delay: 0.14, yPercent: 98, ease: 'power3.out' }}
              className="max-w-2xl font-sans text-base leading-[1.68] text-[#AAA69E] sm:text-lg"
            >
              {cleanText(project.summary)}
            </TypeReveal>
            <div data-pd-wipe className="flex flex-wrap items-center gap-3">
              {liveHref && <ArchiveButton label="Live Site" href={liveHref} variant="accent" cursorLabel="LAUNCH" />}
              {repoHref && <ArchiveButton label="Source Code" href={repoHref} variant="outline" cursorLabel="CODE" />}
            </div>
          </div>

          {/* Spec Ledger */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-y border-[rgba(233,229,221,0.12)] py-6 sm:grid-cols-4">
            <div data-pd-ledger>
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#77736D] uppercase">Role</p>
              <p className="mt-1.5 font-sans text-sm text-[#E9E5DD]">{project.role || 'Design & Engineering'}</p>
            </div>
            <div data-pd-ledger>
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#77736D] uppercase">Client</p>
              <p className="mt-1.5 font-sans text-sm text-[#E9E5DD]">{project.client || 'Independent'}</p>
            </div>
            <div data-pd-ledger>
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#77736D] uppercase">Discipline</p>
              <p className="mt-1.5 font-sans text-sm text-[#C46B42]">{project.category || 'Creative Dev'}</p>
            </div>
            <div data-pd-ledger>
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#77736D] uppercase">Year</p>
              <p className="mt-1.5 font-mono text-sm tabular-nums text-[#E9E5DD]">{project.year || '2026'}</p>
            </div>
          </div>
        </header>

        {/* Primary Showcase Plate */}
        {project.imageUrl && (
          <div data-pd-media className="mt-12 border border-[rgba(233,229,221,0.14)] bg-[#111110] p-2 sm:p-3">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#171715]">
              <DisplacementImage
                src={project.imageUrl}
                alt={`${project.title} showcase`}
                cursorLabel="INSPECT"
                className="h-full w-full"
              />
            </div>
          </div>
        )}

        {/* Narrative Chapters */}
        {narrativeSections.length > 0 && (
          <section className="mt-20 grid gap-12 border-t border-[rgba(233,229,221,0.12)] pt-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#C46B42] uppercase">
                  Case Notes
                </p>
                <p className="mt-3 max-w-xs font-sans text-sm leading-relaxed text-[#77736D]">
                  Breakdown of scope, constraints, and engineering decisions behind this archive entry.
                </p>
              </div>
            </div>
            <div className="space-y-14 lg:col-span-8">
              {narrativeSections.map((sec) => (
                <article key={sec.id} className="border-b border-[rgba(233,229,221,0.1)] pb-12 last:border-b-0">
                  <div className="flex items-baseline gap-4">
                    <span className="font-serif text-3xl italic text-[#C46B42]">{sec.num}</span>
                    <TypeReveal
                      as="h2"
                      variant="line"
                      contentKey={`${project.slug}-${sec.id}`}
                      options={{
                        mode: 'toggle',
                        start: 'top 90%',
                        end: 'bottom 4%',
                        duration: 0.9,
                        stagger: 0.08,
                        yPercent: 105,
                        ease: 'power3.out',
                      }}
                      className="font-condensed text-3xl font-semibold text-[#E9E5DD] uppercase sm:text-4xl"
                    >
                      {sec.title}
                    </TypeReveal>
                  </div>
                  <div className="mt-5 space-y-4 font-sans text-[15.5px] leading-[1.74] text-[#AAA69E]">
                    {sec.paragraphs.map((p, i) => (
                      <TypeReveal
                        key={i}
                        as="p"
                        variant="line"
                        contentKey={`${project.slug}-${sec.id}-p-${i}`}
                        options={{
                          mode: 'toggle',
                          start: 'top 92%',
                          end: 'bottom 4%',
                          duration: 0.72,
                          stagger: 0.065,
                          yPercent: 95,
                          ease: 'power3.out',
                        }}
                      >
                        {p}
                      </TypeReveal>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Deliverables & Stack */}
        {(highlights.length > 0 || techStack.length > 0) && (
          <section className="mt-16 grid gap-14 border-t border-[rgba(233,229,221,0.12)] pt-14 lg:grid-cols-12">
            {highlights.length > 0 && (
              <div className={techStack.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <TypeReveal
                  as="h2"
                  variant="line"
                  contentKey={`${project.slug}-outcomes`}
                  options={{ mode: 'toggle', start: 'top 90%', end: 'bottom 4%', duration: 0.88, yPercent: 105, ease: 'power3.out' }}
                  className="font-condensed text-3xl font-semibold text-[#E9E5DD] uppercase"
                >
                  Key Outcomes
                </TypeReveal>
                <ul data-pd-stagger-list className="mt-6 divide-y divide-[rgba(233,229,221,0.1)] border-y border-[rgba(233,229,221,0.1)]">
                  {highlights.map((item, idx) => (
                    <li key={idx} className="flex items-baseline gap-5 py-4">
                      <span className="font-mono text-[10.5px] text-[#C46B42]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-sans text-[15px] text-[#E9E5DD]/90">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {techStack.length > 0 && (
              <div className={highlights.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}>
                <TypeReveal
                  as="h2"
                  variant="line"
                  contentKey={`${project.slug}-tech`}
                  options={{ mode: 'toggle', start: 'top 90%', end: 'bottom 4%', duration: 0.88, yPercent: 105, ease: 'power3.out' }}
                  className="font-condensed text-3xl font-semibold text-[#E9E5DD] uppercase"
                >
                  Technologies
                </TypeReveal>
                <ul data-pd-stagger-list className="mt-6 divide-y divide-[rgba(233,229,221,0.1)] border-y border-[rgba(233,229,221,0.1)]">
                  {techStack.map((tech, idx) => (
                    <li key={tech} className="flex items-center justify-between py-3.5 font-mono text-xs tracking-[0.12em] uppercase">
                      <span className="text-[#E9E5DD]">{tech}</span>
                      <span className="text-[#77736D]">{String(idx + 1).padStart(2, '0')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Gallery */}
        {gallery.length > 0 && (
          <section className="mt-20 border-t border-[rgba(233,229,221,0.12)] pt-14">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <TypeReveal
                as="h2"
                variant="line"
                contentKey={`${project.slug}-frames`}
                options={{ mode: 'toggle', start: 'top 90%', end: 'bottom 4%', duration: 0.88, yPercent: 105, ease: 'power3.out' }}
                className="font-condensed text-3xl font-semibold text-[#E9E5DD] uppercase sm:text-4xl"
              >
                Exhibition Frames
              </TypeReveal>
              <TypeReveal
                as="span"
                variant="settle"
                options={{ mode: 'toggle', y: 10, start: 'top 90%', end: 'bottom 4%', duration: 0.65 }}
                className="font-mono text-[10px] tracking-[0.16em] text-[#77736D] uppercase"
              >
                Click any frame to expand
              </TypeReveal>
            </div>

            <div className="grid gap-6 md:grid-cols-12">
              {gallery.map((item, idx) => {
                const isWide = idx % 3 === 0;
                return (
                  <button
                    key={`${item.imageUrl}-${idx}`}
                    type="button"
                    data-pd-scroll
                    onClick={() => setLightboxIdx(idx)}
                    data-cursor-label="EXPAND"
                    className={`group cursor-pointer border border-[rgba(233,229,221,0.14)] bg-[#111110] p-2 text-left transition-colors hover:border-[#C46B42] ${
                      isWide ? 'md:col-span-12' : 'md:col-span-6'
                    }`}
                  >
                    <div className={`overflow-hidden bg-[#171715] ${isWide ? 'aspect-[16/9]' : 'aspect-[16/10]'}`}>
                      <DisplacementImage
                        src={item.imageUrl}
                        alt={item.caption || `${project.title} frame ${idx + 1}`}
                        cursorLabel="EXPAND"
                        className="h-full w-full"
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between px-1 font-mono text-[10px] tracking-[0.14em] text-[#AAA69E] uppercase">
                      <span>{item.caption || `FRAME ${String(idx + 1).padStart(2, '0')}`}</span>
                      <span className="text-[#C46B42]">+</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Next / Previous Navigation */}
        <section className="mt-24 border-t border-[rgba(233,229,221,0.14)] pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px] tracking-[0.16em] uppercase">
            <span className="text-[#C46B42]">Continue Exploring</span>
            <div className="flex items-center gap-6">
              {prevProject && (
                <TransitionLink
                  to={`/projects/${prevProject.slug}`}
                  state={{ project: prevProject }}
                  className="text-[#AAA69E] transition-colors hover:text-[#E9E5DD]"
                >
                  ← {prevProject.title}
                </TransitionLink>
              )}
              <TransitionLink
                to="/"
                state={{ scrollTo: '#projects' }}
                className="text-[#E9E5DD] underline decoration-[#C46B42] underline-offset-4 hover:text-[#C46B42]"
              >
                All Entries
              </TransitionLink>
            </div>
          </div>

          {nextProject && (
            <TransitionLink
              to={`/projects/${nextProject.slug}`}
              state={{ project: nextProject }}
              transitionLabel={`ENTRY // ${String(nextProject.title || '').toUpperCase().slice(0, 24)}`}
              data-cursor-label="NEXT"
              className="group mt-6 flex flex-col justify-between gap-6 border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6 transition-colors hover:border-[#C46B42] sm:flex-row sm:items-center sm:p-10"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#77736D] uppercase">
                  Next Entry · {nextProject.category || 'Archive'}
                </p>
                <TypeReveal
                  as="p"
                  variant="word"
                  contentKey={`next-${nextProject.slug}`}
                  options={{
                    mode: 'toggle',
                    start: 'top 92%',
                    end: 'bottom 4%',
                    duration: 0.92,
                    stagger: 0.075,
                    yPercent: 105,
                    ease: 'expo.out',
                  }}
                  className="font-display mt-2 text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.04] text-[#E9E5DD] uppercase transition-colors group-hover:text-[#C46B42]"
                >
                  {nextProject.title}
                </TypeReveal>
              </div>
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-[rgba(233,229,221,0.2)] text-lg text-[#E9E5DD] transition-colors group-hover:border-[#C46B42] group-hover:bg-[#C46B42] group-hover:text-[#090909]">
                ↗
              </span>
            </TransitionLink>
          )}
        </section>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && gallery[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery preview"
          data-lenis-prevent
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto overscroll-contain bg-[#090909]/92 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col border border-[rgba(233,229,221,0.2)] bg-[#111110]"
          >
            <div className="flex items-center justify-between border-b border-[rgba(233,229,221,0.12)] px-4 py-3 font-mono text-[10.5px] tracking-[0.14em] uppercase">
              <span className="truncate text-[#AAA69E]">
                Frame {String(lightboxIdx + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
                {gallery[lightboxIdx].caption ? ` — ${gallery[lightboxIdx].caption}` : ''}
              </span>
              <div className="flex items-center gap-2">
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                      aria-label="Previous frame"
                      className="cursor-pointer border border-[rgba(233,229,221,0.2)] px-2.5 py-1 text-[#E9E5DD] hover:border-[#C46B42]"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((i) => (i + 1) % gallery.length)}
                      aria-label="Next frame"
                      className="cursor-pointer border border-[rgba(233,229,221,0.2)] px-2.5 py-1 text-[#E9E5DD] hover:border-[#C46B42]"
                    >
                      →
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="cursor-pointer border border-[rgba(233,229,221,0.2)] px-2.5 py-1 text-[#AAA69E] hover:border-[#C46B42] hover:text-[#E9E5DD]"
                >
                  ESC
                </button>
              </div>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center bg-[#090909] p-3">
              <img
                src={gallery[lightboxIdx].imageUrl}
                alt={gallery[lightboxIdx].caption || project.title}
                className="max-h-[76vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
