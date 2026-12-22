import { useLocation } from 'react-router-dom';
import { useLenis } from '../context/LenisContext.jsx';
import { usePageTransition } from '../context/NavigationContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import StarMark from './StarMark.jsx';
import TypeReveal from './TypeReveal.jsx';

export default function Footer() {
  const { site } = useSite();
  const { scrollTo } = useLenis();
  const { navigateWithTransition } = usePageTransition();
  const location = useLocation();

  const jumpTop = () => {
    if (location.pathname !== '/') {
      navigateWithTransition('/');
      return;
    }
    scrollTo(0, { offset: 0 });
  };

  return (
    <footer className="border-t border-[rgba(233,229,221,0.12)] bg-[#090909] px-5 py-6 text-[#77736D] sm:px-8 md:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] uppercase">
        <TypeReveal
          as="div"
          variant="settle"
          options={{ mode: 'scrub', start: 'top 100%', end: 'bottom bottom', scrub: 0.35, y: 12, fromOpacity: 0.08 }}
          className="flex flex-wrap items-center gap-x-5 gap-y-1"
        >
          <span className="inline-flex items-center gap-2 text-[#E9E5DD]">
            <StarMark className="h-3 w-3 text-[#C46B42]" />
            <span>{site.brandName || 'SAKSHAM®'} {new Date().getFullYear()}</span>
          </span>
          <span>AI IS MY OTHER HALF</span>
          <span className="hidden sm:inline">{site.location}</span>
        </TypeReveal>

        <button
          type="button"
          onClick={jumpTop}
          data-cursor-label="TOP"
          className="cursor-pointer text-[#E9E5DD] transition-colors hover:text-[#C46B42]"
        >
          ↑ Top
        </button>
      </div>
    </footer>
  );
}
