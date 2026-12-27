// Helpers for search: absolute page URLs and structured data.
import type { CollectionEntry } from 'astro:content';

export const SITE = 'https://jaceslclass.com';

// Page URLs use a trailing slash, matching the canonical tags.
export const gameUrl = (id: string) => `${SITE}/games/${id}/`;

// CEFR level name for schema.org educationalLevel, e.g. "CEFR B1".
export const cefr = (level: string) => `CEFR ${level}`;

export function itemList(name: string, url: string, games: CollectionEntry<'games'>[]) {
  return {
    '@type': 'ItemList',
    name,
    url,
    numberOfItems: games.length,
    itemListElement: games.map((g, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: gameUrl(g.id),
      name: g.data.title,
    })),
  };
}

export function breadcrumbs(items: [name: string, path: string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
  };
}

// Pictures for shared links live in public/og/, named after the game or lesson plan.
const shareImages = new Set(Object.keys(import.meta.glob('/public/og/*.jpg')).map(f => f.split('/').pop()!));
export const shareImage = (id: string) => (shareImages.has(`${id}.jpg`) ? `/og/${id}.jpg` : undefined);
