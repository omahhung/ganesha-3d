// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Published on GitHub Pages as a project site: https://omahhung.github.io/ganesha-3d/
  site: 'https://omahhung.github.io',
  base: '/ganesha-3d',
  vite: {
    // three.js alone is ~500 kB minified; it is shared by every model page.
    build: { chunkSizeWarningLimit: 700 },
  },
});
