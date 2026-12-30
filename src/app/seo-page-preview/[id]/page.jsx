'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import SeoLandingPageTemplate from '@/app/components/seo-pages/SeoLandingPageTemplate';
import { keywordDraftPreview } from '@/app/seo/components/keywordDraftPreview';
import { normalizePage, readJson, statusMeta } from '@/app/seo/components/seoPageShared';

export default function SeoPageStandalonePreview() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [canEdit, setCanEdit] = useState(false);
  const [keywordLayout,setKeywordLayout] = useState(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    async function loadPage() {
      setLoading(true);
      setError('');
      try {
        const previewKey = new URLSearchParams(window.location.search).get('preview');
        if (previewKey && /^[a-z0-9-]+$/i.test(previewKey)) {
          const session = await fetch('/api/seo/auth/session', { signal: controller.signal, cache: 'no-store' });
          const { user } = await readJson(session);
          if (!session.ok || !user?.id) throw new Error('Sign in to view this draft.');
          if (controller.signal.aborted) return;
          const storageKey = `mtboss-seo-preview-${user.id}-${previewKey}`;
          const draft = localStorage.getItem(storageKey);
          if (draft) {
            const parsed = JSON.parse(draft);
            if (parsed.externalId?.startsWith('hardcoded:/')) setKeywordLayout(await keywordDraftPreview(parsed.id,Object.fromEntries((parsed._importFields || []).map(k=>[k,parsed[k]]))));
            setCanEdit(true);
            setPage(normalizePage(parsed));
            setLoading(false);
            window.setTimeout(() => {
              try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
            }, 15000);
            return;
          }
        }
        const response = await fetch(`/api/seo/pages/${encodeURIComponent(id)}`, { signal: controller.signal });
        const json = await readJson(response);
        if (!response.ok || json.success === false) throw new Error(json.error || 'Could not load this SEO page.');
        setCanEdit(json.canEdit === true);
        if (json.data.externalId?.startsWith('hardcoded:/')) setKeywordLayout(await keywordDraftPreview(json.data.id,json.editorial?.draft));
        setPage(normalizePage({...json.data,...json.editorial?.draft}));
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message || 'Could not load this SEO page.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadPage();
    return () => controller.abort();
  }, [id]);

  if (loading) return <main className="preview-state"><div><span className="preview-spinner" aria-hidden="true" /><h1>Loading page preview…</h1><p>Preparing the complete SEO page.</p></div><style>{STATE_CSS}</style></main>;

  if (error) return <main className="preview-state"><div><h1>Preview unavailable</h1><p>{error}</p><Link className="preview-button" href="/seo/pages">Back to SEO pages</Link></div><style>{STATE_CSS}</style></main>;

  const [statusLabel, statusTone] = statusMeta(page.status);
  return <main className="standalone-preview">
    <header className="preview-toolbar">
      <div className="preview-heading">
        <span className="preview-kicker">SEO page preview</span>
        <strong>{page.title || 'Untitled page'}</strong>
        <span className="preview-path">/{page.slug}</span>
      </div>
      <div className="preview-actions">
        <span className={`preview-status ${statusTone}`}>{statusLabel}</span>
        {canEdit && <Link className="preview-button secondary" href={page._editHref || `/seo/pages/${id}`}>Edit page</Link>}
        <button className="preview-button" type="button" onClick={() => { if (window.history.length > 1) router.back(); else window.close(); }}>Back</button>
      </div>
    </header>
    {keywordLayout || <SeoLandingPageTemplate page={page} />}
    <style>{PREVIEW_CSS}</style>
  </main>;
}

const STATE_CSS = `
html,body{margin:0;min-height:100%;background:#f4f7fb;color:#0b1629}
.preview-state{min-height:100vh;display:grid;place-items:center;padding:24px;font-family:Arial,sans-serif;text-align:center}
.preview-state>div{width:min(520px,100%);background:#fff;border:1px solid #dbe3ef;border-radius:18px;padding:36px;box-shadow:0 18px 50px rgba(15,35,68,.12)}
.preview-state h1{margin:12px 0 8px;font-size:26px}.preview-state p{margin:0 0 22px;color:#62708a}
.preview-spinner{display:inline-block;width:34px;height:34px;border:4px solid #dbe8ff;border-top-color:#1677ff;border-radius:50%;animation:preview-spin .7s linear infinite}
.preview-button{display:inline-flex;align-items:center;justify-content:center;border:1px solid #1677ff;border-radius:9px;padding:10px 16px;background:#1677ff;color:#fff;text-decoration:none;font-weight:700;cursor:pointer}
@keyframes preview-spin{to{transform:rotate(360deg)}}
`;

const PREVIEW_CSS = `
html,body{margin:0;min-height:100%;background:#fff}
.standalone-preview{min-height:100vh}
.preview-toolbar{position:sticky;top:0;z-index:1000;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:12px 22px;background:rgba(255,255,255,.96);border-bottom:1px solid #dbe3ef;box-shadow:0 4px 18px rgba(15,35,68,.08);backdrop-filter:blur(12px);font-family:Arial,sans-serif}
.preview-heading{min-width:0;display:grid;grid-template-columns:auto minmax(0,auto);align-items:center;column-gap:10px;row-gap:2px}
.preview-kicker{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#1677ff}
.preview-heading strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#0b1629}
.preview-path{grid-column:1/-1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#62708a;font-size:13px}
.preview-actions{display:flex;align-items:center;gap:8px;flex:0 0 auto}
.preview-status{padding:6px 10px;border-radius:999px;background:#edf2f8;color:#42516c;font-size:12px;font-weight:800;text-transform:capitalize}.preview-status.green{background:#e8f8ed;color:#087a32}.preview-status.orange,.preview-status.amber{background:#fff4d8;color:#8a5900}.preview-status.red{background:#ffe9e7;color:#b42318}.preview-status.blue{background:#e7f1ff;color:#0958d9}
.preview-button{display:inline-flex;align-items:center;justify-content:center;border:1px solid #1677ff;border-radius:9px;padding:9px 14px;background:#1677ff;color:#fff;text-decoration:none;font:700 14px Arial,sans-serif;cursor:pointer}.preview-button.secondary{background:#fff;color:#1677ff}
@media(max-width:680px){.preview-toolbar{align-items:flex-start;padding:10px 12px}.preview-kicker,.preview-path,.preview-status{display:none}.preview-heading{display:block;padding-top:9px;max-width:44vw}.preview-actions{gap:6px}.preview-button{padding:8px 10px;font-size:12px}}
`;
