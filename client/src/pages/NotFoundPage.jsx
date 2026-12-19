import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DirectionalFlipButton from '../components/DirectionalFlipButton.jsx';
import { SITE_PROFILE, applyPageSeo } from '../lib/seo.js';

export default function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    applyPageSeo({
      title: `Page Not Found — ${SITE_PROFILE.name}`,
      description: `The requested page could not be found on ${SITE_PROFILE.name}'s portfolio.`,
      path: location.pathname || '/',
      robots: 'noindex, nofollow',
      schema: null,
    });
  }, [location.pathname]);

  return (
    <main className="mx-auto flex min-h-[72vh] max-w-3xl flex-col items-start justify-center px-6 pb-24 pt-28 sm:px-10">
      <p className="font-mono text-[11px] tracking-[0.18em] text-[#DC6C57] uppercase">
        404 // Route Not Found
      </p>
      <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#B8B3AD]">
        The page you requested does not exist or may have been moved.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <DirectionalFlipButton
          label="Go Home"
          showArrow
          variant="light"
          to="/"
          className="h-[36px] px-4"
          textClassName="text-xs font-medium"
        />
        <DirectionalFlipButton
          label="Selected Works"
          variant="dark"
          onClick={() => navigate('/', { state: { scrollTo: '#projects' } })}
          className="h-[36px] px-4"
          textClassName="text-xs font-normal"
        />
      </div>
    </main>
  );
}
