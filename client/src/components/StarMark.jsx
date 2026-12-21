/**
 * Geometric 6-arm Swiss asterisk/star mark used across the brand identity.
 */
export default function StarMark({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect x="13" y="2" width="6" height="28" fill="currentColor" />
      <rect x="13" y="2" width="6" height="28" transform="rotate(60 16 16)" fill="currentColor" />
      <rect x="13" y="2" width="6" height="28" transform="rotate(120 16 16)" fill="currentColor" />
    </svg>
  );
}
