/**
 * Reusable Digital Archive clipboard copy utility + animated hairline chip.
 * Zero layout shift: "COPY" and "COPIED" share one grid cell with rolling masks,
 * an ink curtain sweep, and an SVG stroke-draw checkmark.
 */
export async function copyToClipboard(val) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(val);
      return true;
    } catch {
      // Fallback below for restricted clipboard permissions / non-HTTPS local preview
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = val;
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

export default function EmailCopyButton({
  copied = false,
  onClick,
  inverted = false,
  compact = false,
  className = '',
}) {
  const borderClass = inverted
    ? copied
      ? 'border-[#090909]'
      : 'border-[#090909]/40 hover:border-[#090909]'
    : copied
      ? 'border-[#C46B42]'
      : 'border-[rgba(233,229,221,0.28)] hover:border-[#C46B42]';

  const textClass = inverted
    ? copied
      ? 'text-[#E9E5DD]'
      : 'text-[#090909]'
    : copied
      ? 'text-[#090909]'
      : 'text-[#C46B42] group-hover/copy:text-[#E9E5DD]';

  const fillClass = inverted ? 'bg-[#090909]' : 'bg-[#C46B42]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={copied ? 'Email address copied' : 'Copy email address'}
      className={`group/copy relative inline-flex cursor-pointer items-center justify-center overflow-hidden border font-mono text-[10px] font-medium tracking-[0.18em] uppercase transition-colors duration-300 ${
        compact ? 'min-w-[88px] px-2.5 py-1.5' : 'min-w-[104px] px-3.5 py-2'
      } ${borderClass} ${className}`}
    >
      {/* Horizontal sweeping ink curtain */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${fillClass} ${
          copied ? 'scale-x-100' : 'scale-x-0'
        }`}
      />

      {/* Shared grid cell keeps width locked (zero layout shift) */}
      <span className={`relative z-10 inline-grid h-[1.35em] overflow-hidden transition-colors duration-300 ${textClass}`}>
        <span
          className={`col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            copied ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <svg
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className="h-3 w-3 shrink-0"
          >
            <rect x="4.5" y="4.5" width="7" height="7" stroke="currentColor" strokeWidth="1.2" />
            <path
              d="M9.5 4.5V2.5H2.5V9.5H4.5"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="square"
            />
          </svg>
          <span>Copy</span>
        </span>

        <span
          aria-hidden={!copied}
          className={`col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            copied ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
          }`}
        >
          <svg
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className="h-3 w-3 shrink-0"
          >
            <path
              d="M2.5 7.4L5.6 10.5L11.5 3.6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              style={{
                strokeDasharray: 18,
                strokeDashoffset: copied ? 0 : 18,
                transition: 'stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1) 80ms',
              }}
            />
          </svg>
          <span>Copied</span>
        </span>
      </span>
    </button>
  );
}
