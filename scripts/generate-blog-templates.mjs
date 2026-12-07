import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createBlogDocxTemplate, createBlogPdfGuide } from '../src/lib/blog-template-documents.js';

const output = resolve(process.argv[2] || 'public/templates');
await mkdir(output, { recursive: true });
await writeFile(resolve(output, 'MTBOSS_Blog_Content_Template.docx'), await createBlogDocxTemplate());
await writeFile(resolve(output, 'MTBOSS_Blog_Content_Guide.pdf'), await createBlogPdfGuide());
console.log(`Generated blog templates in ${output}`);
