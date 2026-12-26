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
import { decodeEntities, fetchExport, isPrivate, listMatcher } from './readwise.mjs';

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

const { books } = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const slugFor = listMatcher(books);

const exported = await fetchExport(token);
const matched = new Map();
const unmatched = [];

for (const rw of exported) {
  if (rw.category !== 'books' || rw.is_deleted || isPrivate(rw.book_tags)) continue;
  const highlights = rw.highlights.filter(
    h => !h.is_deleted && !h.is_discard && !isPrivate(h.tags) && h.text?.trim(),
  );
  if (!highlights.length) continue;

  const slug = slugFor(rw);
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
let favorites = 0;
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
      // Hearted in Readwise: these also show on /reading/favorites.
      ...(h.is_favorite && { favorite: true }),
    }));
  const file = { readwise: entry.sources.sort((a, b) => a.id - b.id), highlights };
  fs.writeFileSync(
    path.join(outDir, `${slug}.json`),
    JSON.stringify(file, null, 2) + '\n',
  );
  index[slug] = highlights.length;
  favorites += highlights.filter(h => h.favorite).length;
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
  } books on the reading list, ${favorites} of them favorites.`,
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
