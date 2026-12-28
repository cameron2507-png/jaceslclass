// Cloudflare Pages serves /games at /games/ and redirects the short form.
// This adds the slash to every internal page link in the built HTML, so visitors
// and search engines go straight to the page. Files (.pdf, .mp3…) are left alone,
// except that links to bare games in /play/ lose their .html.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP = new Set(['play', '_astro']);

export default function trailingSlashes() {
  const walk = dir =>
    readdirSync(dir, { withFileTypes: true }).flatMap(e =>
      e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
    );
  return {
    name: 'trailing-slashes',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        const pages = readdirSync(out, { withFileTypes: true }).flatMap(e =>
          SKIP.has(e.name) ? [] : e.isDirectory() ? walk(join(out, e.name)) : e.name.endsWith('.html') ? [join(out, e.name)] : [],
        );
        for (const page of pages) {
          const html = readFileSync(page, 'utf8');
          const fixed = html.replace(/(<(?:a|form)\b[^>]*?\s(?:href|action)=")(\/(?!\/)[^"?#]*)([?#][^"]*)?"/g, (all, start, path, rest = '') =>
            path.endsWith('/') || /\.[a-z0-9]+$/i.test(path) ? all : `${start}${path}/${rest}"`,
          );
          // Cloudflare redirects /play/x.html to /play/x, so link to the short form.
          // Done here, not in the page source, because the dev server needs the .html.
          const direct = fixed.replace(/(\s(?:href|src)="\/play\/[^"?#]+)\.html(?=["?#])/g, '$1');
          if (direct !== html) writeFileSync(page, direct);
        }
      },
    },
  };
}
