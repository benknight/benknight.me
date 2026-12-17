// Pulls book highlights from Readwise into data/highlights/ for books that are on the
// reading list (data/books.json). Readwise books that aren't on the list are reported but
// never added: the list stays hand-curated, since not every Kindle book gets finished.
//
// Usage: npm run sync:highlights  (needs READWISE_TOKEN in .env or the environment;
// get one at https://readwise.io/access_token)
//
// Matching: an entry's "readwiseId" wins. Otherwise titles are compared after dropping
// subtitles, parenthesised series names, a leading article, and punctuation.
// Privacy: your own notes on highlights are never written out, because this repo is
// public. Books or highlights tagged "private" in Readwise are skipped entirely.

import fs from 'node:fs';
import path from 'node:path';
import slugify from '../lib/slugify.js';

const root = path.resolve(import.meta.dirname, '..');
const listFile = path.join(root, 'data', 'books.json');
const outDir = path.join(root, 'data', 'highlights');
const indexFile = path.join(outDir, 'index.json');

const token = process.env.READWISE_TOKEN;
if (!token) {
  console.error(
    'Missing READWISE_TOKEN. Get one at https://readwise.io/access_token and add it to .env.',
  );
  process.exit(1);
}

async function fetchExport() {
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
function decodeEntities(text = '') {
  const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
  return text.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (match, code) => {
    if (code[0] !== '#') return named[code.toLowerCase()] ?? match;
    const hex = code[1] === 'x' || code[1] === 'X';
    return String.fromCodePoint(parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
}

function normalizeTitle(title = '') {
  return decodeEntities(title)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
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
const isPrivate = tags => tagNames(tags).includes('private');

const { books } = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const slugById = new Map();
const slugByTitle = new Map();
for (const book of books) {
  const slug = slugify(book.title);
  if (book.readwiseId) slugById.set(book.readwiseId, slug);
  slugByTitle.set(normalizeTitle(book.title), slug);
}

const exported = await fetchExport();
const matched = new Map();
const unmatched = [];

for (const rw of exported) {
  if (rw.category !== 'books' || rw.is_deleted || isPrivate(rw.book_tags)) continue;
  const highlights = rw.highlights.filter(
    h => !h.is_deleted && !h.is_discard && !isPrivate(h.tags) && h.text?.trim(),
  );
  if (!highlights.length) continue;

  const slug =
    slugById.get(rw.user_book_id) ??
    slugByTitle.get(normalizeTitle(rw.title)) ??
    slugByTitle.get(normalizeTitle(rw.readable_title));
  if (!slug) {
    const last = highlights
      .map(h => h.highlighted_at || h.created_at || '')
      .sort()
      .pop();
    unmatched.push({ rw, count: highlights.length, last });
    continue;
  }

  // Two Readwise books (say, two editions) can land on the same entry; keep both.
  const entry = matched.get(slug) ?? { sources: [], highlights: [] };
  entry.sources.push({
    id: rw.user_book_id,
    title: decodeEntities(rw.title),
    author: decodeEntities(rw.author),
  });
  entry.highlights.push(...highlights.map(h => ({ ...h, bookId: rw.user_book_id })));
  matched.set(slug, entry);
}

fs.mkdirSync(outDir, { recursive: true });
const index = {};
for (const [slug, entry] of [...matched].sort(([a], [b]) => a.localeCompare(b))) {
  const highlights = entry.highlights
    .sort(
      (a, b) =>
        a.bookId - b.bookId || (a.location ?? 0) - (b.location ?? 0) || a.id - b.id,
    )
    // Only the fields below are written. Notes (h.note) stay out on purpose: see the top.
    .map(h => ({
      id: h.id,
      text: h.text.trim(),
      location: h.location ?? null,
      highlightedAt: h.highlighted_at ?? null,
    }));
  const file = { readwise: entry.sources.sort((a, b) => a.id - b.id), highlights };
  fs.writeFileSync(
    path.join(outDir, `${slug}.json`),
    JSON.stringify(file, null, 2) + '\n',
  );
  index[slug] = highlights.length;
}
for (const name of fs.readdirSync(outDir)) {
  if (name.endsWith('.json') && name !== 'index.json' && !(name.slice(0, -5) in index)) {
    fs.rmSync(path.join(outDir, name));
  }
}
fs.writeFileSync(indexFile, JSON.stringify(index, null, 2) + '\n');

const total = Object.values(index).reduce((sum, n) => sum + n, 0);
console.log(
  `Synced ${total} highlights for ${
    Object.keys(index).length
  } books on the reading list.`,
);
for (const [slug, count] of Object.entries(index))
  console.log(`  ${String(count).padStart(4)}  ${slug}`);

if (unmatched.length) {
  unmatched.sort((a, b) => b.last.localeCompare(a.last));
  console.log(
    `\nReadwise books with highlights that aren't on the reading list (newest first):`,
  );
  for (const { rw, count, last } of unmatched.slice(0, 25)) {
    const by = rw.author ? ` by ${decodeEntities(rw.author)}` : '';
    const noun = count === 1 ? 'highlight' : 'highlights';
    console.log(
      `  ${last.slice(0, 10)}  ${decodeEntities(rw.title)}${by}  [readwiseId ${
        rw.user_book_id
      }, ${count} ${noun}]`,
    );
  }
  if (unmatched.length > 25) console.log(`  …and ${unmatched.length - 25} more`);
  console.log(
    `If one of these is already on the list under another title, add its "readwiseId" to that entry.`,
  );
}
