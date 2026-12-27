import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/router';
import '../style.css';

/** Pages whose Layout is `wide`, so the link back lines up with them. */
const widePages = ['/websites'];

export default function App({ Component, pageProps }) {
  const { pathname } = useRouter();
  return (
    <>
      <Script
        data-goatcounter="https://benknight.goatcounter.com/count"
        async
        src="//gc.zgo.at/count.js"
      />
      {pathname !== '/' && (
        <div
          className={`pt-4 ${
            widePages.includes(pathname)
              ? 'px-3 sm:px-6'
              : 'max-w-2xl mx-auto px-3 lg:px-0'
          }`}>
          <Link
            href="/"
            className="text-sm text-black/60 dark:text-white/60 no-underline hover:text-black dark:hover:text-white">
            &#8592; benknight.me
          </Link>
        </div>
      )}
      <Component {...pageProps} />
    </>
  );
}
