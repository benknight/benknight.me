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
