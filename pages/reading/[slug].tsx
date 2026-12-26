import { GetStaticPaths, GetStaticProps } from 'next';
import Link from 'next/link';
import BookCover from '../../components/BookCover';
import BookMeta from '../../components/BookMeta';
import HighlightQuote from '../../components/HighlightQuote';
import Layout from '../../components/Layout';
import { Book, books, bookSlug, highlightCount } from '../../lib/books';
import { Highlight, readHighlights } from '../../lib/highlights';

interface Props {
  book: Book;
  highlights: Highlight[];
}

export const getStaticPaths: GetStaticPaths = async () => {
  const slugs = new Set(books.filter(book => highlightCount(book) > 0).map(bookSlug));
  return { paths: Array.from(slugs, slug => ({ params: { slug } })), fallback: false };
};

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = params.slug as string;
  // The list is newest first, so a re-read book shows its latest entry.
  const book = books.find(b => bookSlug(b) === slug);
  return { props: { book, highlights: readHighlights(slug) } };
};

export default function BookHighlights({ book, highlights }: Props) {
  return (
    <Layout meta={{ title: book.title }}>
      <p className="text-center">
        {book.author && <>by {book.author}</>}
        <BookMeta book={book} className="mt-1" />
      </p>
      <BookCover book={book} width={176} className="mx-auto my-8 shadow-lg" />
      {book.review && (
        <p>
          <b>Notes:</b> {book.review}
        </p>
      )}
      <h2>Highlights</h2>
      {highlights.map(highlight => (
        <HighlightQuote key={highlight.id} highlight={highlight} />
      ))}
      <p>
        <Link href="/reading">← Reading list</Link>
      </p>
    </Layout>
  );
}
