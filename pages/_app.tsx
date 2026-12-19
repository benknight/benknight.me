import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/router';
import '../style.css';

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
        <div className="max-w-2xl mx-auto px-3 lg:px-0 pt-4">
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
