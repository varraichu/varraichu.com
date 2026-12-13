// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://varraichu.com',
  adapter: vercel(),
  integrations: [mdx()],
  // CSS goes inside each page. A page cached from an older deploy then can't
  // point at a stylesheet that no longer exists (and render unstyled).
  build: { inlineStylesheets: 'always' },
});
