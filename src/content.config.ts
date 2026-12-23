import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: z.object({
    number: z.number().int().positive(),
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().max(160).optional(), // one plain line for search results, when the opening doesn't say what the post is about
    updated: z.coerce.date().optional(), // only for a real change of substance
    idea: z.string().optional(), // row ID in the idea bank, e.g. I003
    palette: z.number().int().min(1).max(20).optional(), // overrides the automatic colour
    draft: z.boolean().default(false),
    short: z.boolean().default(false), // allows a deliberate post under 150 words
  }),
});

export const collections = { posts };
