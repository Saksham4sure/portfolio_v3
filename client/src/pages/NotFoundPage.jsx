import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ArchiveButton from '../components/ArchiveButton.jsx';
import { SITE_PROFILE, applyPageSeo } from '../lib/seo.js';

export default function NotFoundPage() {
  const location = useLocation();

  useEffect(() => {
    applyPageSeo({
      title: `404 — ${SITE_PROFILE.name}`,
      description: `The requested page could not be found in ${SITE_PROFILE.name}'s archive.`,
      path: location.pathname || '/',
      robots: 'noindex, nofollow',
      schema: null,
    });
  }, [location.pathname]);

  return (
    <main className="mx-auto flex min-h-[78vh] max-w-[1680px] flex-col items-start justify-center px-5 pb-24 pt-28 sm:px-8 md:px-10">
      <p className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
        404 // Archive Entry Missing
      </p>
      <h1 className="font-display mt-3 text-[clamp(3.5rem,12vw,9rem)] leading-[0.86] text-[#E9E5DD] uppercase">
        Not <span className="font-serif font-normal italic text-[#C46B42]">Found.</span>
      </h1>
      <p className="mt-5 max-w-md font-sans text-sm leading-relaxed text-[#AAA69E]">
        The route <span className="font-mono text-[#E9E5DD]">{location.pathname}</span> does not
        exist in the Digital Archive.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ArchiveButton label="Return Home" to="/" variant="accent" />
        <ArchiveButton
          label="Selected Archives"
          to="/"
          state={{ scrollTo: '#projects' }}
          variant="outline"
        />
      </div>
    </main>
  );
}
