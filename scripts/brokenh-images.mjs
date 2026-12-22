// Makes the light images the Broken Home gallery shows (public/brokenh):
//   t/<name>.webp                small versions of the photos in i/, for the grids
//   layouts/<name>-<width>.webp  the rebuilt layouts at several widths
// The files in i/ and the layout JPEGs are the originals and are never changed.
// Records each small version in data.json as `t`. Run with: npm run brokenh:images

import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const DIR = 'public/brokenh';
const THUMB = 480;
const LAYOUT_WIDTHS = [800, 1200]; // Plus each layout's full width.

const dataFile = path.join(DIR, 'data.json');
const data = JSON.parse(await readFile(dataFile, 'utf8'));

await rm(path.join(DIR, 't'), { recursive: true, force: true });
await mkdir(path.join(DIR, 't'));

async function thumb(item) {
  delete item.t;
  // Packed images (`pk`) are tiny and have no file; animated ones keep moving in the grid.
  if (item.k !== 'img' || item.s === 'design' || item.pk != null || item.fr > 1) return;
  const file = path.join(DIR, item.f);
  const small = await sharp(file)
    .resize(THUMB, THUMB, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 72 })
    .toBuffer();
  // Not worth a second download unless it is clearly lighter than the original.
  if (small.length > (await stat(file)).size * 0.75) return;
  item.t = `t/${path.parse(item.f).name}.webp`;
  await writeFile(path.join(DIR, item.t), small);
}

async function layout(name) {
  const file = path.join(DIR, 'layouts', `${name}.jpg`);
  const { width } = await sharp(file).metadata();
  await Promise.all(
    [...LAYOUT_WIDTHS, width].map(w =>
      sharp(file)
        .resize(w)
        .webp({ quality: 80 })
        .toFile(path.join(DIR, 'layouts', `${name}-${w}.webp`)),
    ),
  );
}

await Promise.all(data.map(thumb));
const layouts = (await readdir(path.join(DIR, 'layouts'))).filter(f =>
  f.endsWith('.jpg'),
);
await Promise.all(layouts.map(f => layout(path.parse(f).name)));
await writeFile(dataFile, JSON.stringify(data));
console.log(`${data.filter(i => i.t).length} small photos, ${layouts.length} layouts`);
