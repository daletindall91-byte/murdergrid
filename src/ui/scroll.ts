/**
 * Scroll an element into view inside one container only. (Element.scrollIntoView
 * also scrolls every ancestor, which can shift the whole game screen.)
 */
export function revealIn(container: HTMLElement | null, el: HTMLElement | null, axis: 'x' | 'y', smooth = true): void {
  if (!container || !el) return;
  const c = container.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const pad = 44;
  if (axis === 'x') {
    let d = 0;
    if (r.left < c.left + pad) d = r.left - c.left - pad;
    else if (r.right > c.right - pad) d = r.right - c.right + pad;
    if (d) container.scrollBy({ left: d, behavior: smooth ? 'smooth' : 'auto' });
  } else {
    let d = 0;
    if (r.top < c.top + 8) d = r.top - c.top - 8;
    else if (r.bottom > c.bottom - 8) d = Math.min(r.bottom - c.bottom + 8, r.top - c.top - 8);
    if (d) container.scrollBy({ top: d, behavior: smooth ? 'smooth' : 'auto' });
  }
}
