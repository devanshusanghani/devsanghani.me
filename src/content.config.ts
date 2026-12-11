import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Frontmatter is validated at build time: a typo or a missing field fails the build
// instead of shipping a broken page.
const httpsUrl = z.url().refine((u) => u.startsWith('https://'), 'links must use https://');

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(5).max(110),
    description: z.string().min(50).max(200),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string().min(1)).default([]),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(3).max(80),
    summary: z.string().min(30).max(200),
    role: z.string(),
    year: z.coerce.string(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    links: z.array(z.object({ label: z.string(), href: httpsUrl })).default([]),
  }),
});

export const collections = { blog, projects };
