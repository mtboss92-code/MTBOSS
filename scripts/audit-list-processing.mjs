import fs from 'node:fs';
import path from 'node:path';

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
}
const files = walk('src').filter((file) => /\.(jsx?|tsx?)$/.test(file));
const rows = files.flatMap((file) => {
  const text = fs.readFileSync(file, 'utf8');
  const api = /[\\/]api[\\/].*route\./.test(file) && /export async function GET/.test(text);
  const client = /['"]use client['"]/.test(text);
  if (!api && !client) return [];
  const signals = [];
  if (api) {
    if (/LIMIT|pageParams|pagination|listSeoPages|listPublishedBlogs|getAdminOrders/.test(text)) signals.push('pagination/bounded-query signal');
    else signals.push('review list/detail/aggregate intent');
    if (/SELECT\s+(?:\w+\.)?\*/i.test(text)) signals.push('wide selection');
    if (/COUNT\(\*\) OVER/.test(text)) signals.push('review empty-page count');
  }
  if (client && /fetch\(|axios\./.test(text)) {
    if (/\.filter\(/.test(text)) signals.push('review client filter');
    if (/\.sort\(/.test(text)) signals.push('review client sort');
    if (/\.slice\(/.test(text)) signals.push('review slice (may be string/static)');
    if (!/AbortController|signal:/.test(text)) signals.push('review cancellation');
  }
  return signals.length ? [`| ${file.replaceAll('\\', '/')} | ${api ? 'API' : 'Client'} | ${signals.join('; ')} |`] : [];
});
fs.writeFileSync('docs/list-processing-inventory.md', `# MTBOSS list-processing inventory\n\nStatic audit of ${files.length} source files. Signals require semantic review; this is not a claim that every occurrence is a defect or has been optimized. Static configuration, form rows, detail endpoints and exports may legitimately differ from list APIs.\n\n| File | Type | Review signals |\n| --- | --- | --- |\n${rows.join('\n')}\n`);
console.log(`Inventoried ${rows.length} candidate files from ${files.length} source files.`);
