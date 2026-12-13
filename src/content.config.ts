import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** The case studies, written in MDX. Media lives in public/case-studies/<slug>/. */
const caseStudies = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/case-studies' }),
  schema: z
    .object({
      title: z.string(),
      slug: z.string(),
      summary: z.string(),
      role: z.string().optional(),
      timeline: z.string().optional(),
      stack: z.array(z.string()).default([]),
      links: z.record(z.string(), z.string()).default({}),
      credits: z.string().optional(),
      heroVideo: z.string(),
      thumbnailVideo: z.string().optional(),
      thumbnailStill: z.string().optional(),
      brand: z.object({
        palette: z.object({
          background: z.string(),
          text: z.string(),
          accent: z.string(),
          accent2: z.string().optional(),
        }),
      }),
    })
    .passthrough(),
});

export const collections = { caseStudies };
