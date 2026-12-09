/**
 * Site-wide motion setup: GSAP + ScrollTrigger, driven by Lenis smooth scroll.
 *
 * Import `gsap` / `ScrollTrigger` from here (not from 'gsap' directly) so every
 * component shares one registered instance and one scroll clock.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** null when the visitor prefers reduced motion: native scrolling is used instead. */
export let lenis: Lenis | null = null;

if (!prefersReducedMotion) {
  lenis = new Lenis({
    autoRaf: false, // GSAP's ticker drives it, so scroll and animations share a frame
    anchors: true, // smooth-scroll to #hash links too
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export { gsap, ScrollTrigger };
