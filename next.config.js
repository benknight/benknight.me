const withMDX = require('@next/mdx')({
  extension: /\.mdx?$/,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  i18n: {
    locales: ['en'],
    defaultLocale: 'en',
  },
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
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
