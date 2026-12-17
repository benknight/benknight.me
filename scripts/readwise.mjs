// Readwise helpers shared by sync-highlights.mjs and sync-covers.mjs.

import slugify from '../lib/slugify.js';

// The full export: every book with its highlights. Waits out rate limits.
export async function fetchExport(token) {
  const books = [];
  let cursor = null;
  for (;;) {
    const url = new URL('https://readwise.io/api/v2/export/');
    if (cursor) url.searchParams.set('pageCursor', cursor);
    const res = await fetch(url, { headers: { Authorization: `Token ${token}` } });
    if (res.status === 429) {
      const wait = Number(res.headers.get('Retry-After') ?? 60) || 1;
      console.log(`Rate limited by Readwise, waiting ${wait}s…`);
      await new Promise(resolve => setTimeout(resolve, wait * 1000));
      continue;
    }
    if (!res.ok)
      throw new Error(`Readwise export failed: ${res.status} ${await res.text()}`);
    const page = await res.json();
    books.push(...page.results);
    cursor = page.nextPageCursor;
    if (!cursor) return books;
  }
}

// Readwise sometimes stores titles HTML-escaped, e.g. "China&#39;s World View".
export function decodeEntities(text = '') {
  const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
  return text.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (match, code) => {
    if (code[0] !== '#') return named[code.toLowerCase()] ?? match;
    const hex = code[1] === 'x' || code[1] === 'X';
    return String.fromCodePoint(parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
}

// Titles are compared after dropping subtitles, parenthesised series names, a leading
// article, and punctuation.
export function normalizeTitle(title = '') {
  return decodeEntities(title)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .split(':')[0]
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(the|a|an) /, '');
}

const tagNames = tags =>
  (tags || []).map(tag =>
    (typeof tag === 'string' ? tag : tag.name).toLowerCase().replace(/^\./, ''),
  );
export const isPrivate = tags => tagNames(tags).includes('private');

// Returns a function that gives the reading-list slug for a Readwise book, or undefined
// when it isn't on the list. An entry's "readwiseId" wins over title matching.
export function listMatcher(books) {
  const slugById = new Map();
  const slugByTitle = new Map();
  for (const book of books) {
    const slug = slugify(book.title);
    if (book.readwiseId) slugById.set(book.readwiseId, slug);
    slugByTitle.set(normalizeTitle(book.title), slug);
  }
  return rw =>
    slugById.get(rw.user_book_id) ??
    slugByTitle.get(normalizeTitle(rw.title)) ??
    slugByTitle.get(normalizeTitle(rw.readable_title));
}
