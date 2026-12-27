const withMDX = require('@next/mdx')({
  extension: /\.mdx?$/,
  options: {
    // Turbopack only takes plugins by name, with options it can serialize.
    // Code blocks sit on a dark background in both color schemes, so one dark theme does.
    rehypePlugins: [['@shikijs/rehype', { theme: 'github-dark' }]],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  i18n: {
    locales: ['en'],
    defaultLocale: 'en',
  },
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  // The brokenh gallery is a static page in public/brokenh; it sets <base href="/brokenh/"> for its files.
  async rewrites() {
    return [
      { source: '/brokenh', destination: '/brokenh/index.html' },
      { source: '/brokenh/news', destination: '/brokenh/news.html' },
      // The AIM desktop is built the same way, in public/aimex.
      { source: '/aimex', destination: '/aimex/index.html' },
    ];
  },
  // The AIM desktop's first address, before it became /aimex.
  async redirects() {
    return [
      {
        source: '/aim-expressions/:path*',
        destination: '/aimex/:path*',
        permanent: true,
      },
    ];
  },
  // Without this, browsers check with the server for every gallery image on each visit.
  async headers() {
    const cache = value => [{ key: 'Cache-Control', value }];
    return [
      // The archived photos never change. Rebuilt layouts can, so they are kept for an hour.
      { source: '/brokenh/:dir(i|t)/:file*', headers: cache('public, max-age=31536000') },
      { source: '/brokenh/layouts/:file*', headers: cache('public, max-age=3600') },
      // Expression images and the old site's are named by their contents, so a changed image gets a new name.
      {
        source: '/aimex/:dir(x|site/img)/:file*',
        headers: cache('public, max-age=31536000, immutable'),
      },
      { source: '/aimex/:dir(ui|snd)/:file*', headers: cache('public, max-age=3600') },
    ];
  },
  images: {
    // pages/old.tsx asks for quality 90; Next 16 only serves qualities listed here.
    qualities: [75, 90],
  },
  turbopack: {
    rules: {
      // Import SVGs as React components (pages/old.tsx).
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
};

module.exports = withMDX(nextConfig);
