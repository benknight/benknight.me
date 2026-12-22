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
  // The guest guide in public/home-guide is built from a doc export by scripts/home-guide.mjs.
  async rewrites() {
    return [
      { source: '/brokenh', destination: '/brokenh/index.html' },
      { source: '/brokenh/news', destination: '/brokenh/news.html' },
      { source: '/home-guide', destination: '/home-guide/index.html' },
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
