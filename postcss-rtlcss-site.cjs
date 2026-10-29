// postcss-rtlcss for the public site only. The site's stylesheets are written for RTL and get
// mirrored LTR copies; the dashboard (src/app/dashboard, src/dashboard) uses plain Tailwind
// utilities and must not be flipped, so its files are skipped, as are stylesheets imported from
// packages (node_modules), which are written left-to-right.
const rtlcss = require('postcss-rtlcss');

const SKIPPED_FILE = /[\\/](app[\\/]dashboard|src[\\/]dashboard|node_modules)[\\/]/;

module.exports = (options = {}) => {
  const plugin = rtlcss(options);
  return {
    postcssPlugin: 'postcss-rtlcss-site',
    Once(root, helpers) {
      const file = root.source?.input?.file || '';
      if (SKIPPED_FILE.test(file)) return;
      return plugin.Once(root, helpers);
    },
  };
};
module.exports.postcss = true;
