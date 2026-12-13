/**
 * Homepage ring: project cards orbit the standing photo on an ellipse tilted
 * so it rises to the right. The near half of the ring (lower on screen) sits
 * above the photo, the far half below it, so cards pass in front of and
 * behind him.
 *
 * Drifts slowly; scrolling speeds it up; hovering or focusing a card eases it
 * to a stop and plays that card's loop. Reduced motion and phones get the
 * same ring, standing still.
 */
import { gsap, lenis, prefersReducedMotion } from './motion';

const TILT = (-28 * Math.PI) / 180; // negative: rises to the right (screen y points down)
const BASE_SPEED = (Math.PI * 2) / 50; // one lap every 50s
const SCROLL_GAIN = 0.035; // extra rad/s per px/frame of scroll velocity
const NEAR_SCALE = 1;
const FAR_SCALE = 0.72;

export function initRing(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const me = root.querySelector<HTMLImageElement>('.me')!;
  const orbs = [...root.querySelectorAll<HTMLElement>('.orb')];
  const n = orbs.length;
  const still = prefersReducedMotion || matchMedia('(max-width: 700px)').matches;

  // Start with a card resting front-left, so the first frame looks composed.
  // Standing still, park cards on the diagonals so none hides fully behind him.
  let angle = still ? Math.PI / 4 : 0.55;
  let speed = still ? 0 : BASE_SPEED;
  let held = 0; // cards currently hovered or focused
  let visible = true;

  let cx = 0, cy = 0, rx = 0, ry = 0;
  const sizes = orbs.map(() => ({ w: 0, h: 0 }));

  function measure() {
    const s = stage.getBoundingClientRect();
    const m = me.getBoundingClientRect();
    // The photo's subject is slightly right of the image's middle; ring
    // centre sits at chest height.
    cx = m.left - s.left + m.width * 0.52;
    cy = m.top - s.top + m.height * 0.4;
    rx = s.width < 700 ? s.width * 0.47 : Math.min(s.width * 0.42, m.height * 0.58);
    ry = rx * 0.34;
    orbs.forEach((o, i) => {
      sizes[i].w = o.offsetWidth;
      sizes[i].h = (o.querySelector('.media') as HTMLElement).offsetHeight;
    });
  }

  function place() {
    const cosT = Math.cos(TILT), sinT = Math.sin(TILT);
    for (let i = 0; i < n; i++) {
      const a = angle + (i / n) * Math.PI * 2;
      const lx = rx * Math.cos(a);
      const ly = ry * Math.sin(a);
      const depth = Math.sin(a); // +1 nearest the viewer, -1 farthest
      const x = cx + lx * cosT - ly * sinT;
      const y = cy + lx * sinT + ly * cosT;
      const scale = FAR_SCALE + ((NEAR_SCALE - FAR_SCALE) * (depth + 1)) / 2;
      const { w, h } = sizes[i];
      const o = orbs[i];
      o.style.transform = `translate3d(${x - w / 2}px, ${y - h / 2}px, 0) scale(${scale})`;
      o.style.zIndex = depth > 0 ? '3' : '1';
    }
  }

  function tick(_t: number, deltaMs: number) {
    if (!visible) return;
    const dt = Math.min(deltaMs, 64) / 1000;
    const scroll = Math.abs(lenis?.velocity ?? 0);
    const target = held > 0 ? 0 : BASE_SPEED + scroll * SCROLL_GAIN;
    speed += (target - speed) * Math.min(1, dt * 4);
    if (target === 0 && speed < 1e-3) {
      if (speed === 0) return; // fully stopped: nothing to redraw
      speed = 0;
    }
    angle += speed * dt;
    place();
  }

  // Hover / focus: stop the ring, play that card's loop.
  orbs.forEach((o) => {
    const media = o.querySelector<HTMLElement>('.media')!;
    let video: HTMLVideoElement | null = null;
    const on = () => {
      held++;
      if (prefersReducedMotion) return;
      if (!video) {
        video = document.createElement('video');
        Object.assign(video, { src: o.dataset.video!, muted: true, loop: true, playsInline: true });
        video.setAttribute('aria-hidden', 'true');
        media.append(video);
      }
      video.play().catch(() => {});
    };
    const off = () => {
      held = Math.max(0, held - 1);
      video?.pause();
    };
    const a = o.querySelector('a')!;
    a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on());
    a.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && off());
    a.addEventListener('focus', on);
    a.addEventListener('blur', off);
  });

  const start = () => {
    measure();
    place();
    root.dataset.ready = '';
  };
  if (me.complete && me.naturalWidth) start();
  else me.addEventListener('load', start, { once: true });

  new ResizeObserver(() => {
    measure();
    place();
  }).observe(stage);

  if (!still) {
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
    gsap.ticker.add(tick);
  }
}
