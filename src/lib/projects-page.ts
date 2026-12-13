/**
 * /projects: grid ↔ panorama views and photo ↔ video thumbnails.
 *
 * Panorama is a surface you move and zoom. Dragging, wheel / trackpad and
 * arrow keys move a target offset; pinching, ctrl/⌘ + wheel and +/− change a
 * target zoom. The drawn offset and zoom ease toward their targets each frame,
 * Lenis-style, so everything glides and settles. Past the edges it stretches
 * and springs back.
 */
import { gsap, lenis, prefersReducedMotion } from './motion';

type View = 'grid' | 'pano';
type Media = 'video' | 'photo';
type Point = { x: number; y: number };
type Range = { min: number; max: number };


/** Per-frame easing at 60 fps: higher follows the finger tighter. */
const EASE_DRAG = 0.22;
const EASE_GLIDE = 0.075;
/** How far a release throws, in ms of the release velocity. */
const THROW_MS = 260;
/** Resistance past the edges while dragging (0 = wall, 1 = none). */
const RUBBER = 0.35;
/** Screen px of empty space allowed around the world's edges. */
const EDGE = 140;
const CLICK_SLOP = 6;
/** Zoom limits, as multiples of the fitted zoom. */
const ZOOM_MIN = 0.75;
const ZOOM_MAX = 3;
const ZOOM_STEP = 1.3;
/** On wider screens the panorama opens this much closer than fitting the whole world (data-zoom overrides). */
const DEFAULT_ZOOM = 1.6;

export function initProjects(root: HTMLElement) {
  // Each board (projects, playground) remembers its own view.
  const k = root.dataset.key ?? 'projects';
  const openZoom = Number(root.dataset.zoom) || DEFAULT_ZOOM;
  const KEY_VIEW = `${k}:view2`;
  const KEY_MEDIA = `${k}:media`;
  const KEY_PAN = `${k}:pan2`; // world point at the middle of the screen + zoom
  const KEY_SEEN = `${k}:seen`;
  const html = document.documentElement;
  const field = root.querySelector<HTMLElement>('.field')!;
  const cards = [...root.querySelectorAll<HTMLElement>('.card')];
  const videos = [...root.querySelectorAll<HTMLVideoElement>('.media video')];
  const mediaBtn = root.querySelector<HTMLButtonElement>('[data-toggle="media"]')!;
  const viewBtn = root.querySelector<HTMLButtonElement>('[data-toggle="view"]')!;
  const worldW = Number(field.dataset.worldW);
  const worldH = Number(field.dataset.worldH);

  let view = root.dataset.view as View;
  let media = root.dataset.media as Media;

  /* ---------------- panorama camera ---------------- */

  /** Zoom that suits this screen; user zoom is a multiple of it. */
  let base = 1;
  const cur: Point = { x: 0, y: 0 }; // drawn offset, screen px
  const target: Point = { x: 0, y: 0 }; // where it is heading
  let curZoom = 1; // drawn scale
  let targetZoom = 1;
  let ease = EASE_GLIDE;

  const fitZoom = () => Math.min(1, Math.max(0.75, innerWidth / 1600));
  const clamp = (v: number, a: Range) => Math.min(a.max, Math.max(a.min, v));
  const zoomRange = (): Range => ({ min: base * ZOOM_MIN, max: base * ZOOM_MAX });

  function bounds() {
    const axis = (size: number, screen: number): Range =>
      size + EDGE * 2 <= screen
        ? { min: (screen - size) / 2, max: (screen - size) / 2 }
        : { min: screen - size - EDGE, max: EDGE };
    return { x: axis(worldW * targetZoom, innerWidth), y: axis(worldH * targetZoom, innerHeight) };
  }

  const rubber = (v: number, a: Range) =>
    v < a.min ? a.min - (a.min - v) * RUBBER : v > a.max ? a.max + (v - a.max) * RUBBER : v;

  function clampTarget() {
    const b = bounds();
    target.x = clamp(target.x, b.x);
    target.y = clamp(target.y, b.y);
  }

  /** Offset that puts world point (wx, wy) in the middle of the screen. */
  const offsetFor = (wx: number, wy: number): Point => ({
    x: innerWidth / 2 - wx * targetZoom,
    y: innerHeight / 2 - wy * targetZoom,
  });

  const screenCenterInWorld = (): Point => ({
    x: (innerWidth / 2 - target.x) / targetZoom,
    y: (innerHeight / 2 - target.y) / targetZoom,
  });

  /**
   * Zoom to `next`, keeping the world point under screen point (fx, fy) still.
   * Offset and zoom ease with the same factor, so that point stays put the
   * whole way, not just at the end.
   */
  function zoomAt(next: number, fx: number, fy: number) {
    next = clamp(next, zoomRange());
    const r = next / targetZoom;
    target.x = fx - (fx - target.x) * r;
    target.y = fy - (fy - target.y) * r;
    targetZoom = next;
    clampTarget();
  }

  function draw() {
    field.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) scale(${curZoom})`;
  }

  function jumpTo(p: Point) {
    target.x = p.x;
    target.y = p.y;
    clampTarget();
    cur.x = target.x;
    cur.y = target.y;
    curZoom = targetZoom;
    draw();
  }

  let lastTime = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(64, now - lastTime);
    lastTime = now;
    if (view !== 'pano') return;
    const dx = target.x - cur.x;
    const dy = target.y - cur.y;
    const dz = targetZoom - curZoom;
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && Math.abs(dz) < 0.0005) {
      if (cur.x === target.x && cur.y === target.y && curZoom === targetZoom) return;
      cur.x = target.x;
      cur.y = target.y;
      curZoom = targetZoom;
    } else {
      const k = prefersReducedMotion ? 1 : 1 - Math.pow(1 - ease, dt / (1000 / 60));
      cur.x += dx * k;
      cur.y += dy * k;
      curZoom += dz * k;
    }
    draw();
  });

  /* ---------------- dragging and pinching ---------------- */

  const pointers = new Map<number, Point>();
  let dragId: number | null = null;
  let start: Point = { x: 0, y: 0 };
  let startTarget: Point = { x: 0, y: 0 };
  let last = { x: 0, y: 0, t: 0 };
  let velocity: Point = { x: 0, y: 0 }; // px per ms
  let moved = 0;
  let suppressClick = false;
  let pinch: { dist: number; mid: Point; zoom: number; target: Point } | null = null;

  const twoFingers = () => {
    const [a, b] = [...pointers.values()];
    return { dist: Math.hypot(b.x - a.x, b.y - a.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  };

  root.addEventListener('pointerdown', (e) => {
    if (view !== 'pano') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as Element).closest('.bar')) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    ease = EASE_DRAG;

    if (pointers.size === 1) {
      dragId = e.pointerId;
      start = { x: e.clientX, y: e.clientY };
      startTarget = { ...target };
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      velocity = { x: 0, y: 0 };
      moved = 0;
    } else if (pointers.size === 2) {
      // Second finger: the drag becomes a pinch.
      dragId = null;
      moved = Infinity; // never a click
      const { dist, mid } = twoFingers();
      pinch = { dist, mid, zoom: targetZoom, target: { ...target } };
      root.classList.add('is-dragging');
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinch && pointers.size >= 2) {
      const { dist, mid } = twoFingers();
      const next = clamp(pinch.zoom * (dist / pinch.dist), zoomRange());
      const r = next / pinch.zoom;
      // The world point under the starting midpoint follows the fingers.
      targetZoom = next;
      const b = bounds();
      target.x = rubber(mid.x - (pinch.mid.x - pinch.target.x) * r, b.x);
      target.y = rubber(mid.y - (pinch.mid.y - pinch.target.y) * r, b.y);
      return;
    }

    if (e.pointerId !== dragId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    moved = Math.max(moved, Math.hypot(dx, dy));
    if (moved > CLICK_SLOP) root.classList.add('is-dragging');
    const b = bounds();
    target.x = rubber(startTarget.x + dx, b.x);
    target.y = rubber(startTarget.y + dy, b.y);
    const dt = e.timeStamp - last.t;
    if (dt > 0) {
      velocity.x = velocity.x * 0.2 + ((e.clientX - last.x) / dt) * 0.8;
      velocity.y = velocity.y * 0.2 + ((e.clientY - last.y) / dt) * 0.8;
    }
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  });

  function release(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size > 0 && !pinch) return;
    if (pinch && pointers.size >= 2) return;

    ease = EASE_GLIDE;
    if (pinch) {
      pinch = null;
    } else if (e.pointerId === dragId) {
      // A pause before letting go means no throw.
      const still = e.timeStamp - last.t > 80;
      if (!still && !prefersReducedMotion) {
        target.x += velocity.x * THROW_MS;
        target.y += velocity.y * THROW_MS;
      }
    }
    dragId = null;
    if (pointers.size === 0) root.classList.remove('is-dragging');
    clampTarget();
    if (moved > CLICK_SLOP) {
      // Swallow only the click this release produces, which fires before
      // the timeout; later clicks and keyboard presses go through.
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
    }
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);

  // A drag that ends on a link shouldn't open it.
  root.addEventListener(
    'click',
    (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );

  /* ---------------- wheel, trackpad, keys, focus ---------------- */

  window.addEventListener(
    'wheel',
    (e) => {
      if (view !== 'pano') return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      ease = EASE_GLIDE;
      // Trackpad pinch arrives as ctrl + wheel; ⌘ + wheel zooms too.
      if (e.ctrlKey || e.metaKey) {
        const dy = Math.max(-50, Math.min(50, e.deltaY * unit));
        zoomAt(targetZoom * Math.exp(-dy * 0.008), e.clientX, e.clientY);
        return;
      }
      let dx = e.deltaX * unit;
      let dy = e.deltaY * unit;
      if (e.shiftKey && dx === 0) [dx, dy] = [dy, 0];
      target.x -= dx;
      target.y -= dy;
      clampTarget();
    },
    { passive: false },
  );

  // Safari reports trackpad pinch as gesture events instead of ctrl + wheel.
  type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number };
  let gestureZoom = 1;
  window.addEventListener('gesturestart', (e) => {
    if (view !== 'pano') return;
    e.preventDefault();
    gestureZoom = targetZoom;
  });
  window.addEventListener('gesturechange', (e) => {
    if (view !== 'pano') return;
    e.preventDefault();
    const g = e as GestureEvent;
    ease = EASE_DRAG;
    zoomAt(gestureZoom * g.scale, g.clientX, g.clientY);
  });
  window.addEventListener('gestureend', (e) => {
    if (view !== 'pano') return;
    e.preventDefault();
    ease = EASE_GLIDE;
  });

  window.addEventListener('keydown', (e) => {
    if (view !== 'pano' || e.metaKey || e.ctrlKey || e.altKey) return;
    const cx = innerWidth / 2;
    const cy = innerHeight / 2;
    ease = EASE_GLIDE;
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomAt(targetZoom * ZOOM_STEP, cx, cy);
      return;
    }
    if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      zoomAt(targetZoom / ZOOM_STEP, cx, cy);
      return;
    }
    if (e.key === '0') {
      e.preventDefault();
      targetZoom = base;
      const c = defaultCenter();
      const p = offsetFor(c.x, c.y);
      target.x = p.x;
      target.y = p.y;
      clampTarget();
      return;
    }
    const step = e.shiftKey ? 480 : 160;
    const moves: Record<string, Point> = {
      ArrowLeft: { x: step, y: 0 },
      ArrowRight: { x: -step, y: 0 },
      ArrowUp: { x: 0, y: step },
      ArrowDown: { x: 0, y: -step },
    };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    target.x += m.x;
    target.y += m.y;
    clampTarget();
  });

  // A filter asks the panorama to glide to the cards it kept.
  root.addEventListener('board:focus', (e) => {
    if (view !== 'pano') return;
    const { x, y } = (e as CustomEvent<Point>).detail;
    const p = offsetFor(x, y);
    ease = EASE_GLIDE;
    target.x = p.x;
    target.y = p.y;
    clampTarget();
  });

  // Tabbing to a project off-screen brings it into view.
  root.addEventListener('focusin', (e) => {
    if (view !== 'pano') return;
    const card = (e.target as Element).closest<HTMLElement>('.card');
    if (!card) return;
    const p = offsetFor(Number(card.dataset.cx), Number(card.dataset.cy));
    ease = EASE_GLIDE;
    target.x = p.x;
    target.y = p.y;
    clampTarget();
  });

  window.addEventListener('resize', () => {
    if (view !== 'pano') return;
    const center = screenCenterInWorld();
    const factor = targetZoom / base;
    base = fitZoom();
    targetZoom = base * factor;
    jumpTo(offsetFor(center.x, center.y));
  });

  /* ---------------- videos ---------------- */

  const visible = new Set<HTMLVideoElement>();

  function syncVideo(v: HTMLVideoElement) {
    if (media === 'video' && visible.has(v)) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const v = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) visible.add(v);
        else visible.delete(v);
        syncVideo(v);
      }
    },
    { threshold: 0.05 },
  );
  videos.forEach((v) => io.observe(v));

  function setMedia(next: Media) {
    media = next;
    root.dataset.media = next;
    const label = next === 'video' ? 'Show photos' : 'Show videos';
    mediaBtn.setAttribute('aria-label', label);
    mediaBtn.title = label;
    sessionStorage.setItem(KEY_MEDIA, next);
    videos.forEach(syncVideo);
  }

  /* ---------------- views ---------------- */

  function applyView(next: View) {
    view = next;
    root.dataset.view = next;
    html.classList.toggle('is-pano', next === 'pano');
    const label = next === 'pano' ? 'Show grid' : 'Show panorama';
    viewBtn.setAttribute('aria-label', label);
    viewBtn.title = label;
    sessionStorage.setItem(KEY_VIEW, next);

    if (next === 'pano') {
      lenis?.stop();
      base = fitZoom();
      const saved = readPan();
      targetZoom = clamp(base * (saved?.zoom ?? (innerWidth < 700 ? 1 : openZoom)), zoomRange());
      const center = saved ?? defaultCenter();
      jumpTo(offsetFor(center.x, center.y));
    } else {
      field.style.transform = '';
      lenis?.start();
      lenis?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
  }

  /**
   * Wide screens open on the middle of the world, so every project is in
   * view. Narrow ones open on the first (newest) project instead.
   */
  function defaultCenter(): Point {
    const sx = Number(root.dataset.startX), sy = Number(root.dataset.startY);
    if (innerWidth >= 700) return sx && sy ? { x: sx, y: sy } : { x: worldW / 2, y: worldH / 2 };
    const first = cards[0];
    return { x: Number(first.dataset.cx), y: Number(first.dataset.cy) };
  }

  function setView(next: View) {
    if (next === view) return;
    if (view === 'pano') savePan();
    const k = next === 'pano' ? () => curZoom : () => 1;

    const first = cards.map((c) => c.getBoundingClientRect());
    gsap.killTweensOf(cards);
    applyView(next);
    if (prefersReducedMotion) return;

    // FLIP: each card flies from where it was to where it now sits.
    const lastRects = cards.map((c) => c.getBoundingClientRect());
    const s = k();
    cards.forEach((card, i) => {
      const f = first[i];
      const l = lastRects[i];
      gsap.fromTo(
        card,
        {
          x: (f.left - l.left) / s,
          y: (f.top - l.top) / s,
          scale: f.width / l.width,
          transformOrigin: '0 0',
        },
        { x: 0, y: 0, scale: 1, duration: 0.9, ease: 'expo.inOut', clearProps: 'transform' },
      );
    });
  }

  function savePan() {
    const c = screenCenterInWorld();
    sessionStorage.setItem(KEY_PAN, JSON.stringify({ ...c, zoom: targetZoom / base }));
  }
  function readPan(): (Point & { zoom: number }) | null {
    try {
      const p = JSON.parse(sessionStorage.getItem(KEY_PAN) ?? 'null');
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
      return { x: p.x, y: p.y, zoom: Number.isFinite(p.zoom) ? p.zoom : 1 };
    } catch {
      return null;
    }
  }
  window.addEventListener('pagehide', () => {
    if (view === 'pano') savePan();
  });

  mediaBtn.addEventListener('click', () => setMedia(media === 'video' ? 'photo' : 'video'));
  viewBtn.addEventListener('click', () => setView(view === 'pano' ? 'grid' : 'pano'));

  /* ---------------- start ---------------- */

  applyView(view);
  setMedia(media);
  root.dataset.ready = '';

  // First visit this session gets a short intro; coming back doesn't.
  const seen = sessionStorage.getItem(KEY_SEEN) === '1';
  sessionStorage.setItem(KEY_SEEN, '1');
  if (view === 'pano' && !prefersReducedMotion && !seen) {
    gsap.fromTo(
      cards,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, clearProps: 'opacity,transform' },
    );
  }
}
