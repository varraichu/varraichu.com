/**
 * Favicon: the homepage ring in miniature. A dot with a tilted ring around
 * it; the ring's near (lower) half passes in front of the dot. The ring takes
 * the page accent (case studies pass theirs); the dot is ink, light on dark tabs.
 */
export const ACCENT = '#e8613f';

export function faviconSvg(color = ACCENT, { adaptive = true } = {}) {
  const ring = `<ellipse cx="50" cy="50" rx="44" ry="16" fill="none" stroke="${color}" stroke-width="9"/>`;
  const style = adaptive
    ? '<style>.dot{fill:#0e0d0b}@media (prefers-color-scheme:dark){.dot{fill:#f2f3f4}}</style>'
    : '<style>.dot{fill:#0e0d0b}</style>';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${style}` +
    `<defs><clipPath id="n"><rect x="0" y="50" width="100" height="50"/></clipPath></defs>` +
    `<g transform="rotate(-28 50 50)">${ring}</g>` +
    `<circle class="dot" cx="50" cy="50" r="17"/>` +
    `<g transform="rotate(-28 50 50)"><g clip-path="url(#n)">${ring}</g></g>` +
    `</svg>`
  );
}

export const faviconDataUri = (color?: string) =>
  'data:image/svg+xml,' + encodeURIComponent(faviconSvg(color));
