'use client';

import { useState } from 'react';
import Link from 'next/link';
import LandingEnquiry from '@/app/components/home/LandingEnquiry';
import MaterialsEnquiry from '@/app/components/home/MaterialsEnquiry';
import QuickServices from '@/app/components/home/QuickServices';
import Services from '@/app/components/home/Services';
import CalculatorCTA from '@/app/components/home/CalculatorCTA';
import { resolvePageSchema, safeJsonLd } from './seoPageSchema';
import { DEFAULT_SEO_IMAGE } from '@/lib/seo-landing-page';

const slugId = (s = '') => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
function linkHref(link) {
  if (link.href) return link.href;
  if (!link.slug) return '#';
  if (link.type === 'blog') return `/blog/${link.slug}`;
  if (link.type === 'service') return `/Services/all/${link.slug}`;
  if (link.type === 'page') return `/${link.slug}`;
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
  const bannerImage = hero.imageUrl || p.heroImageUrl || p.featuredImageUrl || p.openGraphImageUrl || p.metadata?.featuredImageUrl || p.metadata?.openGraphImageUrl || DEFAULT_SEO_IMAGE;
  const sections = (Array.isArray(p.contentSections) ? p.contentSections : [])
    .filter((s) => s && (s.heading || s.html))
    .map((s, i) => ({ ...s, _anchor: s.anchorId || slugId(s.heading) || `section-${i + 1}` }));
  const faqs = (Array.isArray(p.faqs) ? p.faqs : []).filter((f) => f && f.question);
  const contact = p.contactDetails || {};
  const stats = (Array.isArray(hero.stats) ? hero.stats : []).filter((s) => s && (s.value || s.label));
  const enabled = p.enabledDefaultSections || p.pageSections || {};
  const showQuickHomeServices = enabled.quickHomeServices ?? (p.showQuickHomeServices !== false);
  const showConstructionServices = enabled.constructionServices ?? (p.showConstructionServices !== false);
  const showFreePlanningTool = enabled.freePlanningTool ?? (p.showFreePlanningTool !== false);
  const relatedServices = (Array.isArray(p.relatedServices) ? p.relatedServices : []).filter((s) => s && (s.title || s.label || s.slug));
  const manualServices = (Array.isArray(p.manualServices) ? p.manualServices : (Array.isArray(enabled.manualServices) ? enabled.manualServices : []))
    .filter((s) => s && (s.title || s.href));
  const links = (Array.isArray(p.relatedLinks) ? p.relatedLinks : []).filter((l) => l && (l.title || l.href || l.slug));
  const schema = embedded ? null : resolvePageSchema(p);

  return <div className="sp-root">
    {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />}

    <section className="sp-banner" aria-label="SEO page banner">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={bannerImage} alt={hero.imageAlt || p.featuredImageAlt || p.title || 'MTBOSS service'} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_SEO_IMAGE; }} />
      <div className="sp-banner-overlay" style={{ '--sp-banner-color': hero.backgroundColor || '#0b1629' }}>
        <div className="sp-wrap">
          <div className="sp-banner-content">
            {hero.badge && <span className="sp-banner-badge">{hero.badge}</span>}
            <h1>{h1}</h1>
            {hero.subtitle && <p className="sp-banner-subtitle">{hero.subtitle}</p>}
            {hero.description && <p className="sp-banner-description">{hero.description}</p>}
            {(hero.primaryCtaText || hero.secondaryCtaText || hero.phone) && <div className="sp-banner-actions">
              {hero.primaryCtaText && <SmartLink className="sp-banner-btn primary" href={hero.primaryCtaHref || '#enquiry'}>{hero.primaryCtaText}</SmartLink>}
              {hero.secondaryCtaText && <SmartLink className="sp-banner-btn secondary" href={hero.secondaryCtaHref || '#enquiry'}>{hero.secondaryCtaText}</SmartLink>}
              {!hero.secondaryCtaText && hero.phone && <a className="sp-banner-btn secondary" href={`tel:${String(hero.phone).replace(/[^+\d]/g, '')}`}><span aria-hidden="true">☎</span>{hero.phone}</a>}
            </div>}
          </div>
        </div>
      </div>
    </section>
    <nav className="sp-crumbs" aria-label="Breadcrumb"><div className="sp-wrap">
      <Link href="/">Home</Link><span>/</span><strong>{p.title || h1}</strong>
    </div></nav>
    {stats.length > 0 && <section className="sp-stats"><div className="sp-wrap sp-stats-grid">
      {stats.map((s, i) => <div key={i} className="sp-stat"><strong>{s.value}</strong><span>{s.label}</span></div>)}
    </div></section>}

    <section className="sp-main"><div className="sp-wrap sp-main-grid">
      <article className="sp-content">
        {sections.map((s, i) => {
          const level = Number(String(s.headingLevel || 1).replace(/\D/g, '')) || 1;
          const Tag = `h${Math.min(6, Math.max(1, level))}`;
          const cta = s.cta && typeof s.cta === 'object' ? s.cta : { text: s.ctaText, href: s.ctaHref };
          const layout = s.layout === 'standard' ? 'text' : (s.layout || 'text');
          const imgSide = s.imageUrl && (layout === 'image-left' || s.imagePosition === 'left') ? 'left' : s.imageUrl && (layout === 'image-right' || s.imagePosition === 'right') ? 'right' : '';
          const layoutClass = layout ? `is-${layout}` : '';
          return <section key={s.id || i} id={s._anchor} className={`sp-sec ${imgSide ? 'with-img ' + imgSide : ''} ${layoutClass}`}>
            <div className="sp-sec-body" style={layout === 'highlight' ? { background: '#ecf9f9', color: '#142d38', borderLeft: '4px solid #0f9289', padding: '1.25rem', borderRadius: '0.5rem' } : undefined}>
              {s.heading && <Tag>{s.heading}</Tag>}
              {s.html && <div className="sp-prose" dangerouslySetInnerHTML={{ __html: s.html }} />}
              {cta?.text && <SmartLink className="sp-btn small" href={cta.href || '#enquiry'}>{cta.text}</SmartLink>}
            </div>
            {s.imageUrl && <div className="sp-sec-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.imageUrl || DEFAULT_SEO_IMAGE} alt={s.imageAlt || s.heading || ''} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = DEFAULT_SEO_IMAGE; }} />
            </div>}
          </section>;
        })}
    {(contact.heading || contact.introduction) && <section className="sp-contact-block" aria-labelledby="seo-contact-heading"><div className="sp-wrap sp-contact-inner"><h2 id="seo-contact-heading">{contact.heading || 'Contact MTBOSS'}</h2>{contact.introduction && <p>{contact.introduction}</p>}<ul className="sp-contact-list">
      {contact.phone && <li><strong>Phone:</strong> <a href={`tel:${String(contact.phone).replace(/[^+\d]/g, '')}`}>{contact.phone}</a></li>}
      {contact.whatsappUrl && <li><strong>WhatsApp:</strong> <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer">Chat with MTBOSS on WhatsApp</a></li>}
      {contact.email && <li><strong>Email:</strong> <a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
      {contact.websiteUrl && <li><strong>Website:</strong> <SmartLink href={contact.websiteUrl}>www.mtboss.in</SmartLink></li>}
      {contact.primaryLinkUrl && <li><strong>{contact.primaryLinkTitle || 'Service page'}:</strong> <SmartLink href={contact.primaryLinkUrl}>{contact.primaryLinkUrl}</SmartLink></li>}
      {contact.secondaryLinkUrl && <li><strong>{contact.secondaryLinkTitle || 'Related service'}:</strong> <SmartLink href={contact.secondaryLinkUrl}>{contact.secondaryLinkUrl}</SmartLink></li>}
      {contact.calculatorUrl && <li><strong>Budget Calculator:</strong> <SmartLink href={contact.calculatorUrl}>{contact.calculatorUrl}</SmartLink></li>}
      {contact.galleryUrl && <li><strong>Project Gallery:</strong> <SmartLink href={contact.galleryUrl}>{contact.galleryUrl}</SmartLink></li>}
      {contact.officeAddress && <li><strong>Office Address:</strong> {contact.officeAddress}</li>}
      {contact.freeQuoteText && <li><strong>Free Quote:</strong> {contact.freeQuoteText}</li>}
    </ul>{contact.closingParagraph && <p>{contact.closingParagraph}</p>}</div></section>}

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
      </article>
      <aside className="sp-aside">
        <div id="enquiry" className="sp-appointment"><div className="sp-toc-card">
          <h2>Book an Appointment</h2>
          {hero.formType === 'materials' ? <MaterialsEnquiry landingPage={`${p.title || p.pageTitle || 'SEO page'} | /${p.slug || 'seo-landing-page'}`} materialContext={`${p.focusKeyword || ''} ${p.title || ''} ${hero.h1 || ''} ${p.slug || ''}`} /> : <LandingEnquiry key={hero.formType || 'legacy'} formType={hero.formType || undefined} landingPage={`${p.title || p.pageTitle || 'SEO page'} | /${p.slug || 'seo-landing-page'}`} />}
        </div></div>
        <div className="sp-toc"><div className="sp-toc-card">
        <h2>On this page</h2>
        <ol>{sections.filter((s) => s.heading).map((s, i) => <li key={i}><a href={`#${s._anchor}`}>{s.heading}</a></li>)}</ol>
        </div></div>
      </aside>
    </div></section>

    {links.length > 0 && <section className="sp-block"><div className="sp-wrap">
      <div className="sp-section-title"><h2>Related Links</h2></div>
      <div className="sp-links">
        {links.map((l, i) => <SmartLink key={i} className="sp-link" href={linkHref(l)}>{l.title || l.href || l.slug}<span>→</span></SmartLink>)}
      </div>
    </div></section>}

    {(relatedServices.length > 0 || manualServices.length > 0) && <section className="sp-block"><div className="sp-wrap">
      <div className="sp-section-title"><h2>Featured MTBoss Services</h2></div>
      <div className="sp-links">
        {relatedServices.map((svc, i) => (
          <SmartLink key={`rel-svc-${svc.id || i}`} className="sp-link" href={svc.href || (svc.slug ? `/Services/all/${svc.slug}` : '#')}>
            <span>{svc.label || svc.title}</span><span>→</span>
          </SmartLink>
        ))}
        {manualServices.map((svc, i) => (
          <SmartLink key={`man-svc-${svc.id || i}`} className="sp-link sp-manual-svc-card" href={svc.href || 'https://www.mtboss.in/'}>
            <span>
              <strong>{svc.title || svc.href}</strong>
              {svc.description && <small>{svc.description}</small>}
            </span>
            <span>→</span>
          </SmartLink>
        ))}
      </div>
    </div></section>}

    {showQuickHomeServices && <QuickServices />}

    {showConstructionServices && <Services />}

    {showFreePlanningTool && <CalculatorCTA />}

    <style>{CSS}</style>
  </div>;
}

const CSS = `
.sp-root{container-type:inline-size;background:#fff;color:#0b1629;font-family:inherit;line-height:1.6}
.sp-root *{box-sizing:border-box}
.sp-wrap{max-width:none;width:100%;margin:0 auto;padding:0 40px}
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
.sp-banner{position:relative;width:100%;height:clamp(300px,30vw,450px);overflow:hidden;background:#172033}
.sp-banner img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:center}
.sp-banner::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.4);pointer-events:none}
.sp-banner-overlay{position:absolute;z-index:1;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;text-align:center}
.sp-banner-overlay .sp-wrap{width:100%}
.sp-banner-content{width:100%;max-width:1280px;margin:0 auto;text-align:center}
.sp-banner-overlay h1{max-width:1200px;margin:0 auto;font-family:Georgia,"Times New Roman",serif;font-size:clamp(32px,4.8vw,64px);line-height:1.2;font-weight:400;letter-spacing:.035em;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.35);white-space:normal}
.sp-banner-subtitle{max-width:820px;margin:0 auto 8px;color:#f0f6ff;font-size:clamp(16px,2vw,25px);line-height:1.35;font-weight:600;text-shadow:0 1px 8px rgba(0,0,0,.3)}
.sp-banner-description{max-width:820px;margin:0 auto 22px;color:#dce9f8;font-size:clamp(14px,1.35vw,19px);line-height:1.55;text-shadow:0 1px 6px rgba(0,0,0,.3)}
.sp-banner-badge{display:inline-flex;align-items:center;padding:7px 16px;border:1px solid rgba(255,255,255,.45);border-radius:999px;background:rgba(15,23,42,.35);font-weight:700;color:#fff}
.sp-banner-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}.sp-banner-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 24px;border-radius:10px;font-weight:800;text-decoration:none;transition:.18s ease}
.sp-banner-btn.primary,.sp-banner-btn.secondary{background:#fff!important;color:#0b1629!important;border:1px solid #fff!important}
.sp-banner-btn.primary:hover,.sp-banner-btn.primary:focus-visible,.sp-banner-btn.secondary:hover,.sp-banner-btn.secondary:focus-visible,.sp-banner-btn.is-active{background:#1677ff!important;border-color:#1677ff!important;color:#fff!important}
.sp-banner-btn.secondary{gap:7px}
.sp-intro{background:#fff;padding:38px 0 28px;border-bottom:1px solid #e6edf9}
.sp-intro h1{font-size:clamp(30px,4vw,48px);line-height:1.15;margin:0 0 12px;color:#0b1629;font-weight:800}
.sp-intro .sp-badge{background:#eef5ff;border-color:#b9d3ff;color:#1677ff}
.sp-intro .sp-sub{color:#33425e}.sp-intro .sp-desc{color:#52627f}
.sp-intro .sp-btn.ghost{color:#1677ff;border-color:#b9d3ff}.sp-intro .sp-btn.ghost:hover{color:#fff}
.sp-stats{background:#fff;border-bottom:1px solid #e6edf9}
.sp-stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;padding-top:26px;padding-bottom:26px}
.sp-stat{text-align:center}.sp-stat strong{display:block;font-size:30px;color:#1677ff;font-weight:800}.sp-stat span{color:#52627f;font-size:14px}
.sp-main{padding:12px 0 48px}
.sp-main-grid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:28px;align-items:start}
.sp-content{min-width:0;padding:32px 24px 48px}
.sp-content .sp-sec{margin-bottom:28px}
.sp-content .sp-sec-body > h1{font-size:clamp(26px,2.5vw,36px);line-height:1.25;margin:0 0 16px;color:#111827;font-weight:800}
.sp-content .sp-sec-body > h2{font-size:clamp(24px,2.2vw,32px);line-height:1.3;margin:0 0 16px;color:#111827;font-weight:800}
.sp-content .sp-sec-body > h3{font-size:clamp(20px,1.8vw,26px);line-height:1.35;margin:0 0 14px;color:#111827;font-weight:800}
.sp-content .sp-sec-body > h4{font-size:clamp(18px,1.5vw,22px);line-height:1.35;margin:0 0 12px;color:#111827;font-weight:800}
.sp-content .sp-sec-body > h5,.sp-content .sp-sec-body > h6{font-size:17px;line-height:1.4;margin:0 0 10px;color:#111827;font-weight:800}
.sp-content .sp-prose{font-size:17px;line-height:1.75;color:#374151}
.sp-content .sp-contact-block{padding:32px 0;background:#fff;border:0;border-top:1px solid #e5e7eb}
.sp-content .sp-contact-inner{padding:0}
.sp-content .sp-block.alt{padding:32px 0;background:#fff}
.sp-content .sp-narrow{max-width:none;padding:0}
.sp-sec{margin-bottom:34px;scroll-margin-top:90px}
.sp-sec.with-img{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center}
.sp-sec.with-img.left .sp-sec-img{order:-1}
.sp-sec.is-cta{background:#f3f7ff;border:1px solid #cfe0ff;border-radius:14px;padding:22px}
.sp-sec.is-full-width{background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:22px 24px}
.sp-sec.is-cards .sp-prose ul{list-style:none;padding-left:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.sp-sec.is-cards .sp-prose ul > li{background:#f8fbff;border:1px solid #dbe6fb;border-radius:10px;padding:12px 14px;margin:0}
.sp-sec.is-list .sp-prose ul > li{padding:6px 0;border-bottom:1px dashed #e2e8f0}
.sp-sec.is-checklist .sp-prose ul{list-style:none;padding-left:0;display:grid;gap:8px}
.sp-sec.is-checklist .sp-prose ul > li{position:relative;padding-left:24px;margin:0;display:flex;align-items:flex-start;gap:8px}
.sp-sec.is-checklist .sp-prose ul > li:not(:has(> input[type="checkbox"]))::before{content:'✓';position:absolute;left:0;top:1px;width:18px;height:20px;background:transparent;color:#1677ff;font-size:17px;font-weight:900;display:grid;place-items:center;line-height:1}
.sp-sec.is-checklist .sp-prose input[type="checkbox"]{accent-color:#1677ff;margin:5px 0 0}
.sp-manual-svc-card strong{display:block}.sp-manual-svc-card small{display:block;font-weight:400;font-size:13px;color:#52627f}
.sp-sec-body > h1{font-size:32px;color:#0b1629;margin:0 0 12px;font-weight:800}.sp-sec-body > h2{font-size:28px;color:#0b1629;margin:0 0 10px;font-weight:800}.sp-sec-body > h3{font-size:22px;color:#0b1629;margin:0 0 8px;font-weight:800}.sp-sec-body > h4{font-size:18px;color:#0b1629;margin:0 0 8px;font-weight:800}.sp-sec-body > h5,.sp-sec-body > h6{font-size:16px;color:#0b1629;margin:0 0 8px;font-weight:800}
.sp-sec-img img{width:100%;border-radius:12px;display:block}
.sp-prose{color:#33425e}.sp-prose::after{content:'';display:table;clear:both}.sp-prose p{margin:0 0 12px}
.sp-prose ul{list-style-type:disc;padding-left:24px;margin:0 0 12px}
.sp-prose ol{list-style-type:decimal;padding-left:24px;margin:0 0 12px}
.sp-prose ul ul{list-style-type:circle;margin:6px 0}
.sp-prose ul ul ul{list-style-type:square}
.sp-prose ol ol{list-style-type:lower-alpha;margin:6px 0}
.sp-prose li{margin:4px 0}
.sp-prose ul[data-type="taskList"],.sp-prose ul:has(input[type="checkbox"]){list-style-type:none;padding-left:4px}
.sp-prose li:has(> input[type="checkbox"]),.sp-prose li[data-type="taskItem"]{display:flex;align-items:flex-start;gap:8px}
.sp-prose input[type="checkbox"]{appearance:none;-webkit-appearance:none;width:17px;height:17px;margin:5px 6px 0 0;border:1.5px solid #94a3b8;border-radius:4px;background:#fff;flex:0 0 auto;cursor:default;opacity:1}
.sp-prose input[type="checkbox"]:checked{background:transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%231677ff' stroke-width='2.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2.8 8.6l3.4 3.4 7-7.5'/%3E%3C/svg%3E") center/16px 16px no-repeat;border-color:transparent;opacity:1}
.sp-prose :is(h1,h2,h3,h4,h5,h6){font-weight:400;line-height:1.35;color:#111827}
.sp-prose h1{font-size:clamp(23px,2.1vw,29px);margin:24px 0 12px}
.sp-prose h2{font-size:clamp(21px,1.9vw,26px);margin:22px 0 12px}
.sp-prose h3{font-size:clamp(18px,1.55vw,22px);margin:20px 0 10px}
.sp-prose h4{font-size:clamp(16px,1.35vw,19px);margin:16px 0 8px}
.sp-prose h5,.sp-prose h6{font-size:16px;margin:14px 0 8px}
.sp-prose :is(b,strong){font-weight:700}
.sp-prose a{color:#1677ff}.sp-prose img{max-width:100%;border-radius:8px;height:auto}
.sp-prose img[data-align="left"]{float:left;margin:4px 20px 14px 0;max-width:48%}
.sp-prose img[data-align="right"]{float:right;margin:4px 0 14px 20px;max-width:48%}
.sp-prose img[data-align="center"]{display:block;float:none;margin:14px auto}
.sp-prose table{border-collapse:collapse;width:100%;margin:0 0 14px}.sp-prose th,.sp-prose td{border:1px solid #dbe6fb;padding:8px 10px;text-align:left}.sp-prose th{background:#f3f7ff}
.sp-prose blockquote{border-left:4px solid #1677ff;margin:0 0 12px;padding:4px 14px;background:#f3f7ff}
.sp-aside{display:grid;gap:16px;align-content:start;position:sticky;top:calc(var(--header-height, 80px) + 20px);align-self:start}
.sp-toc{min-height:0}
.sp-toc-card{background:#f3f7ff;border:1px solid #dbe6fb;border-radius:14px;padding:18px}
.sp-appointment{scroll-margin-top:100px}.sp-appointment .sp-toc-card{background:#fff;padding:16px}.sp-appointment h2{font-size:22px;font-weight:700;border-bottom:1px solid #e1e8f2;padding-bottom:10px;margin:0 0 12px}
.sp-appointment .max-w-sm{max-width:none}.sp-appointment form{display:grid;gap:12px}.sp-appointment form>div{gap:12px!important}.sp-appointment label{font-size:12px!important}.sp-appointment input{width:100%;min-height:48px;border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px 12px 44px;font-size:13px;box-sizing:border-box}.sp-appointment select{width:100%;min-height:48px;border:1px solid #cbd5e1;border-radius:8px;padding:12px 36px 12px 14px;font-size:13px;box-sizing:border-box}.sp-appointment textarea{width:100%;min-height:110px;border:1px solid #cbd5e1;border-radius:8px;padding:14px 14px 14px 44px;font-size:13px;box-sizing:border-box;resize:vertical}.sp-appointment button{width:100%;border:1px solid #b9d3ff;border-radius:8px;padding:12px;background:#fff;color:#1677ff;font-weight:700}.sp-appointment button:hover{background:#1677ff;color:#fff}.sp-appointment>div{width:100%;max-width:none}
.sp-appointment [role="tab"]{width:auto!important;border:1px solid #cbd5e1!important;background:#fff!important;color:#0b1629!important}.sp-appointment [role="tab"][aria-selected="true"],.sp-appointment [role="tab"]:hover,.sp-appointment [role="tab"]:focus-visible{background:#1677ff!important;border-color:#1677ff!important;color:#fff!important}
.sp-toc ol{max-height:270px;overflow:auto;padding-right:6px}.sp-toc li{background:#fff;border:1px solid #e1e8f2;border-radius:8px;padding:7px 9px;margin-bottom:6px}
.sp-toc h2{font-size:16px;font-weight:700;margin:0 0 10px;color:#0b1629}
.sp-toc ol{margin:0;padding-left:18px;font-size:14px}.sp-toc li{margin-bottom:6px}.sp-toc a{color:#1677ff;text-decoration:none}.sp-toc a:hover{text-decoration:underline}
.sp-enquiry{background:linear-gradient(180deg,#f3f7ff,#fff);padding:50px 0}
.sp-section-title{text-align:center;margin-bottom:24px}.sp-section-title h2{font-size:30px;font-weight:800;margin:0 0 6px;color:#0b1629}.sp-section-title p{margin:0;color:#52627f}
.sp-block{padding:48px 0}.sp-block.alt{background:#f3f7ff}
.sp-quick-services{background:#fff}.sp-quick-grid{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid #dbe6fb;border-radius:10px;overflow:hidden}.sp-quick-grid a{padding:18px 10px;text-align:center;border:1px solid #e1e8f2;color:#0b1629;text-decoration:none;background:#fff}.sp-quick-grid a:hover{color:#1677ff;background:#f3f7ff}
.sp-calculator{margin:28px auto 0;padding:24px;background:#f3f7ff;border:1px solid #dbe6fb;display:flex;align-items:center;justify-content:space-between;gap:18px;max-width:900px}.sp-calculator strong{font-size:20px}.sp-calculator p{margin:4px 0;color:#52627f}
.sp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}
.sp-card{display:block;background:#fff;border:1px solid #dbe6fb;border-radius:14px;overflow:hidden;text-decoration:none;color:inherit;transition:.15s}
.sp-card:hover{box-shadow:0 10px 26px rgba(22,119,255,.18);transform:translateY(-2px)}
.sp-card img{width:100%;height:140px;object-fit:cover;display:block}.sp-card div{padding:14px}.sp-card strong{display:block;color:#0b1629}.sp-card p{color:#52627f;font-size:14px;margin:6px 0}.sp-card span{color:#1677ff;font-weight:600;font-size:14px}
.sp-faqs{display:grid;gap:10px}
.sp-faq{background:#fff !important;border:1px solid #dbe6fb;border-radius:12px;overflow:hidden;transition:background-color .18s ease,border-color .18s ease,box-shadow .18s ease}
.sp-faq:hover,.sp-faq:focus-within{background:#1677ff !important;border-color:#1677ff;box-shadow:0 8px 20px rgba(22,119,255,.18)}
.sp-faq.open{border-color:#1677ff}
.sp-faq button{width:100%;display:flex;justify-content:space-between;gap:14px;align-items:center;text-align:left;background:#fff !important;border:0;padding:15px 18px;font:inherit;font-weight:700;color:#0b1629;cursor:pointer;transition:background-color .18s ease,color .18s ease}
.sp-faq:hover button,.sp-faq:focus-within button{background:#1677ff !important;color:#fff}
.sp-faq i{font-style:normal;font-size:22px;color:#1677ff;transition:color .18s ease}.sp-faq:hover i,.sp-faq:focus-within i{color:#fff}.sp-faq-a{padding:0 18px 16px;background:#fff;color:#33425e}.sp-faq:hover .sp-faq-a,.sp-faq:focus-within .sp-faq-a{background:#fff;color:#33425e}
.sp-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.sp-contact-block{padding:34px 0;background:#fff;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}.sp-contact-inner{display:block;min-width:0}.sp-contact-block h2{margin:0 0 14px;font-size:30px;font-weight:800;line-height:1.25;color:#0b1629;overflow-wrap:anywhere}.sp-contact-block p{margin:0 0 14px;color:#33425e;max-width:100%;line-height:1.65;overflow-wrap:anywhere}.sp-contact-list{margin:0;padding-left:28px;color:#33425e}.sp-contact-list li{padding-left:2px;margin:0 0 10px;line-height:1.55;overflow-wrap:anywhere;word-break:break-word}.sp-contact-list li:last-child{margin-bottom:0}.sp-contact-list strong{font-weight:700}.sp-contact-list a{color:#1677ff;text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere;word-break:break-word}.sp-contact-list a:hover{color:#0b55c5}
.sp-link{display:flex;justify-content:space-between;gap:10px;background:#f3f7ff;border:1px solid #dbe6fb;border-radius:10px;padding:12px 16px;color:#0b1629;text-decoration:none;font-weight:600}
.sp-link:hover{border-color:#1677ff;color:#1677ff}
.sp-final{background:linear-gradient(135deg,#0b1629,#1677ff);color:#fff;text-align:center;padding:56px 0}
.sp-final h2{font-size:30px;font-weight:800;margin:0 0 8px}.sp-final p{margin:0 0 22px;color:#cfe0ff}
.sp-footer{background:#0b1629;color:#cfe0ff;padding:38px 0}.sp-footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr;gap:28px}.sp-footer strong{display:block;color:#fff;font-size:18px;margin-bottom:10px}.sp-footer p{margin:0;max-width:320px}.sp-footer a{display:block;color:#cfe0ff;text-decoration:none;margin:5px 0}.sp-footer a:hover{color:#fff}
@container (max-width:860px){
 .sp-contact-block{padding:28px 0}.sp-contact-block h2{font-size:clamp(23px,6vw,30px)}
 .sp-hero-grid,.sp-main-grid,.sp-sec.with-img{grid-template-columns:1fr}
 .sp-aside{position:static;max-height:none;overflow:visible;order:2}.sp-sec.with-img.left .sp-sec-img{order:0}
 .sp-footer-grid{grid-template-columns:1fr 1fr}
 .sp-hero{padding:36px 0}
 .sp-banner{height:auto;min-height:clamp(280px,55vw,380px)}
 .sp-banner-overlay{position:relative;inset:auto;min-height:inherit;padding:32px 0}
 .sp-banner-content{min-width:0;overflow-wrap:anywhere}
 .sp-banner-btn{max-width:100%;white-space:normal}
 .sp-banner-overlay h1{font-size:clamp(30px,6vw,44px)}
 .sp-content{padding:28px 12px 36px}
}
@container (max-width:520px){
 .sp-wrap{padding:0 14px}.sp-section-title h2,.sp-final h2{font-size:24px}.sp-sec-body > h2{font-size:23px}
 .sp-btn{width:100%}
 .sp-prose img[data-align="left"],.sp-prose img[data-align="right"]{float:none;max-width:100%;margin:10px auto;display:block}
}
`;
