/**
 * Playground: posters, illustrations and odds and ends, shown on the same
 * board as /projects. Media were converted from the Drive exports in
 * range_page/ (WebP, 900px thumbnails and up to 2400px for the popup;
 * videos as H.264). Titles below are editable; anything not listed falls
 * back to a cleaned-up file name.
 */
import raw from './playground.json';

export interface PlayItem {
  id: string;
  group: string;
  kind: 'image' | 'video';
  w: number;
  h: number;
  src: string;
  thumb: string;
  video?: string;
  loop?: string;
  audio?: boolean;
  file: string;
  page?: number;
  title: string;
}

const TITLES: Record<string, string> = {
  'BIA2.png': 'BIA',
  'batashoes.png': 'Bata shoes',
  'newarianakola.png': 'Ariana Kola',
  'nonhaal2.png': 'Nonhaal',
  'tayradio.png': 'Tay radio',
  'toyota.png': 'Toyota',
  'Moiz election win.png': 'Moiz election win',
  'autosave2-01.png': 'Autosave',
  'barbenheimer.png': 'Barbenheimer',
  'eid_final.png': 'Eid',
  'humzak.png': 'Humzak',
  'nike.png': 'Nike',
  'play stupid games.png': 'Play stupid games',
  'pov.png': 'POV',
  'speedrive_noxcx.png': 'Speedrive',
  'sse things.png': 'SSE things',
  'varraichu_mag-bench.png': 'Varraichu mag: bench',
  'varraichu_mag-cat.png': 'Varraichu mag: cat',
  'DJ Maleo Concert Post.png': 'DJ Maleo concert',
  'Hassan Raheem Concert Post.jpg': 'Hassan Raheem concert',
  'PNA-01.png': 'PNA',
  'social responsibility program- breast cancer sticker.png': 'Breast cancer awareness sticker',
  'totemock.png': 'Tote bag',
  'OSkms.mp4': 'OS kms',
  'VarsityJacket.jpg': 'Varsity jacket',
  'biskutwrappingpaper.png': 'Biskut wrapping paper',
  'cracked.png': 'Cracked',
  'greenfilterme.jpg': 'Green filter',
  'hssvibes.png': 'HSS vibes',
  'pietmondrian.png': 'Piet Mondrian',
  'BabyAnnouncement.png': 'Baby announcement',
  'House_In_Nebraska_Post.mp4': 'House in Nebraska',
  'LUMS_Farewell_Certificates.png': 'LUMS farewell certificates',
  'MeatButton(Figma).mov': 'Meat button',
  'Nathia_Trip_micrographic.png': 'Nathia trip micrographic',
  'Omar and Duaa’s Game Day (1).png': 'Omar and Duaa’s game day',
  'ShaadiDay_Dholki_Post.mp4': 'Shaadi day: dholki',
  'eidpost_short.mp4': 'Eid post',
};

const fallback = (file: string) =>
  file
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s*\(\d+\)$/, '')
    .trim();

function titleFor(r: (typeof raw)[number]): string {
  if (r.file === 'notebook.pdf') return `Notebook, page ${r.page}`;
  if (r.group === 'People doing people stuff') return `People doing people stuff ${Number(r.file.replace(/\D/g, ''))}`;
  if (r.file === '1.png') return 'Untitled';
  return TITLES[r.file] ?? fallback(r.file);
}

/** Small deterministic random, so the layout is the same on every build. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const rand = rng(7);
const all: PlayItem[] = (raw as Omit<PlayItem, 'title'>[]).map((r) => ({ ...r, title: titleFor(r as never) }));

/** Groups, in board order, with their filter keys. */
export const GROUPS = [
  { key: 'posters', name: 'Posters' },
  { key: 'retro', name: 'Retro posters' },
  { key: 'people', name: 'People doing people stuff' },
  { key: 'other', name: 'Odds and ends' },
] as const;
export const groupKey = (name: string) => GROUPS.find((g) => g.name === name)?.key ?? 'other';

const num = (f: string) => Number(f.replace(/\D/g, '')) || 0;
// Each group stays together; People doing people stuff in its own order (1, 3, 5 …).
export const items: PlayItem[] = GROUPS.flatMap((g) =>
  all.filter((r) => r.group === g.name).sort((a, b) => (g.key === 'people' ? num(a.file) - num(b.file) : 0)),
);

/**
 * Panorama: the groups sit side by side as clusters, each three rows tall,
 * with a label over each and a gap between them. Cards get a fixed nudge.
 */
const ROWS = 3;
const CELL = { w: 300, h: 330 };
const GAP = 220; // between clusters
const TOP = 200; // room for the labels
const LEFT = 80;

export const layout: { cx: number; cy: number; panoWidth: number }[] = [];
export const labels: { tag: string; text: string; x: number; y: number }[] = [];
let x0 = LEFT;
for (const g of GROUPS) {
  const members = items.filter((r) => r.group === g.name);
  const cols = Math.ceil(members.length / ROWS);
  labels.push({ tag: g.key, text: g.name, x: x0 + 30, y: TOP - 70 });
  members.forEach((it, j) => {
    const col = Math.floor(j / ROWS);
    const row = j % ROWS;
    const ar = it.w / it.h;
    // Roughly equal area: squares 200 wide, tall pieces narrower, wide ones wider.
    const panoWidth = Math.round(Math.min(260, Math.max(150, 200 * Math.sqrt(ar))));
    layout[items.indexOf(it)] = {
      cx: Math.round(x0 + CELL.w * (col + 0.5) + (rand() - 0.5) * 70),
      cy: Math.round(TOP + CELL.h * (row + 0.5) + (rand() - 0.5) * 60 + (col % 2 ? 30 : -30)),
      panoWidth,
    };
  });
  x0 += cols * CELL.w + GAP;
}
export const WORLD = { width: x0 - GAP + LEFT, height: TOP + ROWS * CELL.h + 80 };
