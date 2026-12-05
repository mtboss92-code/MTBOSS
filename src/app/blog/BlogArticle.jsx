/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { renderBlogHtml } from '@/lib/blog-render';
import './blog.css';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' });
}

function safeLink(value, fallback = '') {
  const href = String(value || '').trim();
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  if (href.startsWith('#') || /^https?:\/\//i.test(href) || /^mailto:/i.test(href) || /^tel:/i.test(href)) return href;
  return fallback;
}

function serializeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export default function BlogArticle({ blog, related = [], embedded = false }) {
  const origin = (process.env.NEXT_PUBLIC_APP_URL || 'https://MTBOSS.in').replace(/\/$/, '');
  const postUrl = blog.canonical_url || `${origin}/blog/${blog.slug}`;
  const published = blog.publish_date || blog.created_at;
  const image = blog.cover_image || '';
  const hero = blog.hero_json || {};
  const heroHeading = hero.heading || blog.heroHeading || blog.title;
  const heroCtaLabel = hero.ctaLabel || blog.heroCtaLabel || '';
  const heroCtaHref = safeLink(hero.ctaHref || blog.heroCtaHref || '');
  const contentSections = Array.isArray(blog.sections_json) ? blog.sections_json : Array.isArray(blog.sections) ? blog.sections : [];
  const tableOfContents = contentSections
    .filter((section) => section?.heading)
    .map((section, index) => ({ label: section.heading, anchor: section.anchor || `section-${index + 1}` }));
  const linkedContent = Array.isArray(blog.related_content_json)
    ? blog.related_content_json
    : Array.isArray(blog.relatedContent) ? blog.relatedContent : [];
  let customSchema = blog.schema_json || blog.schemaJson || null;
  if (typeof customSchema === 'string') {
    try { customSchema = JSON.parse(customSchema); } catch { customSchema = null; }
  }
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': blog.schema_type || 'BlogPosting',
    headline: blog.title,
    description: blog.meta_description || blog.excerpt,
    image: image || undefined,
    datePublished: published,
    dateModified: blog.updated_at || published,
    author: { '@type': 'Person', name: blog.author_name || 'MTBOSS Editorial' },
    publisher: { '@type': 'Organization', name: 'MTBOSS Construction Private Limited', logo: { '@type': 'ImageObject', url: `${origin}/logo.png` } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
      { '@type': 'ListItem', position: 2, name: 'Blog Hub', item: `${origin}/blog` },
      { '@type': 'ListItem', position: 3, name: blog.title, item: postUrl },
    ],
  };
  const faqItems = [
    ...((Array.isArray(blog.faqs_json) ? blog.faqs_json : Array.isArray(blog.faqs) ? blog.faqs : [])),
    ...(blog.sections_json || blog.sections || []).flatMap((section) => (section.content || []).filter((block) => block.type === 'faq').flatMap((block) => block.items || [])),
  ].filter((item) => item?.question && (item?.answer || item?.answerHtml));
  const faqLd = faqItems.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqItems.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer || item.answerHtml } })) } : null;
  return (
    <div className={`blog-page blog-detail-page min-h-screen bg-zinc-50 text-zinc-900 ${embedded ? '' : ''}`}>
      {!embedded && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleLd) }} />}
      {!embedded && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }} />}
      {!embedded && faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqLd) }} />}
      {!embedded && customSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(customSchema) }} />}
      <header className={`${embedded ? 'pt-6' : 'pt-28'} pb-12 px-6 sm:px-10 lg:px-16 border-b border-zinc-200 bg-gradient-to-b from-sky-500/10 via-transparent to-transparent`}>
        <div className="max-w-4xl mx-auto">
          <nav className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6">
            <Link href="/" className="hover:text-[var(--brand-blue)]">Home</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[var(--brand-blue)]">Blog Hub</Link>
            <span>/</span>
            <span className="text-[var(--brand-blue)] truncate max-w-xs">{blog.category}</span>
          </nav>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[var(--brand-blue)]/15 text-[var(--brand-blue)] border border-[var(--brand-blue)]/30 mb-4">
            <span>🏷️</span> {blog.category}
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-tight">{heroHeading}</h1>
          {blog.subtitle && <p className="mt-3 text-lg text-zinc-600">{blog.subtitle}</p>}
          <p className="mt-4 text-base sm:text-lg text-zinc-600 leading-relaxed font-medium">{blog.excerpt}</p>
          <div className="flex flex-wrap items-center justify-between gap-4 mt-8 pt-6 border-t border-zinc-200 text-xs text-zinc-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--brand-blue)]/20 text-[var(--brand-blue)] font-black flex items-center justify-center text-sm">👷</div>
              <div>
                <p className="font-bold text-zinc-900 text-sm">{blog.author_name}</p>
                <p className="text-[11px]">Published: {formatDate(published) || 'Scheduled'} • {blog.read_time}</p>
              </div>
            </div>
            {!embedded && <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider">Share:</span>
              <a href={`https://wa.me/?text=${encodeURIComponent(`${blog.title} - ${postUrl}`)}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-green-500 text-white font-bold text-xs">WhatsApp</a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs">Facebook</a>
            </div>}
          </div>
          {heroCtaLabel && heroCtaHref && <a href={heroCtaHref} className="inline-block mt-6 px-6 py-3 bg-[var(--brand-blue)] text-black text-xs font-black uppercase tracking-wider rounded-xl">{heroCtaLabel}</a>}
        </div>
      </header>
      {image && <div className="max-w-5xl mx-auto px-6 sm:px-10 -mt-6 sm:-mt-10">
        <div className="rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 h-64 sm:h-96 lg:h-[450px] relative bg-zinc-900">
          <img src={image} alt={blog.featured_image_alt || blog.title} className="w-full h-full object-cover" />
        </div>
      </div>}
      <div className="max-w-4xl mx-auto px-6 sm:px-10 py-12">
        {tableOfContents.length > 1 && <nav className="blog-surface mb-10 rounded-2xl border border-zinc-200 p-6" aria-labelledby="blog-toc-heading">
          <h2 id="blog-toc-heading" className="text-sm font-black uppercase tracking-wider mb-3">Table of Contents</h2>
          <ol className="grid gap-2 sm:grid-cols-2">{tableOfContents.map((item, index) => <li key={`${item.anchor}-${index}`}><a className="text-sm font-semibold text-[var(--brand-blue)] hover:underline" href={`#${item.anchor}`}>{index + 1}. {item.label}</a></li>)}</ol>
        </nav>}
        {blog.introduction && <p className="text-base sm:text-lg leading-relaxed text-zinc-800 my-4">{blog.introduction}</p>}
        <article className="prose max-w-none text-zinc-800 font-sans" dangerouslySetInnerHTML={{ __html: renderBlogHtml(blog) }} />
        {faqItems.length > 0 && <section className="mt-12" aria-labelledby="blog-faq-heading"><h2 id="blog-faq-heading" className="text-2xl font-black uppercase tracking-tight mb-5">Frequently Asked Questions</h2><div className="space-y-3">{faqItems.map((item, index) => <details key={`${item.question}-${index}`} className="rounded-xl border border-zinc-200 p-4 bg-white"><summary className="font-bold cursor-pointer">{item.question}</summary><p className="mt-3 text-sm leading-relaxed text-zinc-700">{item.answer || item.answerHtml}</p></details>)}</div></section>}
        {linkedContent.length > 0 && <section className="mt-12" aria-labelledby="blog-linked-heading">
          <h2 id="blog-linked-heading" className="text-2xl font-black uppercase tracking-tight mb-5">Related Content</h2>
          <div className="grid gap-3 sm:grid-cols-2">{linkedContent.map((item, index) => <Link key={`${item.type || 'content'}-${item.id || index}`} href={safeLink(item.href, item.slug ? `/blog/${item.slug}` : '/blog')} className="blog-surface rounded-xl border border-zinc-200 p-4 font-bold text-sm hover:border-[var(--brand-blue)]">{item.title || item.slug}</Link>)}</div>
        </section>}
        {Array.isArray(blog.tags) && blog.tags.length > 0 && <div className="mt-12 pt-6 border-t border-zinc-200">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">Related Topics &amp; Keywords:</span>
          <div className="flex flex-wrap gap-2">{blog.tags.map((tag) => <Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`} className="px-3 py-1 rounded-lg text-xs font-bold bg-zinc-100 text-zinc-700 border border-zinc-200">#{tag}</Link>)}</div>
        </div>}
        {blog.reviewer_name && <div className="blog-surface mt-8 p-6 rounded-2xl border border-zinc-200">
          <h4 className="font-bold text-sm uppercase tracking-wider">Reviewed by {blog.reviewer_name}</h4>
          <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{[blog.reviewer_department, blog.reviewer_hospital, blog.reviewer_address, blog.reviewer_phone].filter(Boolean).join(' · ')}{blog.reviewer_website ? ` · ${blog.reviewer_website}` : ''}</p>
        </div>}
        <div className="blog-surface mt-12 p-6 rounded-2xl border border-zinc-200 shadow-lg flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--brand-blue)] text-black font-black flex items-center justify-center text-xl flex-shrink-0">MT</div>
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider">Written by {blog.author_name}</h4>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">Published by MTBOSS Construction editorial team. We specialize in precision engineering, turnkey architectural design, raw material supply, and verified real estate across India.</p>
          </div>
        </div>
        <div className="mt-12 p-8 rounded-2xl bg-gradient-to-r from-sky-950 via-zinc-900 to-black border border-[var(--brand-blue)]/40 text-white shadow-xl text-center space-y-3">
          <h3 className="text-2xl font-black uppercase tracking-tight">Planning a Construction Project?</h3>
          <p className="text-xs sm:text-sm text-gray-300 max-w-lg mx-auto">Calculate your exact residential, commercial, or villa budget in 30 seconds.</p>
          <Link href="/calculator" className="inline-block px-6 py-3 bg-[var(--brand-blue)] text-black text-xs font-black uppercase tracking-wider rounded-xl">📊 Instant Cost Calculator</Link>
        </div>
      </div>
      {!embedded && related.length > 0 && <section className="border-t border-zinc-200 bg-white/50 py-16 px-6 sm:px-10 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[var(--brand-blue)]">Continue Reading</span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mt-1">Related Guides &amp; Insights</h2>
            </div>
            <Link href="/blog" className="text-xs font-bold text-[var(--brand-blue)] hover:underline uppercase tracking-wider">View All Articles →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((post) => <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-card group rounded-2xl overflow-hidden border border-zinc-200 shadow hover:shadow-xl transition-all duration-300">
              <div className="h-40 overflow-hidden relative bg-zinc-800"><img src={post.cover_image || 'https://images.unsplash.com/photo-1541888946425-d0fbb186156a?w=800'} alt={post.featured_image_alt || post.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div>
              <div className="p-5"><span className="text-[10px] font-black uppercase tracking-wider text-[var(--brand-blue)]">{post.category}</span><h3 className="font-bold text-sm leading-snug text-black group-hover:text-[var(--brand-blue)] mt-1.5 line-clamp-2">{post.title}</h3></div>
            </Link>)}
          </div>
        </div>
      </section>}
    </div>
  );
}
