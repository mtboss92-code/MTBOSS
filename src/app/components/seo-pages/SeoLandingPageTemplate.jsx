'use client';

import { useState } from 'react';
import Link from 'next/link';
import LandingEnquiry from '@/app/components/home/LandingEnquiry';
import { resolvePageSchema, safeJsonLd } from './seoPageSchema';

const slugId = (s = '') => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const DEFAULT_SEO_IMAGE = 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80';
const DEFAULT_SERVICES = [
  { slug: 'construction', title: 'Construction Services', image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80' },
  { slug: 'interior-design', title: 'Interior Design Services', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80' },
  { slug: 'waterproofing', title: 'Waterproofing Services', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80' },
];

function linkHref(link) {
  if (link.href) return link.href;
  if (!link.slug) return '#';
  if (link.type === 'blog') return `/blog/${link.slug}`;
  if (link.type === 'service') return `/Services/all/${link.slug}`;
  if (link.type === 'page') return `/landing/${link.slug}`;
  return `/${link.slug}`;
}

function SmartLink({ href, className, children }) {
  if (/^(https?:|tel:|mailto:)/i.test(href || '')) return <a className={className} href={href}>{children}</a>;
  return <Link className={className} href={href || '#'}>{children}</Link>;
}

export default function SeoLandingPageTemplate({ page, embedded = false }) {
  const [openFaq, setOpenFaq] = useState(0);
  const p = page || {};
  const hero = p.hero || {};
  const h1 = hero.h1 || p.title || 'Untitled page';
  const sections = (Array.isArray(p.contentSections) ? p.contentSections : [])
    .filter((s) => s && (s.heading || s.html))
    .map((s, i) => ({ ...s, _anchor: s.anchorId || slugId(s.heading) || `section-${i + 1}` }));
  const faqs = (Array.isArray(p.faqs) ? p.faqs : []).filter((f) => f && f.question);
  const stats = (Array.isArray(hero.stats) ? hero.stats : []).filter((s) => s && (s.value || s.label));
  const services = (Array.isArray(p.relatedServices) && p.relatedServices.length > 0) ? p.relatedServices : DEFAULT_SERVICES;
  const showQuickHomeServices = p.showQuickHomeServices !== false;
  const showConstructionServices = p.showConstructionServices !== false;
  const showFreePlanningTool = p.showFreePlanningTool !== false;
  const showFooter = p.showFooter !== false;
  const links = (Array.isArray(p.relatedLinks) ? p.relatedLinks : []).filter((l) => l && (l.title || l.href || l.slug));
  const schema = embedded ? null : resolvePageSchema(p);
  const phone = hero.phone;

  return <div className="sp-root">
    {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />}

    <nav className="sp-crumbs" aria-label="Breadcrumb"><div className="sp-wrap">
      <Link href="/">Home</Link><span>›</span><strong>{p.title || h1}</strong>
    </div></nav>

    <header className="sp-hero"><div className="sp-wrap sp-hero-grid">
      <div>
        {hero.badge && <span className="sp-badge">{hero.badge}</span>}
        <h1>{h1}</h1>
        {hero.subtitle && <p className="sp-sub">{hero.subtitle}</p>}
        {(hero.description || p.shortDescription) && <p className="sp-desc">{hero.description || p.shortDescription}</p>}
        <div className="sp-cta-row">
          {hero.primaryCtaText && <SmartLink className="sp-btn" href={hero.primaryCtaHref || '/contact'}>{hero.primaryCtaText}</SmartLink>}
          {hero.secondaryCtaText && <SmartLink className="sp-btn ghost" href={hero.secondaryCtaHref || '#enquiry'}>{hero.secondaryCtaText}</SmartLink>}
          {phone && <a className="sp-btn ghost" href={`tel:${String(phone).replace(/[^+\d]/g, '')}`}>Call {phone}</a>}
        </div>
      </div>
      <div className="sp-hero-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={hero.imageUrl || p.featuredImageUrl || DEFAULT_SEO_IMAGE} alt={hero.imageAlt || p.featuredImageAlt || h1} />
      </div>
    </div></header>

    {stats.length > 0 && <section className="sp-stats"><div className="sp-wrap sp-stats-grid">
      {stats.map((s, i) => <div key={i} className="sp-stat"><strong>{s.value}</strong><span>{s.label}</span></div>)}
    </div></section>}

    {sections.length > 0 && <section className="sp-main"><div className="sp-wrap sp-main-grid">
      <article className="sp-content">
        {sections.map((s, i) => {
          const level = Number(String(s.headingLevel || 1).replace(/\D/g, '')) || 1;
          const Tag = `h${Math.min(6, Math.max(1, level))}`;
          const cta = s.cta && typeof s.cta === 'object' ? s.cta : { text: s.ctaText, href: s.ctaHref };
          const layout = s.layout || '';
          const imgSide = s.imageUrl && (layout === 'image-left' || s.imagePosition === 'left') ? 'left' : s.imageUrl && (layout === 'image-right' || s.imagePosition === 'right') ? 'right' : '';
          return <section key={s.id || i} id={s._anchor} className={`sp-sec ${imgSide ? 'with-img ' + imgSide : ''} ${layout === 'cta' ? 'is-cta' : ''}`}>
            <div className="sp-sec-body">
              {s.heading && <Tag>{s.heading}</Tag>}
              {s.html && <div className="sp-prose" dangerouslySetInnerHTML={{ __html: s.html }} />}
              {cta?.text && <SmartLink className="sp-btn small" href={cta.href || '#enquiry'}>{cta.text}</SmartLink>}
            </div>
            {s.imageUrl && <div className="sp-sec-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.imageUrl} alt={s.imageAlt || s.heading || ''} loading="lazy" />
            </div>}
          </section>;
        })}
      </article>
      <aside className="sp-aside">
        <div className="sp-appointment"><div className="sp-toc-card">
          <h2>Book an Appointment</h2>
          <LandingEnquiry landingPage={p.slug || 'seo-landing-page'} />
        </div></div>
        <div className="sp-toc"><div className="sp-toc-card">
        <h2>On this page</h2>
        <ol>{sections.filter((s) => s.heading).map((s, i) => <li key={i}><a href={`#${s._anchor}`}>{s.heading}</a></li>)}</ol>
        </div></div>
      </aside>
    </div></section>}

    {faqs.length > 0 && <section className="sp-block alt"><div className="sp-wrap sp-narrow">
      <div className="sp-section-title"><h2>Frequently Asked Questions</h2></div>
      <div className="sp-faqs">
        {faqs.map((f, i) => {
          const open = openFaq === i;
          return <div key={f.id || i} className={`sp-faq ${open ? 'open' : ''}`}>
            <button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? -1 : i)}><span>{f.question}</span><i aria-hidden="true">{open ? '−' : '+'}</i></button>
            {open && <div className="sp-faq-a sp-prose" dangerouslySetInnerHTML={{ __html: f.answerHtml || f.answer || '' }} />}
          </div>;
        })}
      </div>
    </div></section>}

    {showQuickHomeServices && <section className="sp-block sp-quick-services"><div className="sp-wrap"><div className="sp-section-title"><h2>Quick Home Services</h2><p>Everything your home needs — one call away.</p></div><div className="sp-quick-grid">{services.concat(DEFAULT_SERVICES).slice(0, 10).map((s, i) => <Link key={`${s.slug}-${i}`} href={`/Services/all/${s.slug}`}><strong>{s.title}</strong></Link>)}</div></div></section>}

    {showConstructionServices && services.length > 0 && <section className="sp-block"><div className="sp-wrap">
      <div className="sp-section-title"><h2>Construction Services</h2><p>Explore dependable services for planning, building and protecting your property.</p></div>
      <div className="sp-cards">
        {services.map((s) => <Link key={s.id || s.slug} className="sp-card" href={`/Services/all/${s.slug}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.image && <img src={s.image} alt={s.title} loading="lazy" />}
          <div><strong>{s.title}</strong>{s.description && <p>{String(s.description).slice(0, 110)}</p>}<span>Learn more →</span></div>
        </Link>)}
      </div>
    </div></section>}

    {showFreePlanningTool && <section className="sp-calculator"><div className="sp-wrap"><strong>Construction Budget Calculator</strong><p>Plan your project budget before you begin.</p><a className="sp-btn small" href="/calculator">Try the calculator →</a></div></section>}

    {links.length > 0 && <section className="sp-block"><div className="sp-wrap">
      <div className="sp-section-title"><h2>Related Links</h2></div>
      <div className="sp-links">
        {links.map((l, i) => <SmartLink key={i} className="sp-link" href={linkHref(l)}>{l.title || l.href || l.slug}<span>→</span></SmartLink>)}
      </div>
    </div></section>}

    <section className="sp-final"><div className="sp-wrap">
      <h2>Ready to get started with MTBoss?</h2>
      <p>Talk to our experts today for a free consultation and a transparent quote.</p>
      <div className="sp-cta-row center">
        <a className="sp-btn white" href="#enquiry">Get Free Quote</a>
        {phone && <a className="sp-btn ghost" href={`tel:${String(phone).replace(/[^+\d]/g, '')}`}>Call {phone}</a>}
      </div>
    </div></section>

    {showFooter && <footer className="sp-footer"><div className="sp-wrap sp-footer-grid">
      <div><strong>MTBOSS</strong><p>Reliable construction, design and property services for your next project.</p></div>
      <div><strong>Quick Links</strong><Link href="/">Home</Link><Link href="/Services/all">Services</Link><Link href="/contact">Contact</Link></div>
      <div><strong>Services</strong><Link href="/Services/all/construction">Construction</Link><Link href="/Services/all/interior-design">Interior Design</Link><Link href="/Services/all/waterproofing">Waterproofing</Link></div>
    </div></footer>}

    <style>{CSS}</style>
  </div>;
}

const CSS = `
.sp-root{container-type:inline-size;background:#fff;color:#0b1629;font-family:inherit;line-height:1.6}
.sp-root *{box-sizing:border-box}
.sp-wrap{max-width:1180px;margin:0 auto;padding:0 20px}
.sp-narrow{max-width:860px}
.sp-crumbs{background:#f3f7ff;border-bottom:1px solid #dbe6fb;padding:10px 0;font-size:14px}
.sp-crumbs a{color:#1677ff;text-decoration:none}.sp-crumbs span{margin:0 8px;color:#7b8aa5}.sp-crumbs strong{color:#0b1629;font-weight:600}
.sp-hero{background:linear-gradient(135deg,#0b1629 0%,#0f2a57 55%,#1677ff 140%);color:#fff;padding:56px 0}
.sp-hero-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:36px;align-items:center}
.sp-badge{display:inline-block;background:rgba(22,119,255,.25);border:1px solid rgba(255,255,255,.3);padding:4px 14px;border-radius:999px;font-size:13px;font-weight:600;margin-bottom:14px}
.sp-hero h1{font-size:clamp(28px,4.2vw,44px);line-height:1.15;margin:0 0 12px;font-weight:800}
.sp-sub{font-size:19px;margin:0 0 10px;color:#cfe0ff}
.sp-desc{margin:0 0 22px;color:#b6c8ea}
.sp-cta-row{display:flex;flex-wrap:wrap;gap:12px}.sp-cta-row.center{justify-content:center}
.sp-btn{display:inline-flex;align-items:center;justify-content:center;background:#fff;color:#1677ff;border:1px solid #b9d3ff;padding:12px 24px;border-radius:10px;font-weight:700;text-decoration:none;cursor:pointer;transition:.15s}
.sp-btn:hover{background:#1677ff;border-color:#1677ff;color:#fff}
.sp-btn.ghost{background:transparent;border-color:rgba(255,255,255,.55);color:#fff}.sp-btn.ghost:hover{background:rgba(255,255,255,.12)}
.sp-btn.white{background:#fff;color:#1677ff;border-color:#b9d3ff}.sp-btn.white:hover{background:#1677ff;color:#fff;border-color:#1677ff}
.sp-btn.small{padding:8px 18px;font-size:14px;margin-top:8px}
.sp-hero-img img{width:100%;max-height:380px;object-fit:cover;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);display:block}
.sp-stats{background:#fff;border-bottom:1px solid #e6edf9}
.sp-stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;padding-top:26px;padding-bottom:26px}
.sp-stat{text-align:center}.sp-stat strong{display:block;font-size:30px;color:#1677ff;font-weight:800}.sp-stat span{color:#52627f;font-size:14px}
.sp-main{padding:48px 0}
 .sp-main-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
.sp-sec{margin-bottom:34px;scroll-margin-top:90px}
.sp-sec.with-img{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center}
.sp-sec.with-img.left .sp-sec-img{order:-1}
.sp-sec.is-cta{background:#f3f7ff;border:1px solid #cfe0ff;border-radius:14px;padding:22px}
.sp-sec h2{font-size:28px;color:#0b1629;margin:0 0 10px}.sp-sec h3{font-size:22px;margin:0 0 8px}.sp-sec h4{font-size:18px;margin:0 0 8px}
.sp-sec-img img{width:100%;border-radius:12px;display:block}
.sp-prose{color:#33425e}.sp-prose p{margin:0 0 12px}.sp-prose ul,.sp-prose ol{padding-left:22px;margin:0 0 12px}
.sp-prose a{color:#1677ff}.sp-prose img{max-width:100%;border-radius:8px}
.sp-prose table{border-collapse:collapse;width:100%;margin:0 0 14px}.sp-prose th,.sp-prose td{border:1px solid #dbe6fb;padding:8px 10px;text-align:left}.sp-prose th{background:#f3f7ff}
.sp-prose blockquote{border-left:4px solid #1677ff;margin:0 0 12px;padding:4px 14px;background:#f3f7ff}
.sp-aside{display:grid;gap:16px;align-content:start;position:sticky;top:24px;max-height:calc(100vh - 48px);overflow:auto}
.sp-toc{min-height:0}
.sp-toc-card{background:#f3f7ff;border:1px solid #dbe6fb;border-radius:14px;padding:18px}
.sp-appointment .sp-toc-card{background:#fff;padding:16px}.sp-appointment h2{font-size:22px;border-bottom:1px solid #e1e8f2;padding-bottom:10px;margin:0 0 12px}
.sp-appointment .max-w-sm{max-width:none}.sp-appointment form{display:grid;gap:8px}.sp-appointment form>div{gap:8px!important}.sp-appointment label{font-size:12px!important}.sp-appointment input,.sp-appointment textarea,.sp-appointment select{width:100%;min-height:38px;border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;font-size:12px}.sp-appointment textarea{min-height:62px}.sp-appointment button{width:100%;border:1px solid #b9d3ff;border-radius:8px;padding:10px;background:#fff;color:#1677ff;font-weight:700}.sp-appointment button:hover{background:#1677ff;color:#fff}
.sp-toc ol{max-height:270px;overflow:auto;padding-right:6px}.sp-toc li{background:#fff;border:1px solid #e1e8f2;border-radius:8px;padding:7px 9px;margin-bottom:6px}
.sp-toc h2{font-size:16px;margin:0 0 10px;color:#0b1629}
.sp-toc ol{margin:0;padding-left:18px;font-size:14px}.sp-toc li{margin-bottom:6px}.sp-toc a{color:#1677ff;text-decoration:none}.sp-toc a:hover{text-decoration:underline}
.sp-enquiry{background:linear-gradient(180deg,#f3f7ff,#fff);padding:50px 0}
.sp-section-title{text-align:center;margin-bottom:24px}.sp-section-title h2{font-size:30px;margin:0 0 6px;color:#0b1629}.sp-section-title p{margin:0;color:#52627f}
.sp-block{padding:48px 0}.sp-block.alt{background:#f3f7ff}
.sp-quick-services{background:#fff}.sp-quick-grid{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid #dbe6fb;border-radius:10px;overflow:hidden}.sp-quick-grid a{padding:18px 10px;text-align:center;border:1px solid #e1e8f2;color:#0b1629;text-decoration:none;background:#fff}.sp-quick-grid a:hover{color:#1677ff;background:#f3f7ff}
.sp-calculator{margin:28px auto 0;padding:24px;background:#f3f7ff;border:1px solid #dbe6fb;display:flex;align-items:center;justify-content:space-between;gap:18px;max-width:900px}.sp-calculator strong{font-size:20px}.sp-calculator p{margin:4px 0;color:#52627f}
.sp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}
.sp-card{display:block;background:#fff;border:1px solid #dbe6fb;border-radius:14px;overflow:hidden;text-decoration:none;color:inherit;transition:.15s}
.sp-card:hover{box-shadow:0 10px 26px rgba(22,119,255,.18);transform:translateY(-2px)}
.sp-card img{width:100%;height:140px;object-fit:cover;display:block}.sp-card div{padding:14px}.sp-card strong{display:block;color:#0b1629}.sp-card p{color:#52627f;font-size:14px;margin:6px 0}.sp-card span{color:#1677ff;font-weight:600;font-size:14px}
.sp-faqs{display:grid;gap:10px}
.sp-faq{background:#fff;border:1px solid #dbe6fb;border-radius:12px;overflow:hidden}.sp-faq.open{border-color:#1677ff}
.sp-faq button{width:100%;display:flex;justify-content:space-between;gap:14px;align-items:center;text-align:left;background:none;border:0;padding:15px 18px;font:inherit;font-weight:700;color:#0b1629;cursor:pointer}
.sp-faq i{font-style:normal;font-size:22px;color:#1677ff}.sp-faq-a{padding:0 18px 16px}
.sp-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.sp-link{display:flex;justify-content:space-between;gap:10px;background:#f3f7ff;border:1px solid #dbe6fb;border-radius:10px;padding:12px 16px;color:#0b1629;text-decoration:none;font-weight:600}
.sp-link:hover{border-color:#1677ff;color:#1677ff}
.sp-final{background:linear-gradient(135deg,#0b1629,#1677ff);color:#fff;text-align:center;padding:56px 0}
.sp-final h2{font-size:30px;margin:0 0 8px}.sp-final p{margin:0 0 22px;color:#cfe0ff}
.sp-footer{background:#0b1629;color:#cfe0ff;padding:38px 0}.sp-footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr;gap:28px}.sp-footer strong{display:block;color:#fff;font-size:18px;margin-bottom:10px}.sp-footer p{margin:0;max-width:320px}.sp-footer a{display:block;color:#cfe0ff;text-decoration:none;margin:5px 0}.sp-footer a:hover{color:#fff}
@container (max-width:860px){
 .sp-hero-grid,.sp-main-grid,.sp-sec.with-img{grid-template-columns:1fr}
 .sp-aside{position:static;max-height:none;overflow:visible;order:2}.sp-sec.with-img.left .sp-sec-img{order:0}
 .sp-footer-grid{grid-template-columns:1fr 1fr}
 .sp-hero{padding:36px 0}
}
@container (max-width:520px){
 .sp-wrap{padding:0 14px}.sp-section-title h2,.sp-final h2{font-size:24px}.sp-sec h2{font-size:23px}
 .sp-btn{width:100%}
}
`;
