'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import './seo.css';

const NAV = [
  ['SEO Overview', '/seo/dashboard', 'seo.dashboard.view'],
  ['Manage SEO Pages', '/seo/pages', 'seo.page.view'],
  ['Page SEO', '/seo/dashboard?type=PAGE', 'seo.page.view'],
  ['Blog SEO', '/seo/dashboard?type=BLOG', 'seo.blog.view'],
  ['Blogs', '/seo/blogs', 'seo.blog.view'],
  ['Product SEO', '/seo/dashboard?type=PRODUCT', 'seo.product.view'],
  ['Service SEO', '/seo/dashboard?type=SERVICE', 'seo.service.view'],
  ['Keywords', '/seo/dashboard?view=keywords', 'seo.keyword.view'],
  ['Redirects', '/seo/redirects', 'seo.redirect.view'],
  ['Sitemap', '/seo/sitemap', 'seo.sitemap.view'],
  ['Broken Links', '/seo/audit', 'seo.audit.view'],
  ['SEO Audit', '/seo/audit', 'seo.audit.view'],
  ['Profile', '/seo/profile', 'seo.dashboard.view'],
  ['Change Password', '/seo/change-password', 'seo.dashboard.view'],
];

function isActive(href, pathname, params) {
  const [path, query] = href.split('?');
  if (query) {
    if (pathname !== path) return false;
    const want = new URLSearchParams(query);
    for (const [k, v] of want.entries()) if (params.get(k) !== v) return false;
    return true;
  }
  if (path === '/seo/dashboard') return pathname === path && !params.get('type') && !params.get('view');
  if (path === '/seo/pages') return pathname === path || pathname.startsWith('/seo/pages/');
  // Duplicate hrefs (audit) – highlight only the first matching label
  return pathname === path;
}

function SeoNav({ allowed, onNavigate }) {
  const pathname = usePathname();
  const params = useSearchParams();
  let auditUsed = false;
  return NAV.filter((x) => allowed(x[2])).map(([label, href]) => {
    let active = isActive(href, pathname, params);
    if (href === '/seo/audit' && active) { if (auditUsed) active = false; auditUsed = true; }
    return <Link key={href + label} className={active ? 'active' : ''} href={href} onClick={onNavigate}>{label}</Link>;
  });
}

export default function SeoLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (pathname === '/seo/login' || pathname === '/seo/reset-password') return;
    fetch('/api/seo/auth/session').then(async (r) => {
      const d = await r.json();
      if (!r.ok) { router.replace('/seo/login'); return; }
      setUser(d.user);
      if (d.user.mustChangePassword && pathname !== '/seo/change-password') router.replace('/seo/change-password');
    });
  }, [pathname, router]);
  if (pathname === '/seo/login' || pathname === '/seo/reset-password') return children;
  const allowed = (p) => user?.permissions?.includes(p);
  async function logout() {
    await fetch('/api/seo/auth/logout', { method: 'POST' });
    sessionStorage.removeItem('seo-user');
    router.replace('/seo/login');
  }
  return <div className="seo-shell">
    {open && <div className="seo-mobile-overlay" onClick={() => setOpen(false)} />}
    <aside className={`seo-side ${open ? 'open' : ''}`}>
      <div className="seo-brand">MT<span>BOSS</span> SEO</div>
      <nav className="seo-nav">
        <Suspense fallback={null}><SeoNav allowed={allowed} onNavigate={() => setOpen(false)} /></Suspense>
        <button className="seo-logout" onClick={logout}>Logout</button>
      </nav>
    </aside>
    <div className="seo-main">
      <header className="seo-top">
        <button className="seo-btn secondary seo-menu" onClick={() => setOpen(true)}>Menu</button>
        <strong>SEO Workspace</strong>
        <span className="seo-muted">{user?.name || 'Loading…'}</span>
      </header>
      {children}
    </div>
  </div>;
}
