import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import trailingSlashes from './integrations/trailing-slashes.mjs';
import cloudflareGameFiles from './integrations/cloudflare-game-files.mjs';

const site = 'https://jaceslclass.com';

export default defineConfig({
  site,
  integrations: [sitemap({ filter: page => !page.includes('/free-lessons/welcome') && !page.includes('/blog/tag/') }), cloudflareGameFiles({ site }), trailingSlashes()],
});
