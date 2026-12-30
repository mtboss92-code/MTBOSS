import { Children, isValidElement } from 'react';
import { DomUtils, parseDocument } from 'htmlparser2';
import { editorialHtml } from './seo-editorial.js';

const sources = [
  slug => import(`@/app/(bareilly_keywords)/${slug}/Content.jsx`),
  slug => import(`@/app/(moradabad_keywords)/${slug}/Content.jsx`),
  slug => import(`@/app/(meerut_keywords)/${slug}/Content.jsx`),
  slug => import(`@/app/(rampur_keywords)/${slug}/Content.jsx`),
  slug => import(`@/app/(bareilly_keywords)/${slug}/content.jsx`),
];
const escape = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function article(node) {
  if (!isValidElement(node)) return null;
  if (node.type==='article' || /(?:^|\s)flex-1(?:\s|$)/.test(node.props.className || '')) return node;
  return Children.toArray(node.props.children).map(article).find(Boolean);
}
function html(node) {
  if (typeof node==='string' || typeof node==='number') return escape(node);
  if (!isValidElement(node)) return '';
  const children=Children.toArray(node.props.children).map(html).join('');
  const tag=typeof node.type==='string'?node.type:node.props.href?'a':'';
  if (!tag) return children;
  const attributes=['href','colSpan','rowSpan'].filter(k=>node.props[k]!=null).map(k=>` ${k.toLowerCase()}="${escape(node.props[k])}"`).join('');
  return `<${tag}${attributes}>${children}</${tag}>`;
}

export function extractHardcodedArticle(markup) {
  const contentSections=[],faqs=[];
  let section,faq,faqMode=false;
  function scan(nodes) {
    for (const node of nodes) {
      const text=DomUtils.textContent(node).trim();
      if (['div','section','article'].includes(node.name)) {scan(node.children);continue;}
      if (/^h[2-6]$/.test(node.name) && /frequently asked questions|^faqs?\b/i.test(text)) {faqMode=true;continue;}
      if (faqMode) {
        if (['ul','ol'].includes(node.name)) {scan(node.children);continue;}
        const question = node.name==='li' ? DomUtils.findOne(n=>['strong','b'].includes(n.name),node.children) : /^h[2-6]$/.test(node.name)?node:null;
        if (question) {
          faq={question:DomUtils.textContent(question).trim().replace(/^Q?\d+[.)]\s*/,''),answerHtml:''};faqs.push(faq);
          if(node.name==='li') faq.answerHtml=editorialHtml(DomUtils.getInnerHTML(node).replace(DomUtils.getOuterHTML(question),''));
        } else if(faq) faq.answerHtml+=editorialHtml(DomUtils.getOuterHTML(node));
        continue;
      }
      if (node.name==='h2') {section={heading:text,headingLevel:2,html:''};contentSections.push(section);continue;}
      if (!text && node.type==='text') continue;
      if (!section) {section={heading:'',headingLevel:2,html:''};contentSections.push(section);}
      section.html+=editorialHtml(DomUtils.getOuterHTML(node));
    }
  }
  scan(parseDocument(markup).children);
  return {contentSections,faqs};
}

export function contentFromHardcodedTree(tree) {
  const column=article(tree);
  if (!column) throw new Error('Could not locate the original page article.');
  return extractHardcodedArticle(html(column));
}

export async function originalHardcodedContent(page) {
  const slug=page.externalId?.match(/^hardcoded:\/([a-z\d-]+)$/i)?.[1];
  if (!slug) return {};
  for(const load of sources) {
    let source;
    try {source=await load(slug);} catch(error) {if(error.code==='MODULE_NOT_FOUND') continue;throw error;}
    return contentFromHardcodedTree(source.default());
  }
  throw new Error('Original page content unavailable.');
}
