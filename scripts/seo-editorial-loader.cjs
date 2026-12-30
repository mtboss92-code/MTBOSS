// The keyword routes have hundreds of independently maintained JSX templates.
// Add the same server boundary around their page exports in both Next bundlers.
const path = require('node:path');
module.exports = function editorialPageLoader(source) {
  if (!/[\\/]\([^/\\]+_keywords\)[\\/]/.test(this.resourcePath) ||
      !/import Content from ['"]\.\/[Cc]ontent['"]/.test(source) ||
      !source.includes('export default function Page()')) return source;
  const route = '/' + path.basename(path.dirname(this.resourcePath));
  return source.replace('export default function Page()', 'function Page()') +
    '\nimport { renderKeywordPage } from "@/app/components/seo-pages/KeywordEditorial";\n' +
    'export default function KeywordPage(props) { return renderKeywordPage(' +
    JSON.stringify(route) + ', Page(), Content, props?.editorialPreview); }\n';
};
