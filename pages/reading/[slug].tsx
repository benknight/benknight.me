import fs from 'fs';
import path from 'path';
import { GetStaticPaths, GetStaticProps } from 'next';
import Link from 'next/link';
import BookCover from '../../components/BookCover';
import Layout from '../../components/Layout';
import { Book, books, bookSlug, highlightCount } from '../../lib/books';

interface Highlight {
  id: number;
  text: string;
  location: number | null;
  highlightedAt: string | null;
}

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
  const file = path.join(process.cwd(), 'data', 'highlights', `${slug}.json`);
  const { highlights } = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { props: { book, highlights } };
};

export default function BookHighlights({ book, highlights }: Props) {
  return (
    <Layout meta={{ title: book.title }}>
      {book.author && <p className="text-center">by {book.author}</p>}
      <BookCover book={book} width={176} className="mx-auto my-8 shadow-lg" />
      {book.rating != null && (
        <p>
          <b>How much I recommend it:</b> {book.rating}/10
        </p>
      )}
      {book.review && (
        <p>
          <b>Notes:</b> {book.review}
        </p>
      )}
      <h2>Highlights</h2>
      {highlights.map(highlight => (
        <figure key={highlight.id}>
          <blockquote>
            {highlight.text.split(/\n+/).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </blockquote>
        </figure>
      ))}
      <p>
        <Link href="/reading">← Reading list</Link>
      </p>
    </Layout>
  );
}
