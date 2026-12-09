/**
 * Accessible names for the links pdf.js draws over a rendered page.
 *
 * pdf.js makes each link in a PDF an empty <a> laid over the words it covers,
 * so screen readers announce "link" with no name (WCAG 2.4.4, 4.1.2). Name
 * each one with the text-layer words beneath it, or failing that, its
 * address.
 *
 * pdf.js also turns the PDF's own Link tags into <span role="link"> wrappers
 * around those anchors. They can't be focused, have no name, and one tag can
 * wrap several links, so drop the role and leave the <a> as the only link.
 */

const overlap = (a: DOMRect, b: DOMRect) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))

/** The part of a text-layer span that lies under the link's box. */
const textUnder = (span: HTMLElement, box: DOMRect) => {
  const r = span.getBoundingClientRect()
  const text = span.textContent ?? ''
  if (!r.width || !text.trim()) return ''
  const midY = r.top + r.height / 2
  if (midY < box.top || midY > box.bottom) return ''
  if (overlap(r, box) < r.width * 0.05) return ''
  // Characters are roughly evenly spaced across a span, so place each word
  // by its share of the text and keep those centred inside the link.
  const perChar = r.width / text.length
  return [...text.matchAll(/\S+/g)]
    .filter(({0: word, index}) => {
      const mid = r.left + (index + word.length / 2) * perChar
      return mid >= box.left && mid <= box.right
    })
    .map(({0: word}) => word)
    .join(' ')
}

const fromHref = (a: HTMLAnchorElement) => {
  const href = a.getAttribute('href') ?? ''
  if (href.startsWith('mailto:')) return `Email ${href.slice(7)}`
  if (href.startsWith('#')) return 'Go to another page of this document'
  return href.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

export const nameLinks = (root: HTMLElement) => {
  const spans = [
    ...root.querySelectorAll<HTMLElement>('.textLayer span:not(:has(span))')
  ]
  root
    .querySelectorAll<HTMLAnchorElement>('.annotationLayer a')
    .forEach((a) => {
      if (a.textContent?.trim()) return
      if (a.hasAttribute('aria-label') && !a.dataset.named) return
      const box = (a.parentElement ?? a).getBoundingClientRect()
      const text = spans
        .map((s) => textUnder(s, box))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
      a.setAttribute('aria-label', text || fromHref(a))
      // Ours to recompute when the text layer arrives after this pass.
      a.dataset.named = 'true'
    })
  root
    .querySelectorAll('span[role="link"]')
    .forEach((s) => s.removeAttribute('role'))
}
