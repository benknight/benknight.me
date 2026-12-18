import Link from 'next/link';
import React from 'react';
import { Book, bookSlug, finishedMonth, highlightCount } from '../lib/books';

/**
 * The short muted line under a book's title, e.g.
 * "Recommend it: 8/10. Date read: November 2026. 12 highlights →". A span, so it can sit inside a <p>.
 */
export default function BookMeta({
  book,
  linkHighlights = false,
  className = '',
}: {
  book: Book;
  linkHighlights?: boolean;
  className?: string;
}) {
  const count = linkHighlights ? highlightCount(book) : 0;
  const parts: React.ReactNode[] = [];
  if (book.reread) parts.push('Re-read.');
  if (book.status === 'abandoned') parts.push("Didn't finish.");
  if (book.rating != null)
    parts.push(
      <>
        Recommend it: <b>{book.rating}</b>/10.
      </>,
    );
  if (book.finished)
    parts.push(
      <>
        Date read: <time dateTime={book.finished}>{finishedMonth(book)}</time>.
      </>,
    );
  if (count > 0)
    parts.push(
      <Link href={`/reading/${bookSlug(book)}`} className="whitespace-nowrap">
        {count} {count === 1 ? 'highlight' : 'highlights'} →
      </Link>,
    );
  if (!parts.length) return null;
  return (
    <span className={`block text-base text-stone-500 dark:text-stone-400 ${className}`}>
      {parts.map((part, i) => (
        // Wrap only between parts, so a part like "Date read: November 2026." stays on one line.
        <React.Fragment key={i}>
          {i > 0 && ' '}
          <span className="whitespace-nowrap">{part}</span>
        </React.Fragment>
      ))}
    </span>
  );
}
