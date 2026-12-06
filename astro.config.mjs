import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import cloudflareGameFiles from './integrations/cloudflare-game-files.mjs';

const site = 'https://jaceslclass.com';

export default defineConfig({
  site,
  integrations: [sitemap(), cloudflareGameFiles({ site })],
});
