import data from '../data/books.json';
import coverIndex from '../data/covers.json';
import highlightIndex from '../data/highlights/index.json';
import slugify from './slugify';

export type BookStatus = 'reading' | 'finished' | 'abandoned';

export interface Book {
  title: string;
  author?: string;
  /** Year finished or abandoned. Omitted while reading; null means "Long, long ago". */
  year?: number | null;
  /** When it was finished or abandoned: "YYYY-MM-DD", or "YYYY-MM" when only the month is known. */
  finished?: string;
  status: BookStatus;
  /** How much I recommend it, out of 10. */
  rating?: number;
  /** Plain text, not Markdown. */
  review?: string;
  reread?: boolean;
  /** Pins this entry to a Readwise book when title matching fails. */
  readwiseId?: number;
  /** Image to use as the cover when the one found automatically is wrong. */
  coverUrl?: string;
}

export interface Cover {
  src: string;
  width: number;
  height: number;
}

export const books = data.books as Book[];

// Catch a bad date or a date that disagrees with the entry's year at build time.
for (const book of books) {
  if (book.finished === undefined) continue;
  if (!/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(book.finished))
    throw new Error(
      `${book.title}: "finished" must be YYYY-MM or YYYY-MM-DD, got ${book.finished}`,
    );
  if (Number(book.finished.slice(0, 4)) !== book.year)
    throw new Error(
      `${book.title}: finished ${book.finished} is not in its year, ${book.year}`,
    );
}

export const lastUpdated: string = data.lastUpdated;

const highlightCounts: Record<string, number> = highlightIndex;
const covers: Record<string, { width: number; height: number }> = coverIndex;

export function bookSlug(book: Pick<Book, 'title'>): string {
  return slugify(book.title);
}

export function highlightCount(book: Pick<Book, 'title'>): number {
  return highlightCounts[bookSlug(book)] || 0;
}

/** The cover downloaded by `npm run sync:covers`, if there is one. */
export function bookCover(book: Pick<Book, 'title'>): Cover | null {
  const slug = bookSlug(book);
  const cover = covers[slug];
  return cover
    ? { src: `/covers/${slug}.jpg`, width: cover.width, height: cover.height }
    : null;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** A finish date as "November 2026", or null when the book has none. */
export function finishedMonth(book: Pick<Book, 'finished'>): string | null {
  if (!book.finished) return null;
  const [year, month] = book.finished.split('-').map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}
