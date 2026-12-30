import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createCurrentContentDocument } from '../src/lib/seo-current-document.js';
import { parseEditorialFile } from '../src/lib/seo-editorial-parser.js';
import { contentFromHardcodedTree } from '../src/lib/seo-hardcoded-content.js';

test('current-content DOCX round trip preserves formatting, references and FAQ order',async()=>{
  const page={id:13543,slug:'selected-page',title:'Selected page',focusKeyword:'Test keyword',metaTitle:'DO NOT EXPORT',
    contentSections:[{heading:'First section',headingLevel:2,html:'<p>Paragraph <strong>bold</strong> <em>italic</em> <a href="/service">link</a></p><h3>Subheading</h3><ul><li>Bullet</li></ul><ol><li>First</li><li>Second</li></ol><table><tr><th>Item</th><th>Cost</th></tr><tr><td>Test</td><td>100</td></tr></table>'}],
    faqs:[{question:'Question one?',answerHtml:'<p>Answer <strong>one</strong></p>'},{question:'Question two?',answerHtml:'<p>Answer two</p>'}]};
  const bytes=await createCurrentContentDocument(page);
  const parsed=await parseEditorialFile({filename:'current.docx',bytes});
  assert.equal(parsed.reference['page id'],'13543');
  assert.equal(parsed.reference['public path'],'/selected-page');
  assert.equal(parsed.data.contentSections.length,1);
  for(const tag of ['h3','strong','em','a','ul','ol','table']) assert.match(parsed.data.contentSections[0].html,new RegExp('<'+tag+'[ >]'));
  assert.deepEqual(parsed.data.faqs.map(f=>f.question),page.faqs.map(f=>f.question));
  assert.doesNotMatch(JSON.stringify(parsed),/DO NOT EXPORT/);
});

test('real hardcoded hotel page exports its article and FAQs without the enquiry form',async()=>{
  const require=createRequire(import.meta.url);
  const swc=require('next/dist/build/swc');await swc.loadBindings();
  const source=readFileSync(new URL('../src/app/(moradabad_keywords)/interior-designer-for-hotel-moradabad/Content.jsx',import.meta.url),'utf8');
  const compiled=await swc.transform(source,{jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
  const exports={};
  new Function('require','exports',compiled.code)(name=>name.includes('LandingEnquiry')?{default:()=>null}:require(name),exports);
  const content=contentFromHardcodedTree(exports.default());
  assert.ok(content.contentSections.length>0);
  assert.ok(content.faqs.length>0);
  assert.match(JSON.stringify(content),/Hotel|hotel/);
  assert.doesNotMatch(JSON.stringify(content),/LandingEnquiry/);
  const parsed=await parseEditorialFile({filename:'hotel.docx',bytes:await createCurrentContentDocument({id:1,slug:'hotel',title:'Hotel',...content})});
  assert.equal(parsed.data.faqs.length,content.faqs.length);
  assert.equal(parsed.data.contentSections.length,content.contentSections.length);
});
