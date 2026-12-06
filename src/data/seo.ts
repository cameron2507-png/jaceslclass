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
