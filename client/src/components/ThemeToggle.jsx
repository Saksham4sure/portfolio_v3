import { useTheme } from '../context/ThemeContext.jsx';

function SunIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className={className}>
      <circle cx="9" cy="9" r="3.2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M9 1.75v1.9M9 14.35v1.9M1.75 9h1.9M14.35 9h1.9M3.87 3.87l1.34 1.34M12.79 12.79l1.34 1.34M14.13 3.87l-1.34 1.34M5.21 12.79l-1.34 1.34"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

function MoonIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className={className}>
      <path
        d="M14.75 11.45A6.15 6.15 0 0 1 6.55 3.25a6.25 6.25 0 1 0 8.2 8.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Editorial theme switcher toggling seamlessly between Light (#F5EEDD) and Dark (#06202B) modes.
 */
export default function ThemeToggle({ variant = 'hero', className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'LIGHT' : 'DARK';
  const ariaLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  if (variant === 'navbar') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`group flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--ink)] transition-colors duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] sm:h-[32px] sm:w-[32px] ${className}`}
      >
        <span className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45">
          {isDark ? <SunIcon className="h-3.5 w-3.5" /> : <MoonIcon className="h-3.5 w-3.5" />}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={`group inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-1 font-label text-[11px] leading-none font-semibold tracking-[0.05em] text-[var(--ink)] uppercase transition-colors duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] sm:gap-2 sm:px-2.5 sm:py-1.5 sm:text-[12.5px] ${className}`}
    >
      <span className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45">
        {isDark ? <SunIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <MoonIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
      </span>
      <span className="hidden min-[440px]:inline">{label}</span>
    </button>
  );
}
