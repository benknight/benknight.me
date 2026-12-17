import Image from 'next/image';
import Link from 'next/link';
import avatar from '../public/portrait-alt.jpg';

export default function Colophon() {
  return (
    <div className="lg:max-w-2xl flex items-center justify-center bg-stone-100 dark:bg-black dark:bg-opacity-50 p-4 mx-auto lg:my-4 lg:rounded-xl">
      <Link
        href="/"
        className="block shrink-0 relative w-16 h-16 sm:w-20 sm:h-20"
        rel="author">
        <Image
          alt="Portrait of Benjamin Knight"
          className="rounded-full"
          src={avatar}
          width={160}
          height={160}
        />
      </Link>
      <p className="max-w-lg ml-6 text-xs sm:text-base md:text-lg grow-0 text-black/60 dark:text-white/60">
        I’m{' '}
        <Link href="/" rel="author" className="underline">
          <b>Ben Knight</b>
        </Link>
        . I'm an independent software engineer, a native{' '}
        <Link href="/maine" rel="author" className="underline">
          <b>Mainer</b>
        </Link>
        , currently living in Vietnam.
      </p>
    </div>
  );
}
