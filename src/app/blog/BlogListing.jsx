'use client';

import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import './blog.css';

const CATEGORIES = ['All', 'Construction Guide', 'Building Materials', 'Real Estate', 'Vastu & Architecture', 'Home Services'];
const BLOG_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatBlogDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${BLOG_MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export default function BlogListing({ initialBlogs = [], pagination, initialTag = '' }) {
  const [blogs, setBlogs] = useState(initialBlogs);
  const [page, setPage] = useState(pagination?.page || 1);
  const [pages, setPages] = useState(pagination?.pages || 1);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTag, setSelectedTag] = useState(initialTag);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const checkTheme = () => setIsDark(document.documentElement.classList.contains('dark-mode'));
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const tags = useMemo(() => [...new Set(blogs.flatMap((blog) => blog.tags || []))].slice(0, 12), [blogs]);
  const filteredBlogs = useMemo(() => blogs.filter((blog) => {
    const matchCategory = selectedCategory === 'All' || blog.category === selectedCategory;
    const matchTag = !selectedTag || (blog.tags || []).some((tag) => tag.toLowerCase() === selectedTag.toLowerCase());
    const term = searchQuery.trim().toLowerCase();
    const matchSearch = !term || blog.title?.toLowerCase().includes(term) || blog.excerpt?.toLowerCase().includes(term) || (blog.tags || []).some((tag) => tag.toLowerCase().includes(term));
    return matchCategory && matchTag && matchSearch;
  }), [blogs, selectedCategory, selectedTag, searchQuery]);
  const featuredBlog = filteredBlogs[0] || null;
  const standardBlogs = filteredBlogs.slice(1);

  async function loadMore() {
    const next = page + 1;
    setLoadingMore(true);
    try {
      const response = await fetch(`/api/blogs?page=${next}&limit=24`);
      const json = await response.json();
      if (json.success) {
        setBlogs((current) => [...current, ...(json.data || [])]);
        setPage(next);
        setPages(json.pagination?.pages || pages);
      }
    } finally { setLoadingMore(false); }
  }

  return (
    <div className={`blog-page blog-listing-page min-h-screen transition-colors duration-300 ${isDark ? 'bg-black text-white' : 'bg-zinc-50 text-zinc-900'}`}>
      <section className="relative overflow-hidden pt-28 pb-16 px-6 sm:px-10 lg:px-16 border-b border-zinc-200 dark:border-zinc-800/80 bg-gradient-to-b from-sky-500/10 via-transparent to-transparent">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-widest bg-[var(--brand-blue)]/15 text-[var(--brand-blue)] border border-[var(--brand-blue)]/30 mb-4"><span>📰</span>Construction &amp; Real Estate Insights</div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight max-w-4xl mx-auto"><span className="inline-block mr-3">MTBOSS</span><span className="inline-block mr-3 text-[var(--brand-blue)]">Knowledge Hub</span><span className="inline-block">&amp; Guides</span></h1>
          <p className="mt-4 text-sm sm:text-base max-w-2xl mx-auto text-zinc-600 dark:text-zinc-400 leading-relaxed">Expert insights, construction cost estimations, raw material testing guides, legal property checklists, and modern architecture tips.</p>
          <div className="mt-8 max-w-xl mx-auto relative">
            <input type="text" placeholder="Search topics: e.g. Cost per sqft, TMT steel, Vastu, Registry..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className={`w-full py-3.5 pl-12 pr-4 rounded-xl text-xs sm:text-sm font-medium border outline-none shadow-lg transition-all ${isDark ? 'bg-zinc-900/90 border-zinc-700 text-white placeholder-zinc-500 focus:border-[var(--brand-blue)]' : 'bg-white border-zinc-300 text-zinc-900 placeholder-zinc-400 focus:border-[var(--brand-blue-deep)]'}`} />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-zinc-400">🔍</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {CATEGORIES.map((category) => <button key={category} onClick={() => setSelectedCategory(category)} className={`blog-category-chip px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedCategory === category ? 'is-active scale-105' : ''}`}>{category}</button>)}
          </div>
          {tags.length > 0 && <div className="flex flex-wrap items-center justify-center gap-2 mt-4">{tags.map((tag) => <button key={tag} onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)} className={`px-3 py-1 rounded-lg text-[11px] font-bold border ${selectedTag === tag ? 'bg-[var(--brand-blue)] text-black border-transparent' : 'border-zinc-300 text-zinc-500'}`}>#{tag}</button>)}</div>}
        </div>
      </section>
      <main className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-14">
        {filteredBlogs.length === 0 ? <div className="py-20 text-center space-y-3"><div className="text-4xl">📄</div><h3 className="text-xl font-bold">No articles found</h3><p className="text-xs text-zinc-500 max-w-sm mx-auto">Try searching with different keywords or switch back to the All category.</p><button onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setSelectedTag(''); }} className="mt-3 px-5 py-2.5 bg-[var(--brand-blue)] text-black rounded-lg text-xs font-bold">Reset Filters</button></div> : <div className="space-y-12">
          {featuredBlog && !searchQuery && selectedCategory === 'All' && !selectedTag && <div className="blog-featured group relative rounded-3xl overflow-hidden border border-zinc-200 shadow-xl transition-all hover:shadow-2xl"><div className="grid grid-cols-1 lg:grid-cols-12 gap-0"><div className="lg:col-span-7 h-64 sm:h-80 lg:h-[420px] relative overflow-hidden bg-zinc-800"><img src={featuredBlog.cover_image || 'https://images.unsplash.com/photo-1541888946425-d0fbb186156a?w=1200'} alt={featuredBlog.featured_image_alt || featuredBlog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" /><div className="absolute top-4 left-4 bg-[var(--brand-blue)] text-black text-[11px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow">⭐ Featured Guide</div></div><div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between"><div><div className="flex items-center gap-3 text-xs font-bold text-[var(--brand-blue)] uppercase tracking-wider mb-3"><span>{featuredBlog.category}</span><span>•</span><span className="text-zinc-400 font-medium">{featuredBlog.read_time}</span></div><Link href={`/blog/${featuredBlog.slug}`}><h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug text-black group-hover:text-[var(--brand-blue)]">{featuredBlog.title}</h2></Link><p className="mt-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">{featuredBlog.excerpt}</p></div><div className="pt-6 border-t border-zinc-100 mt-6 flex items-center justify-between"><div><p className="text-xs font-bold leading-tight text-black">{featuredBlog.author_name}</p><p className="text-[10px] text-zinc-400">{formatBlogDate(featuredBlog.publish_date || featuredBlog.created_at)}</p></div><Link href={`/blog/${featuredBlog.slug}`} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--brand-blue)] text-black rounded-xl text-xs font-black uppercase tracking-wider">Read Article →</Link></div></div></div></div>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">{(searchQuery || selectedCategory !== 'All' || selectedTag ? filteredBlogs : standardBlogs).map((post) => <article key={post.id || post.slug} className="blog-card group rounded-2xl overflow-hidden border border-zinc-200 shadow-lg hover:shadow-xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"><div><div className="h-48 overflow-hidden relative bg-zinc-800"><img src={post.cover_image || 'https://images.unsplash.com/photo-1541888946425-d0fbb186156a?w=800'} alt={post.featured_image_alt || post.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /><span className="absolute top-3 right-3 bg-black/70 text-white text-[10px] font-bold px-2.5 py-1 rounded-md">{post.read_time || '5 min read'}</span></div><div className="p-6"><span className="inline-block px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-[var(--brand-blue)]/15 text-[var(--brand-blue)] mb-2.5">{post.category}</span><Link href={`/blog/${post.slug}`}><h3 className="text-lg font-black tracking-tight leading-snug text-black group-hover:text-[var(--brand-blue)] line-clamp-2">{post.title}</h3></Link><p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">{post.excerpt}</p></div></div><div className="px-6 pb-6 pt-2 border-t border-zinc-100 flex items-center justify-between text-xs"><span className="text-[10px] text-zinc-400">{formatBlogDate(post.publish_date || post.created_at)} • {post.views_count || 0} views</span><Link href={`/blog/${post.slug}`} className="font-bold text-[var(--brand-blue)]">Read Guide →</Link></div></article>)}</div>
          {page < pages && <div className="text-center"><button onClick={loadMore} disabled={loadingMore} className="px-5 py-2.5 bg-[var(--brand-blue)] text-black rounded-lg text-xs font-bold">{loadingMore ? 'Loading…' : 'Load more articles'}</button></div>}
        </div>}
        <section className="mt-20 rounded-3xl p-8 sm:p-12 text-center bg-gradient-to-r from-sky-950 via-zinc-900 to-black border border-[var(--brand-blue)]/40 shadow-2xl text-white"><div className="relative z-10 max-w-2xl mx-auto space-y-4"><span className="text-xs font-black tracking-widest text-[var(--brand-blue)] uppercase">Start Your Project Today</span><h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">Ready to Build or Buy Property with Confidence?</h2><p className="text-xs sm:text-sm text-gray-300 leading-relaxed">Use our live construction cost estimator or consult with certified project engineers across 50+ cities.</p><div className="flex flex-wrap items-center justify-center gap-4 pt-4"><Link href="/calculator" className="px-6 py-3 bg-[var(--brand-blue)] text-black text-xs font-black uppercase tracking-wider rounded-xl">📊 Try Cost Calculator</Link><Link href="/contact" className="px-6 py-3 border-2 border-white text-white text-xs font-black uppercase tracking-wider rounded-xl">💬 Speak to Engineer</Link></div></div></section>
      </main>
    </div>
  );
}
