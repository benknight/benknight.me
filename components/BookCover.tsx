import Image from 'next/image';
import { Book, bookCover } from '../lib/books';

interface Props {
  book: Pick<Book, 'title'>;
  /** Display width in pixels; the height follows the cover's shape. */
  width: number;
  className?: string;
}

// Decorative, since the title is always next to it. A book without a cover yet gets a
// blank of the same size, so the list stays aligned.
export default function BookCover({ book, width, className = '' }: Props) {
  const cover = bookCover(book);
  const shape = `m-0 rounded-sm ring-1 ring-black/10 dark:ring-white/10 ${className}`;
  if (!cover) {
    return (
      <span
        className={`block bg-stone-200 dark:bg-stone-700 ${shape}`}
        style={{ width, aspectRatio: '2 / 3' }}
      />
    );
  }
  return (
    <Image
      src={cover.src}
      width={cover.width}
      height={cover.height}
      sizes={`${width}px`}
      alt=""
      className={`block h-auto ${shape}`}
      style={{ width }}
    />
  );
}
