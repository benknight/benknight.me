import Link from 'next/link';
import React from 'react';
import { Book, books, bookSlug, highlightCount } from '../lib/books';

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

function BookItem({ book, loose }: { book: Book; loose: boolean }) {
  const text = details(book);
  const count = highlightCount(book);
  const content = (
    <>
      <em>
        <strong>{book.title}</strong>
      </em>
      {book.author && <> by {book.author}</>}
      {text && <> ({text})</>}
      {count > 0 && (
        <>
          {' '}
          <Link href={`/reading/${bookSlug(book)}`} className="whitespace-nowrap">
            {count} {count === 1 ? 'highlight' : 'highlights'} →
          </Link>
        </>
      )}
    </>
  );
  return <li>{loose ? <p>{content}</p> : content}</li>;
}

function BookList({ books }: { books: Book[] }) {
  // Space items apart when any of them has a written review, like a loose Markdown list.
  const loose = books.some(book => book.review);
  return (
    <ul>
      {books.map((book, i) => (
        <BookItem key={`${book.title}-${i}`} book={book} loose={loose} />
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
