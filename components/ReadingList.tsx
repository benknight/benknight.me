import Link from 'next/link';
import React from 'react';
import { Book, books, bookSlug, highlightCount } from '../lib/books';
import BookCover from './BookCover';

// The parenthetical after the author, e.g. "How much I recommend it: 8/10 – review".
function details(book: Book): string | null {
  const label = [
    book.reread && 're-read',
    book.status === 'abandoned' && "Didn't finish",
    book.rating != null && `How much I recommend it: ${book.rating}/10`,
  ]
    .filter(Boolean)
    .join(', ');
  if (!label) return book.review || null;
  if (!book.review) return label;
  return `${label}${book.rating != null ? ' – ' : ', '}${book.review}`;
}

function BookItem({ book }: { book: Book }) {
  const text = details(book);
  const count = highlightCount(book);
  const href = `/reading/${bookSlug(book)}`;
  const cover = <BookCover book={book} width={48} className="mt-1.5" />;
  return (
    <li className="flex gap-4 items-start pl-0 my-6">
      <div className="shrink-0">
        {count > 0 ? (
          // The highlights link below says the same thing, so keep this one out of tab order.
          <Link href={href} tabIndex={-1} aria-hidden>
            {cover}
          </Link>
        ) : (
          cover
        )}
      </div>
      <div className="min-w-0">
        <em>
          <strong>{book.title}</strong>
        </em>
        {book.author && <> by {book.author}</>}
        {text && <> ({text})</>}
        {count > 0 && (
          <>
            {' '}
            <Link href={href} className="whitespace-nowrap">
              {count} {count === 1 ? 'highlight' : 'highlights'} →
            </Link>
          </>
        )}
      </div>
    </li>
  );
}

function BookList({ books }: { books: Book[] }) {
  return (
    <ul className="list-none pl-0">
      {books.map((book, i) => (
        <BookItem key={`${book.title}-${i}`} book={book} />
      ))}
    </ul>
  );
}

export default function ReadingList() {
  const current = books.filter(book => book.status === 'reading');
  const groups: { year: number | null; books: Book[] }[] = [];
  for (const book of books) {
    if (book.status === 'reading') continue;
    const year = book.year ?? null;
    let group = groups.find(g => g.year === year);
    if (!group) groups.push((group = { year, books: [] }));
    group.books.push(book);
  }
  groups.sort((a, b) => (b.year ?? -Infinity) - (a.year ?? -Infinity));

  return (
    <>
      {current.length > 0 && (
        <>
          <h3>What I'm reading now</h3>
          <BookList books={current} />
          <hr />
        </>
      )}
      {groups.map(group => (
        <React.Fragment key={group.year ?? 'earlier'}>
          <h3>{group.year ?? 'Long, long ago…'}</h3>
          <BookList books={group.books} />
        </React.Fragment>
      ))}
    </>
  );
}
