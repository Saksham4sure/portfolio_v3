const activeLocks = new Set();
let savedBodyOverflow = '';
let savedHtmlOverflow = '';

/**
 * Reference-counted scroll lock shared across all overlays, drawers, and the preloader.
 * Prevents overlapping overlays or mount order from capturing `overflow: hidden`
 * as the "previous" style and leaving the page permanently unscrollable after close.
 *
 * Returns an idempotent release function.
 */
export function lockScroll() {
  if (typeof document === 'undefined') return () => {};

  const token = Symbol('scroll-lock');
  if (activeLocks.size === 0) {
    savedBodyOverflow = document.body.style.overflow;
    savedHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  activeLocks.add(token);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeLocks.delete(token);
    if (activeLocks.size === 0) {
      document.documentElement.style.overflow = savedHtmlOverflow;
      document.body.style.overflow = savedBodyOverflow;
      savedBodyOverflow = '';
      savedHtmlOverflow = '';
    }
  };
}
