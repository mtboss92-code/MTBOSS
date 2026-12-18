'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { SeoStaffContext } from './components/SeoStaffContext';
import './seo.css';
import './content-manager.css';

const NAV = [
  ['SEO Overview', '/seo/dashboard', 'seo.dashboard.view'],
  ['Manage SEO Pages', '/seo/pages', 'seo.page.view'],
  ['Blogs', '/seo/blogs', 'seo.blog.view'],
  ['Keywords', '/seo/dashboard?view=keywords', 'seo.keyword.view'],
  ['Redirects', '/seo/redirects', 'seo.redirect.view'],
  ['Sitemap', '/seo/sitemap', 'seo.sitemap.view'],
  ['Broken Links', '/seo/audit', 'seo.audit.view'],
  ['SEO Audit', '/seo/audit', 'seo.audit.view'],
  ['Profile', '/seo/profile', 'seo.dashboard.view'],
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
  const visibleLinks = NAV.filter((x) => allowed(x[2]));
  return visibleLinks.map(([label, href], index) => {
    const active = isActive(href, pathname, params) && visibleLinks.findIndex(([, target]) => target === href) === index;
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
    let active = true;
    fetch('/api/seo/auth/session', { cache: 'no-store' }).then(async (r) => {
      const d = await r.json();
      if (!active) return;
      if (!r.ok) { setUser(null); router.replace('/seo/login'); return; }
      setUser(d.user);
    });
    return () => { active = false; };
  }, [pathname, router]);
  if (pathname === '/seo/login' || pathname === '/seo/reset-password') return children;
  const allowed = (p) => user?.permissions?.includes(p);
  async function logout() {
    await fetch('/api/seo/auth/logout', { method: 'POST' });
    setUser(null);
    sessionStorage.removeItem('seo-user');
    router.replace('/seo/login');
  }
  return <div className="seo-shell seo-dashboard-shell">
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
      {pathname.startsWith('/seo/pages') ? (
        <SeoStaffContext.Provider value={user} key={user?.id}>{children}</SeoStaffContext.Provider>
      ) : children}
    </div>
  </div>;
}
