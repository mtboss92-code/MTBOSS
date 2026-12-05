import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  SEO_PAGE_SAMPLE_DOCX_FILENAME,
  SEO_PAGE_SAMPLE_TXT_FILENAME,
  SEO_PAGE_TEMPLATE_FILENAME,
  createSeoPageDocxTemplate,
  createSeoPageSampleTxt,
} from '../src/lib/seo-page-template-documents.js';

const outDir = path.resolve(process.cwd(), process.argv[2] || 'public/templates');
mkdirSync(outDir, { recursive: true });

const template = await createSeoPageDocxTemplate();
const sampleDocx = await createSeoPageDocxTemplate({ sample: true });
writeFileSync(path.join(outDir, SEO_PAGE_TEMPLATE_FILENAME), template);
writeFileSync(path.join(outDir, SEO_PAGE_SAMPLE_DOCX_FILENAME), sampleDocx);
writeFileSync(path.join(outDir, SEO_PAGE_SAMPLE_TXT_FILENAME), createSeoPageSampleTxt(), 'utf8');
console.log(`Wrote templates to ${outDir}`);
