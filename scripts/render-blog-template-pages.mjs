import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PDFParse } from 'pdf-parse';

const input = resolve(process.argv[2] || 'public/templates/MTBOSS_Blog_Content_Guide.pdf');
const output = resolve(process.argv[3] || 'tmp/blog-template-pages');
await mkdir(output, { recursive: true });
const parser = new PDFParse({ data: new Uint8Array(await readFile(input)) });
const rendered = await parser.getScreenshot({ scale: 1.5 });
for (const page of rendered.pages) await writeFile(resolve(output, `page-${page.pageNumber}.png`), page.data);
await parser.destroy();
console.log(`Rendered ${rendered.pages.length} page(s) to ${output}`);
