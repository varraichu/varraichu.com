/**
 * The hero portrait behaves like a print on a table: grab it, toss it, it
 * swings with your hand and springs back home. With reduced motion it stays put.
 */
import { gsap, prefersReducedMotion } from './motion';
import { Draggable } from 'gsap/Draggable';

gsap.registerPlugin(Draggable);

export function initPrint(el: HTMLElement) {
  if (prefersReducedMotion) {
    el.style.cursor = 'default';
    return;
  }
  const tilt = gsap.quickTo(el, 'rotation', { duration: 0.35, ease: 'power3.out' });
  let lastX = 0;

  // On touch screens only sideways tosses, so vertical swipes still scroll.
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (coarse) el.style.touchAction = 'pan-y';

  Draggable.create(el, {
    type: coarse ? 'x' : 'x,y',
    allowNativeTouchScrolling: coarse,
    // Let a tap on the sticker through as a link click.
    dragClickables: false,
    onPress() {
      lastX = this.x;
      gsap.killTweensOf(el, 'x,y');
      gsap.to(el, { scale: 1.04, duration: 0.2 });
    },
    onDrag() {
      // Swing with the drag, like holding a photo by one corner.
      const v = this.x - lastX;
      lastX = this.x;
      tilt(gsap.utils.clamp(-18, 18, v * 1.6));
    },
    onRelease() {
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 1.1,
        ease: 'elastic.out(1, 0.45)',
      });
      tilt(0);
    },
  });

  // At rest, lean a little toward the cursor.
  el.addEventListener('pointermove', (e) => {
    if (Draggable.get(el)?.isPressed) return;
    const r = el.getBoundingClientRect();
    tilt(((e.clientX - r.left) / r.width - 0.5) * 6);
  });
  el.addEventListener('pointerleave', () => tilt(0));
}
