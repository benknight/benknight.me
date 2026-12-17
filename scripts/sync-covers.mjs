// Downloads a cover for every book on the reading list (data/books.json) into
// public/covers/<slug>.jpg, resized to 400px wide, and records each cover's size in
// data/covers.json for next/image.
//
// Usage: npm run sync:covers  (add -- --all to download every cover again)
//
// Sources, first match wins:
// 1. The entry's "coverUrl" in data/books.json, for fixing a wrong or missing cover.
// 2. Readwise, which has the Kindle edition's cover (needs READWISE_TOKEN; skipped
//    without one). Books tagged "private" in Readwise are left to Open Library.
// 3. Open Library, searched by title and first author.
// A book that already has a cover keeps it, unless its "coverUrl" has changed.

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import slugify from '../lib/slugify.js';
import { fetchExport, isPrivate, listMatcher } from './readwise.mjs';

const root = path.resolve(import.meta.dirname, '..');
const listFile = path.join(root, 'data', 'books.json');
const indexFile = path.join(root, 'data', 'covers.json');
const outDir = path.join(root, 'public', 'covers');
const WIDTH = 400;
const userAgent = 'benknight.me reading list cover sync';

const refetchAll = process.argv.includes('--all');
const { books } = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, 'utf8')) : {};

// A re-read book appears more than once but shares one slug and one cover.
const bySlug = new Map();
for (const book of books) {
  const slug = slugify(book.title);
  const seen = bySlug.get(slug);
  if (!seen) bySlug.set(slug, { ...book });
  else if (!seen.coverUrl && book.coverUrl) seen.coverUrl = book.coverUrl;
}

const readwiseCovers = new Map();
if (process.env.READWISE_TOKEN) {
  const slugFor = listMatcher(books);
  for (const rw of await fetchExport(process.env.READWISE_TOKEN)) {
    if (rw.category !== 'books' || rw.is_deleted || isPrivate(rw.book_tags)) continue;
    const slug = slugFor(rw);
    const url = rw.cover_image_url;
    // Books without a real cover get a generic Readwise icon.
    if (!slug || !url || readwiseCovers.has(slug) || /readwise/i.test(new URL(url).host))
      continue;
    readwiseCovers.set(slug, url);
  }
} else {
  console.log('No READWISE_TOKEN, so covers come from Open Library only.');
}

async function openLibraryCover(book) {
  const title = book.title.replace(/\([^)]*\)/g, '').split(':')[0].trim();
  const author = book.author?.split(/,| and | & | et al/)[0].trim();
  const searches = [{ title, ...(author && { author }) }];
  if (author) searches.push({ q: `${title} ${author}` });
  for (const params of searches) {
    const url = new URL('https://openlibrary.org/search.json');
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    // A work's own cover can be any translation, so ask for its best English edition too.
    url.searchParams.set('lang', 'en');
    // Open Library returns no editions unless the work's key is among the fields.
    url.searchParams.set('fields', 'key,cover_i,editions,editions.cover_i,editions.language');
    url.searchParams.set('limit', '5');
    const res = await fetch(url, { headers: { 'User-Agent': userAgent } });
    if (!res.ok) throw new Error(`Open Library search failed: ${res.status}`);
    for (const doc of (await res.json()).docs) {
      const edition = doc.editions?.docs?.[0];
      const english = edition?.cover_i && edition.language?.includes('eng');
      const id = english ? edition.cover_i : doc.cover_i;
      if (id) return `https://covers.openlibrary.org/b/id/${id}-L.jpg`;
    }
  }
  return null;
}

// Downloads and resizes a cover. Returns its size, or null when the URL has no usable image.
async function saveCover(url, file) {
  const res = await fetch(url, { headers: { 'User-Agent': userAgent } });
  if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) return null;
  const image = sharp(Buffer.from(await res.arrayBuffer()));
  const { width } = await image.metadata();
  if (!width || width < 100) return null; // a placeholder, not a cover
  const info = await image
    .resize({ width: WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(file);
  return { width: info.width, height: info.height };
}

fs.mkdirSync(outDir, { recursive: true });
const fetched = [];
const missing = [];
for (const [slug, book] of bySlug) {
  const file = path.join(outDir, `${slug}.jpg`);
  const current = index[slug];
  const stale = book.coverUrl && current?.url !== book.coverUrl;
  if (current && fs.existsSync(file) && !stale && !refetchAll) continue;

  const candidates = [
    ['coverUrl', book.coverUrl],
    ['Readwise', readwiseCovers.get(slug)],
    ['Open Library', null], // looked up only if the others fail
  ];
  let saved = null;
  for (const [source, known] of candidates) {
    const url = source === 'Open Library' ? await openLibraryCover(book) : known;
    if (!url) continue;
    const size = await saveCover(url, file);
    if (size) {
      saved = { url, ...size };
      fetched.push(`  ${source.padEnd(12)}  ${slug}`);
      break;
    }
  }
  if (saved) index[slug] = saved;
  else {
    delete index[slug];
    fs.rmSync(file, { force: true });
    missing.push(`  ${book.title}${book.author ? ` by ${book.author}` : ''}`);
  }
}

// Drop covers of books that left the list.
for (const slug of Object.keys(index)) if (!bySlug.has(slug)) delete index[slug];
for (const name of fs.readdirSync(outDir)) {
  if (name.endsWith('.jpg') && !(name.slice(0, -4) in index))
    fs.rmSync(path.join(outDir, name));
}

const sorted = Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(indexFile, JSON.stringify(sorted, null, 2) + '\n');

console.log(`${Object.keys(sorted).length} of ${bySlug.size} books have a cover.`);
if (fetched.length) console.log(`Downloaded ${fetched.length}:\n${fetched.join('\n')}`);
if (missing.length) {
  console.log(`No cover found for ${missing.length}:\n${missing.join('\n')}`);
  console.log('Add a "coverUrl" to those entries in data/books.json and rerun.');
}
