import { sanitizeHtml } from './content-import.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeHref(value) {
  const href = String(value || '').trim();
  if (!href || /^(javascript|data):/i.test(href) || href.startsWith('//')) return '';
  if (href.startsWith('/') || href.startsWith('#') || /^https?:\/\//i.test(href)) return href;
  return '';
}

function formatInline(value) {
  const safe = escapeHtml(value);
  return safe
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<u>$1</u>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
    .replace(/\[(.*?)\]\((.*?)\)/g, (_, label, href) => {
      const url = safeHref(href.replace(/&amp;/g, '&'));
      return url ? `<a href="${escapeHtml(url)}" class="text-[var(--brand-blue)] hover:underline font-bold">${label}</a>` : label;
    });
}

export function renderMarkdownHtml(content) {
  if (!content) return '';
  const lines = String(content).replace(/\r\n/g, '\n').split('\n');
  const rendered = [];
  let tableRows = [];
  const flushTable = () => {
    if (!tableRows.length) return;
    rendered.push(`<div class="overflow-x-auto my-6 rounded-xl border border-zinc-200 dark:border-zinc-800"><table class="w-full text-xs sm:text-sm text-left border-collapse">${tableRows.map((row, idx) => {
      if (row.every((cell) => /^[:-]+$/.test(cell.trim()))) return '';
      const tag = idx === 0 ? 'th' : 'td';
      const cellClass = idx === 0
        ? 'px-4 py-3 bg-[var(--brand-blue)]/15 font-black text-[var(--brand-blue-deep)] dark:text-[var(--brand-blue-light)] uppercase border-b border-zinc-200 dark:border-zinc-800'
        : 'px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/60';
      return `<tr>${row.map((col) => `<${tag} class="${cellClass}">${formatInline(col.trim())}</${tag}>`).join('')}</tr>`;
    }).filter(Boolean).join('')}</table></div>`);
    tableRows = [];
  };
  for (const line of lines) {
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      tableRows.push(line.split('|').slice(1, -1));
      continue;
    }
    if (tableRows.length) flushTable();
    if (line.startsWith('### ')) rendered.push(`<h3 class="text-lg sm:text-xl font-black uppercase tracking-tight mt-8 mb-3 text-zinc-900 dark:text-white">${formatInline(line.slice(4))}</h3>`);
    else if (line.startsWith('## ')) rendered.push(`<h2 class="text-xl sm:text-2xl font-black uppercase tracking-tight mt-10 mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-800 text-[var(--brand-blue)]">${formatInline(line.slice(3))}</h2>`);
    else if (line.startsWith('# ')) rendered.push(`<h1 class="text-2xl sm:text-3xl font-black uppercase tracking-tight mt-10 mb-4 text-zinc-900 dark:text-white">${formatInline(line.slice(2))}</h1>`);
    else if (line.startsWith('- ') || line.startsWith('* ')) rendered.push(`<li class="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300 ml-5 my-1 list-disc">${formatInline(line.replace(/^[-*]\s+/, ''))}</li>`);
    else if (/^\d+\.\s/.test(line)) rendered.push(`<li class="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300 ml-5 my-1 list-decimal">${formatInline(line.replace(/^\d+\.\s+/, ''))}</li>`);
    else if (line.startsWith('> ')) rendered.push(`<blockquote class="p-4 my-4 border-l-4 border-[var(--brand-blue)] bg-sky-50 dark:bg-zinc-900 text-sm italic rounded-r-xl">${formatInline(line.slice(2))}</blockquote>`);
    else if (line.trim() === '---') rendered.push('<hr class="my-8 border-zinc-200 dark:border-zinc-800" />');
    else if (line.trim()) rendered.push(`<p class="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300 my-4">${formatInline(line)}</p>`);
  }
  if (tableRows.length) flushTable();
  return rendered.join('');
}

function renderBlock(block) {
  if (!block?.type) return '';
  if (block.type === 'heading') {
    const tag = block.level >= 4 ? 'h4' : block.level === 3 ? 'h3' : 'h2';
    const cls = tag === 'h2'
      ? 'text-xl sm:text-2xl font-black uppercase tracking-tight mt-10 mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-800 text-[var(--brand-blue)]'
      : tag === 'h3' ? 'text-lg sm:text-xl font-black uppercase tracking-tight mt-8 mb-3 text-zinc-900 dark:text-white' : 'text-base sm:text-lg font-black mt-6 mb-2 text-zinc-900 dark:text-white';
    return `<${tag} class="${cls}">${formatInline(block.text)}</${tag}>`;
  }
  if (block.type === 'divider') return '<hr class="my-8 border-zinc-200 dark:border-zinc-800" />';
  if (block.type === 'paragraph') return `<p class="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300 my-4">${formatInline(block.text)}</p>`;
  if (block.type === 'bullets' || block.type === 'numberedList') {
    const tag = block.type === 'numberedList' ? 'ol' : 'ul';
    const itemClass = block.type === 'numberedList' ? 'list-decimal' : 'list-disc';
    return `<${tag} class="my-4">${(block.items || []).map((item) => `<li class="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300 ml-5 my-1 ${itemClass}">${formatInline(item)}</li>`).join('')}</${tag}>`;
  }
  if (block.type === 'quote') return `<blockquote class="p-4 my-4 border-l-4 border-[var(--brand-blue)] bg-sky-50 dark:bg-zinc-900 text-sm italic rounded-r-xl">${formatInline(block.text)}${block.attribution ? `<cite class="block mt-2 not-italic font-bold">${formatInline(block.attribution)}</cite>` : ''}</blockquote>`;
  if (block.type === 'image') {
    const src = safeHref(block.url) || (String(block.url || '').startsWith('images/') ? escapeHtml(block.url) : '');
    if (!src) return '';
    return `<figure class="my-6"><img src="${src.startsWith('images/') ? escapeHtml(block.url) : src}" alt="${escapeHtml(block.alt || '')}" loading="lazy" class="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800"/><figcaption class="mt-2 text-xs text-zinc-500">${formatInline(block.alt || '')}</figcaption></figure>`;
  }
  if (block.type === 'callout') return `<aside class="p-4 my-4 border-l-4 border-[var(--brand-blue)] bg-sky-50 dark:bg-zinc-900 rounded-r-xl"><strong class="block mb-1">${formatInline(block.title || 'Note')}</strong><p class="text-sm leading-relaxed">${formatInline(block.text)}</p></aside>`;
  if (block.type === 'table') {
    const head = (block.headers || []).map((cell) => `<th class="px-4 py-3 bg-[var(--brand-blue)]/15 font-black text-[var(--brand-blue-deep)] uppercase border-b border-zinc-200">${formatInline(cell)}</th>`).join('');
    const body = (block.rows || []).map((row) => `<tr>${row.map((cell) => `<td class="px-4 py-3 border-b border-zinc-100">${formatInline(cell)}</td>`).join('')}</tr>`).join('');
    return `<div class="overflow-x-auto my-6 rounded-xl border border-zinc-200"><table class="w-full text-xs sm:text-sm text-left border-collapse"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  if (block.type === 'faq') return `<div class="my-6 space-y-3">${(block.items || []).map((item) => `<details class="rounded-xl border border-zinc-200 p-4"><summary class="font-bold cursor-pointer">${formatInline(item.question)}</summary><p class="mt-2 text-sm leading-relaxed text-zinc-700">${formatInline(item.answer)}</p></details>`).join('')}</div>`;
  if (block.type === 'cta') {
    const href = safeHref(block.href);
    const link = href ? `<a href="${escapeHtml(href)}" class="inline-block mt-3 px-5 py-2.5 bg-[var(--brand-blue)] text-black text-xs font-black uppercase tracking-wider rounded-xl">${formatInline(block.label || 'Continue')}</a>` : '';
    return `<div class="mt-8 p-6 rounded-2xl bg-gradient-to-r from-sky-950 via-zinc-900 to-black border border-[var(--brand-blue)]/40 text-white text-center"><h3 class="text-xl font-black uppercase">${formatInline(block.title || 'Next step')}</h3><p class="text-sm text-gray-300 mt-2">${formatInline(block.text || '')}</p>${link}</div>`;
  }
  return '';
}

export function renderSectionsHtml(sections) {
  return (Array.isArray(sections) ? sections : []).map((section, index) => {
    const level = Math.min(6, Math.max(1, Number(section.headingLevel || 1)));
    const anchor = String(section.anchor || `section-${index + 1}`).replace(/[^a-z0-9-]/gi, '');
    const heading = section.heading ? `<h${level}${anchor ? ` id="${anchor}"` : ''} class="text-xl sm:text-2xl font-black uppercase tracking-tight mt-10 mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-800 text-[var(--brand-blue)]">${formatInline(section.heading)}</h${level}>` : '';
    return `${heading}${section.html ? sanitizeHtml(section.html) : (section.content || []).map(renderBlock).join('')}`;
  }).join('');
}

export function renderBlogHtml(blog) {
  const sections = blog?.sections_json || blog?.sections || [];
  if ((blog?.render_source === 'blocks' || blog?.renderSource === 'blocks') && Array.isArray(sections) && sections.length) {
    return renderSectionsHtml(sections);
  }
  return renderMarkdownHtml(blog?.content || '');
}
