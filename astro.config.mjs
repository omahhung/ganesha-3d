// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: {
    // three.js alone is ~500 kB minified; it is shared by every model page.
    build: { chunkSizeWarningLimit: 700 },
  },
});
