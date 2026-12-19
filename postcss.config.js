const path = require('path');

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
    [path.join(__dirname, 'postcss-prose-layer.js')]: {},
  },
};
