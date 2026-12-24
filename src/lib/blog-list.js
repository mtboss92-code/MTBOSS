import { containsPattern, listText, ListQueryError, listPagination, readListQuery } from './list-query.js';

const SORTS = { title: 'title', name: 'title', created_at: 'created_at', updated_at: 'updated_at', publish_date: 'publish_date', category: 'category', status: 'status' };
const FIELDS = `id, external_id, slug, title, excerpt, category, tags, author_name, status, publish_date, read_time,
 cover_image, featured_image_alt, focus_keyword, meta_title, meta_description, meta_keywords,
 updated_at, created_at, rejection_comment, is_published, views_count`;

// The caller must enforce admin or seo.blog.view before invoking this function.
export async function listManagedBlogs(db, params, { admin = false } = {}) {
  const query = readListQuery(params, { sorts: SORTS, defaultSort: admin ? 'created_at' : 'updated_at' });
  const filters = [];
  const values = [];
  const bind = (value) => { values.push(value); return `$${values.length}`; };
  const status = listText(params.get('status'), 'status', 30).toUpperCase();
  if (status && !['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'SCHEDULED', 'REJECTED', 'VALIDATION_FAILED', 'ARCHIVED'].includes(status)) throw new ListQueryError('Invalid status');
  if (status) filters.push(`status = ${bind(status)}`);
  const category = listText(params.get('category'), 'category');
  const author = listText(params.get('author'), 'author');
  if (category) filters.push(`LOWER(category) = LOWER(${bind(category)})`);
  if (author) filters.push(`author_name ILIKE ${bind(containsPattern(author))}`);
  if (query.search) {
    const token = bind(containsPattern(query.search));
    filters.push(`(title ILIKE ${token} OR slug ILIKE ${token} OR category ILIKE ${token} OR author_name ILIKE ${token})`);
  }
  const scope = admin || status === 'ARCHIVED' ? 'TRUE' : "status <> 'ARCHIVED'";
  const where = filters.length ? filters.map((f) => `(${f})`).join(' AND ') : 'TRUE';
  const limitToken = `$${values.length + 1}`;
  const pageToken = `$${values.length + 2}`;
  const result = await db.query(`WITH scoped AS NOT MATERIALIZED (
    SELECT ${FIELDS} FROM blogs WHERE ${scope}
  ), matched AS NOT MATERIALIZED (
    SELECT * FROM scoped WHERE ${where}
  ), meta AS (
    SELECT COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS drafts,
      COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending,
      COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS published,
      COUNT(*) FILTER (WHERE status = 'VALIDATION_FAILED')::int AS failed,
      array_agg(DISTINCT category) FILTER (WHERE category IS NOT NULL) AS categories,
      array_agg(DISTINCT author_name) FILTER (WHERE author_name IS NOT NULL) AS authors
    FROM scoped
  ), matched_count AS (SELECT COUNT(*)::int AS filtered FROM matched)
  SELECT meta.*, matched_count.filtered,
    COALESCE((SELECT json_agg(page_rows) FROM (
      SELECT * FROM matched ORDER BY ${query.orderSql}, id ASC
      LIMIT ${limitToken} OFFSET ((LEAST(${pageToken}::bigint, GREATEST(1, CEIL(matched_count.filtered::numeric / ${limitToken}))) - 1) * ${limitToken})::bigint
    ) page_rows), '[]'::json) AS data
  FROM meta CROSS JOIN matched_count`, [...values, query.limit, query.page]);
  const { categories = [], authors = [], filtered, data, ...counts } = result.rows[0];
  return { data, pagination: listPagination(query.page, query.limit, counts.total, filtered), counts, facets: { categories: categories || [], authors: authors || [] } };
}
