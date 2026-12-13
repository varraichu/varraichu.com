/**
 * Projects shown on /projects, with their panorama layout.
 *
 * Content comes from the case studies in ../case-studies/<slug>/index.mdx.
 * Panorama positions are hand-placed in world pixels: `center` is where the
 * middle of each thumbnail sits, `panoWidth` its width.
 */
import type { ImageMetadata } from 'astro';

import veidiThumb from '../assets/projects/veidi/thumbnail.webp';
import tinyThumb from '../assets/projects/tiny-trove/thumbnail.webp';
import grandThumb from '../assets/projects/grandoku/thumbnail.webp';
import dairaThumb from '../assets/projects/design-daira/thumbnail.webp';
import csLoungeThumb from '../assets/projects/cs-lounge/thumbnail.webp';

/**
 * 'case-study': a full write-up at /projects/<slug>.
 * 'project': lighter work, screenshots and a short description.
 */
export type ProjectKind = 'case-study' | 'project';

export interface Project {
  slug: string;
  kind: ProjectKind;
  /** Short name used as the caption. */
  title: string;
  /** Small tag after the caption, e.g. 'Non-coding'. */
  label?: string;
  /** Full case-study title. */
  name: string;
  summary: string;
  timeline: string;
  role: string;
  /** Short discipline for index rows and captions (from the CV). */
  discipline: string;
  year: number;
  live?: string;
  thumb: ImageMetadata;
  /** Looping thumbnail clip under /public. */
  video?: string;
  /** Middle of the thumbnail in the panorama, world px. */
  center: { x: number; y: number };
  /** Thumbnail width in the panorama, world px. */
  panoWidth: number;
}

/** Size of the panorama surface, world px. */
export const WORLD = { width: 1200, height: 820 };

/** Newest first (by the end of each project's timeline). */
export const projects: Project[] = [
  {
    slug: 'tiny-trove',
    kind: 'case-study',
    title: 'Tiny Trove',
    name: 'Tiny Trove: an online store for one-of-a-kind baby clothes',
    summary:
      'I designed the brand and Shopify store for Tiny Trove, a Pakistani baby clothing shop where nearly every piece is one of a kind.',
    timeline: 'Oct 2026 · about 1 week, with updates in Dec',
    role: 'Brand designer and UX lead',
    discipline: 'Brand and e-commerce design',
    year: 2026,
    live: 'https://www.tinytrovepk.com',
    thumb: tinyThumb,
    video: '/projects/tiny-trove/thumbnail.mp4',
    center: { x: 330, y: 290 },
    panoWidth: 240,
  },
  {
    slug: 'design-daira',
    kind: 'case-study',
    title: 'Design Daira',
    name: "Design Daira: a playful home and a walk-through archive for Pakistan's creatives",
    summary:
      "I designed and built Design Daira's site, then rebuilt its illustrated archive after testing showed visitors loved it but couldn't use it.",
    timeline: 'Aug–Nov 2026 · archive fixes and submissions in 5 days',
    role: 'Design engineer: Figma design and the full build',
    discipline: 'Product design and development',
    year: 2026,
    live: 'https://www.designdaira.com',
    thumb: dairaThumb,
    video: '/projects/design-daira/thumbnail.mp4',
    center: { x: 880, y: 250 },
    panoWidth: 250,
  },
  {
    slug: 'grandoku',
    kind: 'case-study',
    title: 'Grandoku',
    name: 'Grandoku: sudoku where the numbers are pictures',
    summary:
      'A sudoku I designed and built where nine album covers replace the digits, rethinking notes, hints and highlighting for images.',
    timeline: 'Oct 2026 · 2 days',
    role: 'Solo designer and engineer',
    discipline: 'Solo design and engineering',
    year: 2026,
    live: 'https://grandoku.vercel.app/',
    thumb: grandThumb,
    video: '/projects/grandoku/thumbnail.mp4',
    center: { x: 520, y: 560 },
    panoWidth: 180,
  },
  {
    slug: 'veidi',
    kind: 'case-study',
    title: 'Veidi',
    name: 'Veidi: an Eid envelope for 30 friends',
    summary:
      'I designed and built a digital Eid envelope with its own link for each of 30 friends, and they shared it on their stories.',
    timeline: 'Mar 2026 · about 1 week',
    role: 'Designer and developer',
    discipline: 'Design and development',
    year: 2026,
    live: 'https://veidi.vercel.app/',
    thumb: veidiThumb,
    video: '/projects/veidi/thumbnail.mp4',
    center: { x: 920, y: 570 },
    panoWidth: 220,
  },
  {
    slug: 'cs-lounge',
    kind: 'project',
    title: 'CS Lounge Redesign',
    label: 'Non-coding',
    name: 'CS Lounge Redesign: posters for the LUMS Computer Science Lounge',
    summary:
      'I designed 30+ posters of faculty and alumni for the LUMS Computer Science Lounge, commissioned by the department head, with a designer from an external firm. They remain on display.',
    timeline: 'Spring 2024',
    role: 'Poster designer',
    discipline: 'Commissioned design work',
    year: 2024,
    thumb: csLoungeThumb,
    center: { x: 220, y: 530 },
    panoWidth: 190,
  },
];
