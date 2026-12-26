import { GetStaticProps } from 'next';
import Link from 'next/link';
import BookCover from '../../components/BookCover';
import HighlightQuote from '../../components/HighlightQuote';
import Layout from '../../components/Layout';
import { Book, books, bookSlug, highlightCount } from '../../lib/books';
import { Highlight, readHighlights } from '../../lib/highlights';

interface Props {
  groups: { book: Book; highlights: Highlight[] }[];
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const groups: Props['groups'] = [];
  const seen = new Set<string>();
  // Same order as the reading list: newest first. A re-read book is listed once.
  for (const book of books) {
    const slug = bookSlug(book);
    if (seen.has(slug) || !highlightCount(book)) continue;
    seen.add(slug);
    const highlights = readHighlights(slug).filter(highlight => highlight.favorite);
    if (highlights.length) groups.push({ book, highlights });
  }
  return { props: { groups } };
};

export default function FavoriteHighlights({ groups }: Props) {
  return (
    <Layout meta={{ title: 'Favorite Highlights' }}>
      <p className="text-center">
        <Link href="/reading">← Reading list</Link>
      </p>
      {groups.map(({ book, highlights }) => (
        <section key={bookSlug(book)} className="mt-12">
          <div className="flex items-center gap-4">
            <BookCover book={book} width={48} className="shrink-0" />
            <div className="min-w-0">
              <h2 className="m-0 text-xl">
                <Link href={`/reading/${bookSlug(book)}`}>{book.title}</Link>
              </h2>
              {book.author && <div className="text-lg">by {book.author}</div>}
            </div>
          </div>
          {highlights.map(highlight => (
            <HighlightQuote key={highlight.id} highlight={highlight} />
          ))}
        </section>
      ))}
    </Layout>
  );
}
