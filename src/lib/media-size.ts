/**
 * Build-time size lookup for files under /public, so every image and video
 * reserves its exact box before it loads (no layout shift while scrolling).
 */
import sharp from 'sharp';
import path from 'node:path';

const cache = new Map<string, { width: number; height: number }>();

/** Size of a public image, e.g. "/case-studies/veidi/media/00-hero.webp". */
export async function sizeOf(publicPath: string) {
  const hit = cache.get(publicPath);
  if (hit) return hit;
  const meta = await sharp(path.join(process.cwd(), 'public', publicPath)).metadata();
  const size = { width: meta.width ?? 16, height: meta.height ?? 9 };
  cache.set(publicPath, size);
  return size;
}

/** A clip's poster: the .webp still that sits next to each .mp4/.gif. */
export const stillFor = (src: string) => src.replace(/\.(gif|mp4)$/, '.webp');
export const videoFor = (src: string) => src.replace(/\.(gif|webp)$/, '.mp4');

/** Phone-shaped media gets a narrower frame. */
export const isPhone = (src: string, size: { width: number; height: number }) =>
  /-phone\b/.test(src) || size.height / size.width > 1.15;
