/** Shared list contract. SQL identifiers must come from server-owned maps only. */
export class ListQueryError extends Error {
  constructor(message) { super(message); this.status = 400; }
}

export function listText(value, name = 'search', max = 200) {
  const text = String(value ?? '').trim();
  if (text.length > max || text.includes('\0')) throw new ListQueryError(`Invalid ${name}`);
  return text;
}

export function readListQuery(params, { sorts = { created_at: 'created_at' }, defaultSort = 'created_at', defaultOrder = 'desc', defaultLimit = 20 } = {}) {
  function integer(value, fallback, name, max) {
    if (value == null || value === '') return fallback;
    if (!/^\d+$/.test(String(value))) throw new ListQueryError(`Invalid ${name}`);
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 1 || number > max) throw new ListQueryError(`Invalid ${name}`);
    return number;
  }
  const page = integer(params.get('page'), 1, 'page', 10000000);
  const limit = integer(params.get('limit') ?? params.get('pageSize'), defaultLimit, 'limit (1–100)', 100);
  const sortBy = params.get('sortBy') || params.get('sort') || defaultSort;
  const sortOrder = (params.get('sortOrder') || params.get('order') || defaultOrder).toLowerCase();
  if (!Object.hasOwn(sorts, sortBy)) throw new ListQueryError('Invalid sort field');
  if (!['asc', 'desc'].includes(sortOrder)) throw new ListQueryError('Invalid sort direction');
  return { page, limit, offset: (page - 1) * limit, search: listText(params.get('search') ?? params.get('q')), sortBy, sortOrder, orderSql: `${sorts[sortBy]} ${sortOrder.toUpperCase()} NULLS LAST` };
}

export function listPagination(page, limit, totalRecords, filteredRecords = totalRecords) {
  const totalPages = Math.max(1, Math.ceil(Number(filteredRecords) / limit));
  const current = Math.min(page, totalPages);
  return { page: current, limit, pageSize: limit, totalRecords: Number(totalRecords), filteredRecords: Number(filteredRecords), total: Number(filteredRecords), totalPages, pages: totalPages, hasNextPage: current < totalPages, hasPreviousPage: current > 1 };
}

export function containsPattern(value) {
  return `%${value.replace(/[\\%_]/g, '\\$&')}%`;
}

export function listDate(value, name = 'date') {
  if (value == null || value === '') return null;
  const text = String(value);
  const parsed = new Date(`${text}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
    throw new ListQueryError(`Invalid ${name}`);
  }
  return text;
}

/** Separate counts keep metadata available even after deleting the last row on a page. */
export async function queryList(db, { from, select, scope = 'TRUE', scopeParams = [], filters = [], filterParams = [], query, tieBreaker = 'id' }) {
  const params = [...scopeParams, ...filterParams];
  const where = [scope, ...filters].map((item) => `(${item})`).join(' AND ');
  const count = await db.query(`SELECT (SELECT COUNT(*) FROM ${from} WHERE ${scope}) AS total_records, COUNT(*) AS filtered_records FROM ${from} WHERE ${where}`, params);
  const pagination = listPagination(query.page, query.limit, count.rows[0].total_records, count.rows[0].filtered_records);
  const result = await db.query(`SELECT ${select} FROM ${from} WHERE ${where} ORDER BY ${query.orderSql}, ${tieBreaker} ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [...params, query.limit, (pagination.page - 1) * query.limit]);
  return { data: result.rows, pagination };
}
