'use client';

export default function ListPagination({ pagination, onPage, onLimit, loading = false, className = '' }) {
  const { page = 1, limit = 20, total = 0 } = pagination || {};
  const pages = pagination?.totalPages || pagination?.pages || 1;
  const numbers = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n > 0 && n <= pages).sort((a, b) => a - b);
  return <nav aria-label="List pagination" className={`flex flex-wrap items-center gap-3 text-sm ${className}`}>
    <span>Showing {total ? (page - 1) * limit + 1 : 0}–{Math.min(page * limit, total)} of {total} records</span>
    <button type="button" disabled={loading || page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
    {numbers.map((n) => <button type="button" key={n} aria-current={n === page ? 'page' : undefined} disabled={loading || n === page} onClick={() => onPage(n)}>{n}</button>)}
    <button type="button" disabled={loading || page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    <label>Go to page <input key={page} type="number" min="1" max={pages} defaultValue={page} className="w-20 border rounded bg-transparent" onKeyDown={(e) => {
      if (e.key === 'Enter') { const n = Number(e.currentTarget.value); if (Number.isInteger(n) && n >= 1 && n <= pages) onPage(n); }
    }} aria-label="Go to page and press Enter" /></label>
    <label>Page size <select value={limit} disabled={loading} onChange={(e) => onLimit(Number(e.target.value))} className="border rounded bg-transparent">{[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
    <span>Page {page} of {pages}</span>
  </nav>;
}
