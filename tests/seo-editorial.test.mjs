import test from 'node:test';
import assert from 'node:assert/strict';
import {parseEditorialFile} from '../src/lib/seo-editorial-parser.js';
import {mergeEditorial,contentPatch} from '../src/lib/seo-editorial.js';
import {createSeoPageSampleTxt,createSeoPageDocxTemplate} from '../src/lib/seo-page-template-documents.js';
import {Document,Packer,Paragraph,TextRun,HeadingLevel,Table,TableRow,TableCell} from 'docx';
test('existing template imports content and FAQs without metadata',async()=>{
 const result=await parseEditorialFile({filename:'sample.txt',bytes:Buffer.from(createSeoPageSampleTxt())});
 assert.deepEqual(Object.keys(result.data),['contentSections','faqs']);
 assert.equal(result.data.contentSections.length,2);assert.equal(result.data.faqs.length,2);
 assert.ok(!result.data.faqs[0].answerHtml.includes('Answer:'));
 const blank=await parseEditorialFile({filename:'template.docx',bytes:await createSeoPageDocxTemplate()});
 assert.equal(blank.data.contentSections.length,0);
});
test('Word styles, paragraphs, bold, lists and tables survive',async()=>{
 const doc=new Document({sections:[{children:[
 new Paragraph({text:'Services',heading:HeadingLevel.HEADING_2}),
 new Paragraph({children:[new TextRun({text:'Strong content',bold:true})]}),
 new Paragraph({text:'Detail',heading:HeadingLevel.HEADING_3}),
 new Paragraph({text:'List entry',bullet:{level:0}}),
 new Table({rows:[new TableRow({children:[new TableCell({children:[new Paragraph('Cost')]}),new TableCell({children:[new Paragraph('100')]})]})]}),
 ]}]});
 const {data}=await parseEditorialFile({filename:'content.docx',bytes:await Packer.toBuffer(doc)});
 assert.equal(data.contentSections[0].headingLevel,2);assert.equal(data.contentSections[1].headingLevel,3);
 assert.match(data.contentSections[0].html,/<strong>/);
 assert.match(data.contentSections[1].html,/<ul>/);assert.match(data.contentSections[1].html,/<table>/);
});
test('merge preserves layout, anchors and internal links and ignores protected fields',()=>{
 const original={title:'Protected',contentSections:[{id:'original',anchorId:'original',layout:'highlight',imageUrl:'/banner.jpg',html:'<p><a href="/services">Services</a></p>'}],faqs:[]};
 const result=mergeEditorial(original,{title:'Injected',slug:'changed',contentSections:[{heading:'New',html:'<p>New</p>',layout:'cards'}]});
 assert.equal(result.title,undefined);assert.equal(result.contentSections[0].layout,'highlight');
 assert.equal(result.contentSections[0].anchorId,'original');
 assert.match(result.contentSections[0].html,/href="\/services"/);
 assert.equal(original.title,'Protected');
});
test('HTML sanitation strips unsafe and design-changing markup',()=>{
 const p=contentPatch({faqs:[{question:'Safe?',answerHtml:'<script>alert(1)</script><p style="color:red" onclick="bad()">Yes<a href="javascript:bad()">link</a></p>'}]});
 assert.doesNotMatch(p.faqs[0].answerHtml,/script|style|onclick|javascript/);
});
test('invalid file rejected',async()=>{
 assert.equal((await parseEditorialFile({filename:'file.docx',bytes:Buffer.from('broken')})).ok,false);
});

test('section replacement follows headings across reorder and removes old section text',()=>{
 const original={contentSections:[
  {id:'a',heading:'A',html:'<p>Old A</p>',layout:'highlight',anchorId:'a'},
  {id:'b',heading:'B',html:'<p>Old B</p>',imageUrl:'/b.jpg',anchorId:'b'},
  {id:'c',heading:'C',html:'<p>Old C</p>',anchorId:'c'},
 ],faqs:[{question:'Original FAQ',answerHtml:'<p>Answer</p>'}]};
 const replaced=mergeEditorial(original,{contentSections:[{heading:'B',html:'<p>New B</p>'},{heading:'A',html:'<p>New A</p>'}]});
 assert.deepEqual(replaced.contentSections.map(s=>s.id),['b','a']);
 assert.equal(replaced.contentSections[0].imageUrl,'/b.jpg');
 assert.equal(replaced.contentSections[1].layout,'highlight');
 assert.equal(replaced.contentSections.length,2);
 assert.doesNotMatch(JSON.stringify(replaced),/Old A|Old B|Old C/);
 assert.equal(replaced.faqs,undefined);
});
test('draft and publish route write only editorial columns with revision checks',async()=>{
 const {readFileSync}=await import('node:fs');
 const source=readFileSync(new URL('../src/app/api/seo/pages/[id]/content-import/route.js',import.meta.url),'utf8').replace(/^import [^;]*;\r?\n/gm,'');
 const row={id:1,status:'PUBLISHED',slug:'test',created_by_staff:7,content_import_revision:0,content_import_live:null};
 const queries=[];
 const client={query:async(sql,args)=>{queries.push({sql,args});return {rows:sql.startsWith('SELECT *')?[row]:[]};},release(){}};
 const bindings={NextResponse:Response,revalidatePath:()=>{},pool:{connect:async()=>client},
 requireSeoStaff:async()=>({id:7,permissions:['seo.page.edit','seo.page.submit']}),
 ownsSeoPage:()=>true,canViewAllSeoPages:()=>false,
 rowToSeoPage:()=>({id:1,slug:'test',title:'Original',contentSections:[{heading:'Old',html:'<p>Old</p>'}],faqs:[]}),
 saveSeoPageVersion:async()=>{},mergeEditorial,seoAudit:async()=>{},ensureSeoEditorialSchema:async()=>{},originalHardcodedContent:async()=>({})};
 globalThis.__editorialTest=bindings;
 const route=await import('data:text/javascript;base64,'+Buffer.from('const {'+Object.keys(bindings).join(',')+'}=globalThis.__editorialTest;\n'+source).toString('base64'));
 delete globalThis.__editorialTest;
 const request=(action,revision=0)=>new Request('https://example.test',{method:'POST',body:JSON.stringify({action,revision,patch:{title:'Overwrite',contentSections:[{heading:'New',html:'<p>New</p>'}]}})});
 assert.equal((await route.POST(request('draft'),{params:{id:1}})).status,200);
 const draft=queries.find(q=>q.sql.startsWith('UPDATE'));assert.match(draft.sql,/content_import_draft/);assert.doesNotMatch(draft.sql,/content_sections_json|status =|meta_title/);
 queries.length=0;
 assert.equal((await route.POST(request('publish'),{params:{id:1}})).status,200);
 const publish=queries.find(q=>q.sql.startsWith('UPDATE'));assert.match(publish.sql,/content_import_previous/);assert.doesNotMatch(publish.sql,/meta_title|hero_json|slug=|status=/);
 assert.equal((await route.POST(request('publish',9),{params:{id:1}})).status,409);
 row.content_import_previous={contentSections:[{heading:'Old',html:'<p>Old</p>'}]};queries.length=0;
 assert.equal((await route.POST(request('rollback'),{params:{id:1}})).status,200);
 assert.match(queries.find(q=>q.sql.startsWith('UPDATE')).args[3],/Old/);
});
test('hardcoded renderer preserves original tree without overrides and replaces only selected article',async()=>{
 const {readFileSync}=await import('node:fs');
 const {createRequire}=await import('node:module');const require=createRequire(import.meta.url);
 const React=require('react'), swc=require('next/dist/build/swc');
 await swc.loadBindings();
 const source=readFileSync(new URL('../src/app/components/seo-pages/KeywordEditorial.jsx',import.meta.url),'utf8').replace(/^import [^;]*;\r?\n/gm,'');
 const transformed=await swc.transform(source,{jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
 let override=null; const exports={};
 new Function('require','exports','Children','cloneElement','isValidElement','pool','safeJsonLd','withFaqAnswers',transformed.code)(
 require,exports,React.Children,React.cloneElement,React.isValidElement,
 {query:async()=>({rows:[{content_import_live:override}]})},JSON.stringify,x=>x);
 const e=React.createElement;
 const Content=()=>e('div',{},e('article',{},e('p',{},'Original'),e('h3',{},'Frequently Asked Questions'),e('p',{},'Original FAQ')),e('aside',{},'Enquiry form'));
 const tree=e('main',{},e('h1',{},'Original H1'),e(Content),e('footer',{},'Footer'));
 assert.equal(await exports.renderKeywordPage('/test',tree,Content),tree);
 override={contentSections:[{heading:'Imported',html:'<p>Updated</p>'}]};
 const output=await exports.renderKeywordPage('/test',tree,Content);
 const {renderToStaticMarkup}=require('react-dom/server');
 const html=renderToStaticMarkup(output);
 for(const text of ['Original H1','Original FAQ','Enquiry form','Footer','Updated']) assert.ok(html.includes(text));
 assert.ok(!html.includes('<p>Original</p>'));
});
