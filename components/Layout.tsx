import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import moment from 'moment';

interface Props {
  children: React.ReactNode;
  proseClassName?: string;
  meta: Record<string, string>;
  showTitle?: boolean;
  /** Span the window instead of a narrow column. Add the page to `widePages` in pages/_app.tsx too. */
  wide?: boolean;
}

export default function Layout({
  children,
  proseClassName = 'prose lg:prose-lg',
  meta,
  showTitle = true,
  wide = false,
}: Props) {
  const path = useRouter().asPath.split(/[?#]/)[0];
  const date = meta.lastUpdated || meta.postDate;
  const dateFormatted = date && moment(date).format('LL');
  return (
    <>
      <Head>
        <title>{meta.title}</title>
        <meta key="og:title" property="og:title" content={meta.title} />
        <meta key="og:type" property="og:type" content="article" />
        <meta key="og:url" property="og:url" content={`https://benknight.me${path}`} />
        {meta.description && (
          <meta key="description" name="description" content={meta.description} />
        )}
        {meta.description && (
          <meta
            key="og:description"
            property="og:description"
            content={meta.description}
          />
        )}
        {meta.image && (
          <meta
            key="og:image"
            property="og:image"
            content={`https://benknight.me${meta.image}`}
          />
        )}
        {meta.image && (
          <meta key="og:image:width" property="og:image:width" content="1200" />
        )}
        {meta.image && (
          <meta key="og:image:height" property="og:image:height" content="630" />
        )}
        {meta.image && (
          <meta key="og:image:alt" property="og:image:alt" content={meta.imageAlt} />
        )}
        <meta
          key="twitter:card"
          name="twitter:card"
          content={meta.image ? 'summary_large_image' : 'summary'}
        />
      </Head>
      <article
        className={`${proseClassName} prose-stone prose-h1:mb-0 prose-hr:my-8 dark:prose-invert py-12 ${
          wide ? 'max-w-none px-3 sm:px-6' : 'px-3 lg:px-0 mx-auto max-w-2xl'
        }`}>
        {showTitle && (
          <div className="text-center">
            <h1>{meta.title}</h1>
            {meta.lastUpdated ? (
              <p className="mt-3">
                <i>Last updated {dateFormatted}</i>
              </p>
            ) : meta.postDate ? (
              <p className="mt-3">
                <i>Posted on {dateFormatted}</i>
              </p>
            ) : null}
          </div>
        )}
        {children}
      </article>
    </>
  );
}
