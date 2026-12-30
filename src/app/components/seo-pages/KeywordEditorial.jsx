import { Children, cloneElement, isValidElement } from 'react';
import pool from '@/lib/db';
import { safeJsonLd, withFaqAnswers } from './seoPageSchema';

function titleText(node) {
  if (Array.isArray(node)) return node.map(titleText).join('');
  if (isValidElement(node)) return titleText(node.props.children);
  return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
}
const faqHeading = node => /^h[2-6]$/.test(node?.type) && /^(?:\d+[.)]?\s*)?(?:frequently asked questions|faqs?\b)/i.test(titleText(node).trim());

function walk(node, visit) {
  if (!isValidElement(node)) return node;
  const replacement = visit(node);
  if (replacement !== undefined) return replacement;
  return node.props.children ? cloneElement(node, {}, Children.map(node.props.children,child => walk(child,visit))) : node;
}

function ImportedArticle({sections}) {
  return sections.map((s,i) => {
    const Heading = s.headingLevel === 3 ? 'h3' : 'h2';
    return <section key={i} className="mb-6 min-w-0">{s.heading && <Heading className="mb-3 text-xl font-semibold text-gray-900 sm:text-2xl">{s.heading}</Heading>}
      <div className="overflow-x-auto leading-relaxed [&_a]:underline [&_p]:mb-3 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_h2]:text-2xl [&_h3]:text-xl [&_th]:border [&_td]:border [&_td]:p-2" dangerouslySetInnerHTML={{__html:s.html}} /></section>;
  });
}
function ImportedFaqs({faqs}) {
  return faqs.length > 0 && <section><h3 className="mb-3 text-xl font-semibold">Frequently Asked Questions</h3>
    {faqs.map((f,i) => <div key={i} className="mb-4"><strong>{f.question}</strong><div className="overflow-x-auto" dangerouslySetInnerHTML={{__html:f.answerHtml}} /></div>)}</section>;
}

// Partition only inside the article column. Keep the banner, enquiry form,
// links sections, page scripts and surrounding responsive containers in place.
function articleSlots(column, patch) {
  const faq = [], retained = [], internal = new Map();
  function partition(children) {
    const normal = [];
    let inFaq = false;
    for (const child of Children.toArray(children)) {
      if (!isValidElement(child)) { normal.push(child); continue; }
      if (faqHeading(child)) inFaq = true;
      else if (/^h[23]$/.test(child.type) && !titleText(child).trim().endsWith('?')) inFaq = false;
      if (inFaq) { faq.push(child); continue; }
      if (child.type === 'nav' || child.type === 'h1' || (child.type === 'section' && /^(?:related (?:services|links)|contact (?:us|details))/i.test(titleText(Children.toArray(child.props.children)[0]).trim()))) {
        retained.push(child); continue;
      }
      if (child.type === 'a' && /^(?:\/(?!\/)|#|https?:\/\/(?:www\.)?mtboss\.in(?:\/|$))/i.test(child.props.href)) internal.set(child.props.href,child);
      normal.push(child.props.children ? cloneElement(child,{},partition(child.props.children)) : child);
    }
    return normal;
  }
  const content = partition(column.props.children);
  const html = (patch.contentSections || []).map(s => s.html).join('');
  return cloneElement(column,{},<><div data-seo-article="" className="contents">{patch.contentSections ? <><ImportedArticle sections={patch.contentSections}/>{Array.from(internal,([href,a]) => html.includes('href="'+href+'"') ? null : <span className="mr-3" key={href}>{a}</span>)}</> : content}</div>
    {retained}<div data-seo-faq="" className="contents">{patch.faqs ? <ImportedFaqs faqs={patch.faqs}/> : faq}</div></>);
}

export async function renderKeywordPage(path, tree, Content, preview) {
  let live;
  try {
    const result = await pool.query("SELECT content_import_live FROM seo_landing_pages WHERE external_id=$1 AND status='PUBLISHED' AND deleted_at IS NULL",['hardcoded:'+path]);
    live = result.rows[0]?.content_import_live;
  } catch { /* Original JSX remains available during a database outage. */ }
  const patch = {...live,...preview};
  if (!Object.keys(patch).length) return tree;
  return walk(tree,node => {
    if (node.type === Content) return walk(Content(),el => {
      if (el.type === 'article' || /(?:^|\s)flex-1(?:\s|$)/.test(el.props.className || '')) return articleSlots(el,patch);
    });
    if (patch.faqs && node.type === 'script' && node.props.type === 'application/ld+json') {
      const raw = node.props.dangerouslySetInnerHTML?.__html;
      if (raw?.includes('FAQPage')) {
        try { return cloneElement(node,{dangerouslySetInnerHTML:{__html:safeJsonLd(withFaqAnswers(JSON.parse(raw),patch.faqs))}}); } catch { return node; }
      }
    }
  });
}
