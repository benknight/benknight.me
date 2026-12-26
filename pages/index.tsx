import moment from 'moment';
import { InferGetStaticPropsType } from 'next';
import Link from 'next/link';
import React from 'react';
import Head from 'next/head';

export async function getStaticProps() {
  const posts: Post[] = [
    'reading',
    'airbnb-tips',
    'bias',
    'maine',
    'saigon-roads',
    'sapiens',
    'timeline',
    'favorite-albums',
    'watch',
    'website-2001',
  ].map(slug => {
    const meta: Record<string, string> = require(`./${slug}.mdx`).meta;
    return {
      id: slug,
      slug,
      date: meta.lastUpdated || meta.postDate || null,
      title: meta.title,
    };
  });
  // Links outside the MDX posts: a static page in public/brokenh.
  posts.push({
    id: 'brokenh',
    href: '/brokenh',
    date: 'December 19, 2026',
    title: 'That time I ran a Papa Roach fan website when I was 13',
  });
  // Another static page, in public/aimex.
  posts.push({
    id: 'aimex',
    href: '/aimex',
    date: 'December 26, 2026',
    title:
      'My weed-inspired AIM theme empire, a million downloads, and a George Foreman Grill',
  });
  // An app hosted separately on a subdomain.
  posts.push({
    id: 'proteindelivery',
    href: 'https://proteindelivery.benknight.me',
    date: 'December 16, 2026',
    title: 'High-protein Grab meals in Saigon',
  });
  // A separate site, dated by when its repo (benknight/louiesnewyork) went live on the domain.
  posts.push({
    id: 'louiesnewyork',
    href: 'https://louiesnewyork.com',
    date: 'May 13, 2018',
    title: 'Database of filming locations for the TV series Louie',
  });
  // Dated by the first commits on its gh-pages branch (benknight/hue-harmony).
  posts.push({
    id: 'hue-harmony',
    href: 'https://benknight.github.io/hue-harmony/',
    date: 'September 29, 2015',
    title: "An app for setting Philips Hue lights based on an artist's color wheel",
  });
  // The date is an estimate: when the site's original store photos were prepared for the web.
  posts.push({
    id: 'levinskys',
    href: 'https://levinskys.com',
    date: 'November 13, 2009',
    title: 'The first website I was ever paid to build',
  });
  // Dated by when its repo first had a download link and was readied for release.
  posts.push({
    id: 'hue-alfred-workflow',
    href: 'https://github.com/benknight/hue-alfred-workflow',
    date: 'June 23, 2013',
    title: 'An Alfred workflow for controlling Philips Hue lights',
  });
  // Dated by when the rebuilt site's repo switched to its live config.
  posts.push({
    id: 'vietnamcoracle',
    href: 'https://www.vietnamcoracle.com',
    date: 'August 21, 2021',
    title: 'I redesigned and rebuilt this Vietnam travel blog',
  });
  return {
    props: {
      posts: posts.sort((a, b) => {
        const aDate = new Date(a.date);
        const bDate = new Date(b.date);
        if (aDate && bDate) {
          return bDate.getTime() - aDate.getTime();
        }
        return 0;
      }),
    },
  };
}

export default function Posts({ posts }: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <>
      <Head>
        <title>benknight.me</title>
        <link rel="canonical" href="https://benknight.me/" />
      </Head>
      <div className="px-3 py-6 max-w-xl m-auto prose dark:prose-invert text-balance">
        {posts.map(post => (
          <div className="mb-4" key={post.id}>
            {post.href ? (
              <a
                href={post.href}
                className="block p-4 group no-underline text-center text-black/60 dark:text-white/60">
                <h3 className="inline m-0 underline underline-offset-2 text-xl text-inherit">
                  <b>{post.title}</b>
                </h3>
                <small className="block font-light no-underline">
                  {post.date && moment(post.date).format('LL')}
                </small>
              </a>
            ) : (
              <Link
                href={`/${post.slug}`}
                className="block p-4 group no-underline text-center text-black/60 dark:text-white/60">
                <h3 className="inline m-0 underline underline-offset-2 text-xl text-inherit">
                  <b>{post.title}</b>
                </h3>
                <small className="block font-light no-underline">
                  {post.date && moment(post.date).format('LL')}
                </small>
              </Link>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
