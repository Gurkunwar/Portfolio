import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      stack: z.array(z.string()).min(1),
      order: z.number(),
      /** Kept in the repo but not published anywhere on the site. */
      draft: z.boolean().default(false),
      year: z.number().optional(),
      repo: z.url().optional(),
      demo: z.url().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
    })
      .refine((p) => p.draft || p.repo || p.demo, 'A published project needs a repo or demo link')
      .refine((p) => !p.image || p.imageAlt, 'An image needs imageAlt'),
});

export const collections = { projects };
