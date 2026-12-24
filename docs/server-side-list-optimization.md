# MTBOSS server-side list optimization — implementation record

## Scope and completion status

This change implements the modules below. It is **not a completed project-wide rollout**. The generated `list-processing-inventory.md` is a static candidate inventory, not a certification that every module was manually reviewed or optimized. Remaining work is listed explicitly below.

The existing stack is Next.js App Router, React and PostgreSQL through `pg`; there is no Prisma migration or new framework in this change.

## Implemented modules and endpoints

| Module | Endpoint | Change |
| --- | --- | --- |
| Admin blogs | `/api/blogs?all=1` | Replaced fixed 200-row download/browser search with SQL search, category/status filtering, allowlisted sorting, pagination, counts and full-scope facets. |
| SEO blogs | `/api/seo/blogs` | Shared validated list query, stable sorting, full-scope category/author options, single-statement records/counts/facets, page clamping. |
| SEO pages | `/api/seo/pages` | Validated page/search/sort/status, escaped literal search, stable existing sort, count aliases and page clamping; existing creator visibility retained. |
| Admin products | `/api/admin/shop-products` | Validated pagination/sort/search, authorized total and filtered counts, null ordering and page clamping; existing specification/pricing queries retained. |
| Vendor products | `/api/vendor/shop-products` | Replaced unbounded list with SQL filtering/sorting/pagination inside the existing vendor ownership/assignment scope. Detail and variant operations unchanged. |
| Supplier products | `/api/supplier/shop-products` | Replaced unbounded list with SQL filtering/sorting/pagination inside existing supplier/email-linked assignment scope. |
| Admin users | `/api/admin/users` | Replaced full payment aggregates for has-orders/zero-orders filtering with correlated existence checks; payment aggregates restricted to displayed user IDs. Added validated sorting and accurate empty-page counts. |
| CRM parties | `/api/admin/project-management/parties` | Separate authorized/filtered counts, stable SQL sorting, page clamping and page-only project/payment summaries; agent assignment scope preserved. |
| CRM projects | `/api/admin/project-management/projects` | Validated SQL search/status/party filters, stable sorting, accurate counts and page-only payment summaries; existing financial-field permission masking preserved. |
| CRM commissions | `/api/admin/project-management/commissions` | Connected visible table search/sort/pagination to SQL; count and filtered amount remain valid on deleted/empty pages. |
| CRM expenses | `/api/admin/project-management/other-expenses` | Connected visible table category/search/sort/pagination to SQL; preserved legacy packed category/item notes and filtered amount summary. |
| CRM material usage | `/api/admin/project-management/material-used` | Connected visible table material/date filters and pagination to SQL, with validated date ranges and stable sorting. |

## Shared behavior

- `src/lib/list-query.js`: validates integer page/limit, maximum 100 records, 200-character search, allowlisted SQL sort expressions, calendar dates, literal substring patterns, authorized counts and pagination aliases.
- `src/lib/blog-list.js`: one database round trip for blog rows, counts and facets. `NOT MATERIALIZED` CTEs allow PostgreSQL to optimize the bounded page separately from aggregate scans.
- `src/lib/seller-product-list.js`: uses a server-owned authorized subquery before applying seller filters/counts/pagination.
- `src/hooks/useServerList.js`: 350 ms debounce, cancellation on parameter changes/unmount, stale-response guard, timeout and retry, component-local response state.
- `src/app/components/party-project-management/usePmList.js`: corresponding CRM request lifecycle using the existing authenticated API wrapper.
- `src/app/components/ListPagination.jsx`: previous/next, bounded page buttons, page jump, size selector, showing X–Y of Z and current/total pages.
- Existing `total`, `pages`, `pageSize` metadata aliases remain alongside `totalRecords`, `filteredRecords`, `totalPages`, `hasNextPage` and `hasPreviousPage` where migrated.
- Product list controls preserve state in existing URL parameters. Search/filter changes reset page; edit/delete refresh keeps context and clamps invalid pages.

## Frontend files changed

- `src/app/components/content/BlogsManager.jsx`
- `src/app/seo/blogs/page.jsx`
- `src/app/seo/pages/page.jsx`
- `src/app/components/shop/ShopNowManager.jsx`
- `src/app/components/users/UserManagementAdmin.jsx`
- `src/app/components/PartyProjectManagement.jsx`
- `src/app/components/party-project-management/tabs/CommissionTab.jsx`
- `src/app/components/party-project-management/tabs/construction/ExpensesView.jsx`
- `src/app/components/party-project-management/tabs/construction/MaterialUsedView.jsx`
- `src/app/components/projects/PmDashboard.jsx`, `asset-inventory/AssetInventoryView.jsx` and `handlers/projectData.js`: legacy requests asking for 200–1000 entries updated to the same 100-entry cap already enforced by the old API.

Backend files are the twelve endpoint route files listed above, `src/lib/seo-landing-page.js` and the three new list libraries.

## Verification

- `npm test`: 95 tests passed after adding six list-query regression tests to the default suite.
- Additional shop category/variant and SEO regression run: 44 tests passed at that checkpoint (overlaps the default suite; do not add these counts).
- Changed-file ESLint: zero errors, four existing-pattern warnings (three image optimization warnings and one unrelated CRM hook dependency warning).
- `tsc --noEmit --incremental false`: passed. Repository configuration primarily includes TypeScript/generated route files; this is not comprehensive JavaScript type checking.
- `scripts/check-list-queries.mjs`: eight read-only PostgreSQL checks passed, including empty/clamped blog pages, wildcard searches, seller ownership, agent party visibility, SEO ownership, commissions, material usage and unified-user order filtering. These do not replace authenticated HTTP or mutation tests.
- Browser verification blocked: browser host unavailable; native Chrome state capture timed out twice. Mobile/tablet/desktop appearance, rapid typing, mutation flows and Network-tab response verification remain unverified.
- Initial build hit Node's default ~4 GB heap limit. With an 8 GB heap, compilation succeeded in 7.8 minutes, then sandbox worker spawning failed with `EPERM`. An approved build outside the sandbox is being checked separately.

## Actual measurements and database review

`scripts/measure-list-queries.mjs` runs in a read-only transaction with a statement timeout. `list-query-measurements.json` records the samples, existing indexes and a real `EXPLAIN (ANALYZE, BUFFERS)` plan. It contains no row data or credentials.

The measured database had **4 blogs**, so both the old 200-row list and new 20-row page returned 4 rows. In the recorded three-sample run:

| Metric | Previous query | Revised query |
| --- | --- | --- |
| Database call duration | 134.65 / 132.45 / 322.33 ms | 142.12 / 132.95 / 133.96 ms |
| Payload measured | 4,603 bytes (rows only) | 6,305 bytes (rows plus metadata/facets) |
| Rows | 4 | 4 |

These are database-call timings, not HTTP or browser load times. Payloads have different shapes. The small sample and dataset do **not** establish a speedup. An earlier three-round-trip implementation was measured slower and replaced with the single-statement implementation. Large-dataset performance, p95 latency, HTTP response sizes and rendering timings remain unmeasured.

37 existing indexes were inspected across blogs, supplier materials, parties, commissions and SEO pages. No new index is justified by this tiny blog sample alone. No index/schema migration was added or applied. Existing connection pooling is retained.

## Remaining work / limitations

- The remaining candidate modules in the inventory are not migrated or certified: leads and assignments; vendor/supplier/customer/agent administration beyond the shared user/product screens; franchise and contractor panels; bookings/orders/payments/invoices and wallets; notifications/activity logs; public services/properties/jobs/cities; coupons/promotions/categories/material-master administration; most CRM labor/staff/attendance/supplier/payment/inventory/report views and dashboards.
- Some of those endpoints already paginate or aggregate in SQL. Others use capped dropdowns, client filters or large project preload requests. Each consumer needs a semantic review before changing its response contract.
- CRM project summary/detail panels still preload bounded data for multiple tabs. The newly paginated commissions/expenses/usage tables can coexist with those older preload requests; dashboard-wide lazy loading and removal of duplicate preloads are not complete.
- Existing user-list dashboard metadata has a 60-second cache. Comprehensive mutation invalidation across every user-management route is not implemented.
- URL persistence has not been added to every new blog/CRM filter. Existing product URL state and SEO-page behavior are preserved.
- Module-specific filters/sorts beyond those listed above, global rate limiting, public cache invalidation, full-text/trigram indexes and cursor pagination are not a completed rollout.
- Existing public-blog fallback behavior remains outside this change. No mock records were added.
- No production writes, account changes, payments, test record creation/deletion, deployment or end-to-end mutation tests were performed for validation.

## Reproduce and deploy

No new environment variables or database migration commands are required for this change. The measurement/check scripts use the project's existing database configuration without displaying its values.

```powershell
npm test
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-list-queries.mjs
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/measure-list-queries.mjs
node node_modules/typescript/bin/tsc --noEmit --incremental false
node --max-old-space-size=8192 node_modules/next/dist/bin/next build --webpack
```

The direct Next command deliberately does not invoke `npm run prebuild`: this repository's existing `prebuild` runs `migrate:production`. Review that existing migration behavior independently before a production release. After successful staging build, validate each changed role's list and create/edit/delete flow against staging accounts, measure representative larger datasets and then use the project's existing deployment pipeline. Do not treat this record as production-release approval or full project-wide completion.
