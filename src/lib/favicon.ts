/**
 * Favicon: a bold Helvetica Q, traced to a path so it renders the same
 * everywhere. Case studies pass their accent; everything else is orange.
 */
const Q = 'M459.5 745.6Q411.1 761.7 343.8 761.7Q203.1 761.7 111.3 677.7Q0.0 576.7 0.0 380.9Q0.0 183.6 114.3 82.5Q207.5 0.0 346.2 0.0Q485.8 0.0 580.6 87.4Q689.9 188.5 689.9 370.1Q689.9 466.3 666.5 531.2Q647.5 593.3 610.4 634.3L693.4 711.9L614.7 793.9L527.8 711.9Q488.3 735.8 459.5 745.6ZM427.2 615.7L354.5 546.4L432.1 465.3L504.9 534.7Q522.0 499.5 528.8 473.1Q539.6 433.6 539.6 380.9Q539.6 259.8 490.0 193.6Q440.4 127.4 345.2 127.4Q255.9 127.4 202.6 190.9Q149.4 254.4 149.4 380.9Q149.4 528.8 225.6 592.8Q274.9 634.3 343.8 634.3Q369.6 634.3 393.6 627.9Q406.7 624.5 427.2 615.7Z';

export const ACCENT = '#e8613f';

export function faviconSvg(color = ACCENT) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -30 854 854"><path fill="${color}" d="${Q}"/></svg>`;
}

export const faviconDataUri = (color?: string) =>
  'data:image/svg+xml,' + encodeURIComponent(faviconSvg(color));
