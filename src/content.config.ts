import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each model lives in src/models/<slug>/ with an info.md (text + metadata)
// and a model.ts (the three.js scene). The folder name is the URL slug.
const models = defineCollection({
  loader: glob({
    pattern: '*/info.md',
    base: './src/models',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.object({
    title: z.string(),            // card / tab title
    heading: z.string(),          // HUD heading
    summary: z.string(),          // short line for the gallery card
    infoTitle: z.string(),        // title of the info dialog
    infoButton: z.string().default('📜 Información'),
    emoji: z.string().default('✨'),
    accent: z.string().default('#e8731c'),      // gradient end (info header, card)
    accentFrom: z.string().default('#b8202c'),  // gradient start
    order: z.number().default(100),
  }),
});

export const collections = { models };
