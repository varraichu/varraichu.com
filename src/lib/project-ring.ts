/**
 * Projects ring: cards orbit the standing photo on an ellipse tilted so it
 * rises to the right. The near half of the ring (lower on screen) sits above
 * the photo, the far half below it, so cards pass in front of and behind him.
 *
 * - Drifts slowly on its own; scrolling nudges it.
 * - Drag anywhere on the stage to spin it; let go and it coasts, then settles
 *   back to the drift. A drag never counts as a click on a card.
 * - Hover or focus a card: the ring eases to a stop and the card's loop plays.
 * - An orange bubble follows the mouse: "Spin" on the stage, "Open" on a card.
 * - Reduced motion: no drift or coasting, but dragging still turns it.
 */
import { gsap, lenis, prefersReducedMotion } from './motion';

const TILT = (-28 * Math.PI) / 180; // negative: rises to the right (screen y points down)
const BASE_SPEED = (Math.PI * 2) / 50; // one lap every 50s
const SCROLL_GAIN = 0.03; // extra rad/s per px/frame of scroll velocity
const NEAR_SCALE = 1;
const FAR_SCALE = 0.7;
const CLICK_SLOP = 6; // px of movement before a press becomes a drag

export function initRing(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const me = root.querySelector<HTMLImageElement>('.me')!;
  const cursor = root.querySelector<HTMLElement>('.cursor')!;
  const cursorLabel = cursor.querySelector('.label')!;
  const orbs = [...root.querySelectorAll<HTMLElement>('.orb')];
  const n = orbs.length;
  const drift = prefersReducedMotion ? 0 : BASE_SPEED;

  // Standing still, park cards on the diagonals so none hides fully behind him.
  let angle = prefersReducedMotion ? Math.PI / 4 : 0.55;
  let speed = drift;
  let held = 0; // cards hovered or focused
  let visible = true;

  // Drag state.
  let dragging = false;
  let pressX = 0;
  let lastX = 0;
  let lastT = 0;
  let dragVel = 0; // rad/s at release

  let cx = 0, cy = 0, rx = 0, ry = 0;
  const sizes = orbs.map(() => ({ w: 0, h: 0 }));

  function measure() {
    const s = stage.getBoundingClientRect();
    const m = me.getBoundingClientRect();
    cx = m.left - s.left + m.width * 0.5;
    cy = m.top - s.top + m.height * 0.36; // about chest height
    rx = s.width < 700 ? s.width * 0.46 : Math.min(s.width * 0.4, m.height * 0.52);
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
    if (!visible || dragging) return;
    const dt = Math.min(deltaMs, 64) / 1000;
    const scroll = prefersReducedMotion ? 0 : Math.abs(lenis?.velocity ?? 0);
    const target = held > 0 ? 0 : drift + scroll * SCROLL_GAIN;
    // Coast after a throw: ease from the throw speed back toward the drift.
    speed += (target - speed) * Math.min(1, dt * (held > 0 ? 4 : 1.6));
    if (target === 0 && Math.abs(speed) < 1e-3) {
      if (speed === 0) return; // fully stopped: nothing to redraw
      speed = 0;
    }
    angle += speed * dt;
    place();
  }

  // ---- drag to spin ----
  // Moving right on the near half should carry cards right: angle goes down.
  const toAngle = (dx: number) => -dx / Math.max(rx, 1);

  // Capture the pointer only once a press turns into a drag: capturing on
  // press would retarget the click away from the card's link.
  let pressed = -1;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    pressed = e.pointerId;
    pressX = lastX = e.clientX;
    lastT = performance.now();
    dragVel = 0;
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pressed) return;
    if (!dragging && Math.abs(e.clientX - pressX) < CLICK_SLOP) return;
    if (!dragging) {
      dragging = true;
      root.dataset.dragging = '';
      stage.setPointerCapture(e.pointerId);
    }
    const now = performance.now();
    const d = toAngle(e.clientX - lastX);
    angle += d;
    const dt = Math.max(now - lastT, 1) / 1000;
    dragVel = dragVel * 0.6 + (d / dt) * 0.4;
    lastX = e.clientX;
    lastT = now;
    place();
  });
  const endDrag = (e: PointerEvent) => {
    if (e.pointerId === pressed) pressed = -1;
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    if (!dragging) return;
    // Let the click that follows this pointerup see that it was a drag.
    requestAnimationFrame(() => {
      dragging = false;
      delete root.dataset.dragging;
    });
    speed = prefersReducedMotion ? 0 : gsap.utils.clamp(-12, 12, dragVel);
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  // A drag that ends on a card must not open it.
  stage.addEventListener(
    'click',
    (e) => {
      if (dragging) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );

  // ---- hover / focus a card: stop, play its loop ----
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
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        on();
        root.dataset.cursor = 'open';
        cursorLabel.textContent = 'Open';
      }
    });
    a.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') {
        off();
        root.dataset.cursor = 'spin';
        cursorLabel.textContent = 'Spin';
      }
    });
    a.addEventListener('focus', on);
    a.addEventListener('blur', off);
  });

  // ---- orange cursor bubble ----
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const qx = gsap.quickTo(cursor, 'x', { duration: prefersReducedMotion ? 0 : 0.25, ease: 'power3.out' });
    const qy = gsap.quickTo(cursor, 'y', { duration: prefersReducedMotion ? 0 : 0.25, ease: 'power3.out' });
    stage.addEventListener('pointerenter', (e) => {
      gsap.set(cursor, { x: e.clientX, y: e.clientY });
      root.dataset.cursor = root.dataset.cursor || 'spin';
    });
    stage.addEventListener('pointermove', (e) => {
      qx(e.clientX);
      qy(e.clientY);
    });
    stage.addEventListener('pointerleave', () => {
      if (!dragging) delete root.dataset.cursor;
    });
  }

  // ---- start ----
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

  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
  gsap.ticker.add(tick);
}
