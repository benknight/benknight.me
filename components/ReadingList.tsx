import Link from 'next/link';
import React from 'react';
import { Book, books, bookSlug, highlightCount } from '../lib/books';
import BookCover from './BookCover';
import BookMeta from './BookMeta';

function BookItem({ book }: { book: Book }) {
  const count = highlightCount(book);
  const cover = <BookCover book={book} width={48} />;
  // The text column stretches to the row's height, so text shorter than the cover is
  // centred beside it while a long review simply runs down from the top.
  return (
    <li className="flex gap-4 pl-0 my-5">
      <div className="shrink-0 self-start">
        {count > 0 ? (
          // The highlights link below says the same thing, so keep this one out of tab order.
          <Link href={`/reading/${bookSlug(book)}`} tabIndex={-1} aria-hidden>
            {cover}
          </Link>
        ) : (
          cover
        )}
      </div>
      <div className="min-w-0 flex-1 flex flex-col justify-center">
        <div className="text-xl">
          <em>
            <strong>{book.title}</strong>
          </em>
          {book.author && <> – by {book.author}</>}
        </div>
        <BookMeta book={book} linkHighlights className="mt-0.5" />
        {book.review && <div className="mt-1 text-lg">{book.review}</div>}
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
