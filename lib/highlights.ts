import fs from 'fs';
import path from 'path';

export interface Highlight {
  id: number;
  text: string;
  location: number | null;
  highlightedAt: string | null;
  /** Marked as a favorite in Readwise. */
  favorite?: boolean;
}

/** A book's synced highlights. Reads from disk, so only call it from getStaticProps. */
export function readHighlights(slug: string): Highlight[] {
  const file = path.join(process.cwd(), 'data', 'highlights', `${slug}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8')).highlights;
}
