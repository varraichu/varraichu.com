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
import introThumb from '../assets/projects/intro/thumbnail.webp';
import kyaThumb from '../assets/projects/kya-khana-hai/thumbnail.webp';
import singedThumb from '../assets/projects/singedin/thumbnail.webp';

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
  /** When it was made, 'YYYY-MM'. Only used to sort; never shown. */
  made: string;
  /** Breaks a tie between projects made the same month: higher is newer. */
  madeOrder?: number;
  live?: string;
  /** Public code, for projects without a live site. */
  repo?: string;
  thumb: ImageMetadata;
  /** Looping thumbnail clip under /public. */
  video?: string;
  /** Middle of the thumbnail in the panorama, world px. */
  center: { x: number; y: number };
  /** Thumbnail width in the panorama, world px. */
  panoWidth: number;
}

/** Size of the panorama surface, world px. */
export const WORLD = { width: 1560, height: 860 };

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
    made: '2026-10',
    live: 'https://www.tinytrovepk.com',
    thumb: tinyThumb,
    video: '/projects/tiny-trove/thumbnail.mp4',
    center: { x: 330, y: 280 },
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
    made: '2026-08',
    live: 'https://www.designdaira.com',
    thumb: dairaThumb,
    video: '/projects/design-daira/thumbnail.mp4',
    center: { x: 880, y: 240 },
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
    made: '2026-10',
    madeOrder: 1,
    live: 'https://grandoku.vercel.app/',
    thumb: grandThumb,
    video: '/projects/grandoku/thumbnail.mp4',
    center: { x: 560, y: 590 },
    panoWidth: 180,
  },
  {
    slug: 'kya-khana-hai',
    kind: 'project',
    title: 'Kya Khana Hai',
    name: "Kya Khana Hai: a one-tap answer to 'what should we eat?'",
    summary:
      "A one-tap answer to the daily “kya khana hai?”. It picks a restaurant for you, then lets you order, open the map or roll again. I designed and built it in Framer.",
    timeline: 'June 2026',
    role: 'Designer and builder',
    discipline: 'Design and Framer build',
    year: 2026,
    made: '2026-06',
    live: 'https://khanadecider.framer.website/',
    thumb: kyaThumb,
    video: '/projects/kya-khana-hai/thumbnail.mp4',
    center: { x: 1270, y: 300 },
    panoWidth: 230,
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
    made: '2026-03',
    live: 'https://veidi.vercel.app/',
    thumb: veidiThumb,
    video: '/projects/veidi/thumbnail.mp4',
    center: { x: 960, y: 610 },
    panoWidth: 220,
  },
  {
    slug: 'singedin',
    kind: 'project',
    title: 'SingedIn',
    name: 'SingedIn: LinkedIn posts, rewritten with lyrics from your liked songs',
    summary:
      'A joke on AI-written LinkedIn posts. Paste your post and it comes back laced with chorus lines from your Spotify liked songs, each one tagged with its song. I designed and built it: a vector search over the lyrics and GPT to work them in.',
    timeline: 'Dec 2025',
    role: 'Designer and developer',
    discipline: 'React, FastAPI, LangChain, ChromaDB, OpenAI',
    year: 2025,
    made: '2025-12',
    repo: 'https://github.com/varraichu/SingedIn',
    thumb: singedThumb,
    video: '/projects/singedin/thumbnail.mp4',
    center: { x: 620, y: 300 },
    panoWidth: 200,
  },
  {
    slug: 'intro',
    kind: 'project',
    title: 'Intro',
    label: 'Senior project',
    name: 'Intro: a job and interview platform with AI resume summaries',
    summary:
      'Our senior project at LUMS: a job and interview platform. I built the Zoom interview integration and a GPT-4o-mini pipeline that turns resumes into structured summaries, and designed and built the recruiter review screen.',
    timeline: '2024–2025',
    role: 'Developer and designer, in a team of four',
    discipline: 'Senior project, LUMS (supervised by Waqar Ahmad)',
    year: 2025,
    made: '2025-05',
    thumb: introThumb,
    video: '/projects/intro/thumbnail.mp4',
    center: { x: 1280, y: 640 },
    panoWidth: 230,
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
    made: '2024-04',
    thumb: csLoungeThumb,
    center: { x: 260, y: 610 },
    panoWidth: 190,
  },
];
