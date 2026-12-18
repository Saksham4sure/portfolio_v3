const selectionOwners = new Set();
let dragOwner = null;

export function setSelectionOwner(el, active) {
  if (!el) return;
  if (active) {
    selectionOwners.add(el);
    if (el.getAttribute('data-cursor') !== 'selection') {
      el.setAttribute('data-cursor', 'selection');
    }
  } else {
    selectionOwners.delete(el);
    if (el.hasAttribute('data-cursor')) {
      el.removeAttribute('data-cursor');
    }
  }
}

export function hasAnySelection(excludeEl = null) {
  if (selectionOwners.size === 0) return false;
  if (!excludeEl) return true;
  if (selectionOwners.size === 1 && selectionOwners.has(excludeEl)) return false;
  return true;
}

export function setDragOwner(el, active) {
  if (!el) return;
  if (active) {
    dragOwner = el;
    el.setAttribute('data-tech-dragging', 'true');
  } else {
    if (dragOwner === el) dragOwner = null;
    el.removeAttribute('data-tech-dragging');
  }
}

export function getDragOwner() {
  return dragOwner;
}
