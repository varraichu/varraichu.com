/**
 * Case study page behaviour:
 * - clips autoplay (muted, looping) only while on screen, and pause after;
 * - media slides up into place as it scrolls in;
 * - the hero clip grows from 90% to full size as you start scrolling;
 * - margin illustrations drift against the scroll;
 * - an orange bar tracks reading progress;
 * - before/after sliders follow their range input;
 * - live-site iframes are scaled from device size to fit, and stay behind a
 *   cover until clicked, so scrolling past never gets trapped in them;
 * - pattern bands loop seamlessly at their tile width.
 */
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion';

export function initCaseStudy(root: HTMLElement) {
  // ---- autoplay while visible ----
  const videos = [...document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]')];
  const vio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting && !prefersReducedMotion) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        } else v.pause();
      }
    },
    { rootMargin: '200px 0px' },
  );
  videos.forEach((v) => vio.observe(v));

  // ---- reveal on scroll ----
  const rio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          rio.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  root.querySelectorAll('.reveal').forEach((el) => rio.observe(el));

  // ---- reading progress ----
  const setRead = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--read', String(max > 0 ? scrollY / max : 0));
  };
  addEventListener('scroll', setRead, { passive: true });
  setRead();

  if (!prefersReducedMotion) {
    // ---- hero grows into place ----
    const hero = root.querySelector('[data-hero]');
    if (hero) {
      gsap.fromTo(
        hero,
        { scale: 0.9 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top 85%', end: 'top 15%', scrub: true } },
      );
    }

    // ---- margin illustrations drift ----
    root.querySelectorAll<HTMLElement>('[data-drift]').forEach((el, i) => {
      gsap.fromTo(
        el,
        { y: 80, rotate: i % 2 ? -6 : 6 },
        {
          y: -80,
          rotate: i % 2 ? 6 : -6,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    });
  }

  // ---- pattern bands: loop exactly one tile ----
  root.querySelectorAll<HTMLElement>('.band').forEach((band) => {
    const url = getComputedStyle(band).getPropertyValue('--tile').match(/url\("?(.*?)"?\)/)?.[1];
    if (!url) return;
    const img = new Image();
    img.onload = () => {
      const tile = (img.naturalWidth / img.naturalHeight) * band.clientHeight;
      if (!tile || prefersReducedMotion) return;
      band.style.animation = 'none';
      gsap.fromTo(
        band,
        { backgroundPositionX: 0 },
        { backgroundPositionX: -tile, duration: tile / 40, ease: 'none', repeat: -1 },
      );
    };
    img.src = url;
  });

  // ---- before / after ----
  root.querySelectorAll<HTMLElement>('[data-ba]').forEach((fig) => {
    const input = fig.querySelector('input')!;
    const set = () => fig.style.setProperty('--pos', `${input.value}%`);
    input.addEventListener('input', set);
    set();
  });

  // ---- live sites ----
  root.querySelectorAll<HTMLElement>('[data-device]').forEach((device) => {
    const screen = device.querySelector<HTMLElement>('.screen')!;
    const frame = screen.querySelector('iframe')!;
    const w = Number(device.dataset.w);
    const fit = () => {
      frame.style.transform = `scale(${screen.clientWidth / w})`;
    };
    new ResizeObserver(fit).observe(screen);
    fit();
    device.querySelector('[data-cover]')?.addEventListener('click', () => {
      device.classList.add('is-live');
      frame.tabIndex = 0;
      frame.focus();
    });
  });

  ScrollTrigger.refresh();
}
