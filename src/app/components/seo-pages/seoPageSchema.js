const SITE = (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://mtboss.in').replace(/\/+$/, '');

export function stripTags(html = '') {
  return String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

/** Minimal client-safe WebPage + Breadcrumb + FAQ graph for MT BOSS landing pages. */
export function buildAutoSchema(page = {}) {
  const url = page.canonicalUrl || `${SITE}/${page.slug || ''}`;
  const name = page.metaTitle || page.hero?.h1 || page.title || 'MT BOSS';
  const graph = [
    {
      '@type': 'WebPage', '@id': `${url}#webpage`, url, name,
      description: page.metaDescription || page.shortDescription || undefined,
      isPartOf: { '@type': 'WebSite', url: SITE, name: 'MT BOSS' },
    },
    {
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
        { '@type': 'ListItem', position: 2, name: page.title || name, item: url },
      ],
    },
  ];
  const faqs = (page.faqs || []).filter((f) => f?.question && (f.answerHtml || f.answer));
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage', '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: stripTags(f.answerHtml || f.answer) } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Resolve schema from page (object or JSON string) or fall back to the auto graph. */
export function resolvePageSchema(page = {}) {
  let raw = page.schema ?? page.schemaJson;
  if (typeof raw === 'string') {
    try { raw = raw.trim() ? JSON.parse(raw) : null; } catch { raw = null; }
  }
  if (raw && typeof raw === 'object') return page.editorialFaqSchema != null ? withFaqAnswers(raw,page.faqs || []) : raw;
  return buildAutoSchema(page.editorialFaqSchema === false ? {...page,faqs:[]} : page);
}

export function withFaqAnswers(node, faqs) {
  if (Array.isArray(node)) return node.map(item => withFaqAnswers(item,faqs));
  if (!node || typeof node !== 'object') return node;
  if ([node['@type']].flat().includes('FAQPage')) return {...node, mainEntity:faqs.map(f => ({
    '@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:stripTags(f.answerHtml)},
  }))};
  return Object.fromEntries(Object.entries(node).map(([key,value]) => [key,withFaqAnswers(value,faqs)]));
}

/** JSON string safe for embedding inside a <script> tag. */
export function safeJsonLd(schema) {
  return JSON.stringify(schema).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
