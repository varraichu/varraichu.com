// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://varraichu.com',
  adapter: vercel(),
  integrations: [mdx()],
});
