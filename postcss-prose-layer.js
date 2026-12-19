// Tailwind 4 puts @tailwindcss/typography's prose rules in the utilities layer,
// sorted among the utilities, and `important` marks them !important too. So
// prose spacing beats classes like pl-0, my-5 and m-0 used inside an article.
// Tailwind 3 kept prose in the components layer without !important, so any
// utility won. This moves every prose rule into the components layer and drops
// its !important, which restores that.
const isProse = selector =>
  /(^|[\s,])\.([\w-]+\\:)*prose(-[\w-]+)?([\s:,]|$)/.test(selector);

module.exports = () => ({
  postcssPlugin: 'prose-layer',
  OnceExit(root, { AtRule }) {
    let utilities;
    root.walkAtRules('layer', layer => {
      if (layer.params === 'utilities' && layer.nodes) utilities = layer;
    });
    if (!utilities) return;

    const components = new AtRule({ name: 'layer', params: 'components' });
    utilities.each(node => {
      if (node.type === 'rule' && isProse(node.selector)) {
        components.append(node.clone());
        node.remove();
      } else if (node.type === 'atrule' && node.nodes) {
        // Responsive variants such as lg:prose-lg sit inside @media.
        const prose = node.nodes.filter(n => n.type === 'rule' && isProse(n.selector));
        if (!prose.length) return;
        const wrapper = node.clone({ nodes: [] });
        prose.forEach(rule => {
          wrapper.append(rule.clone());
          rule.remove();
        });
        components.append(wrapper);
        if (!node.nodes.length) node.remove();
      }
    });
    components.walkDecls(decl => {
      decl.important = false;
    });
    if (components.nodes.length) utilities.before(components);
  },
});
module.exports.postcss = true;
