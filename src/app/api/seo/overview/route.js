import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';
import { seoPageVisibility } from '@/lib/seo-page-access';
import { ownsSeoPage } from '@/lib/seo-policy';

const EMPTY_COUNTS = { total: 0, drafts: 0, pending: 0, published: 0 };

export async function GET(req) {
  const staff = await requireSeoStaff(req, 'seo.dashboard.view');
  if (!staff) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });

  const canViewPages = staff.permissions?.includes('seo.page.view');
  const canViewBlogs = staff.permissions?.includes('seo.blog.view');
  const pageParams = [];
  const scope = seoPageVisibility(staff, pageParams);

  try {
    const [pageCountsResult, blogCountsResult, recentPagesResult, recentBlogsResult] = await Promise.all([
      canViewPages ? pool.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS drafts,
                COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending,
                COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS published
           FROM seo_landing_pages p
          WHERE ${scope}`, pageParams
      ) : Promise.resolve({ rows: [EMPTY_COUNTS] }),
      canViewBlogs ? pool.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS drafts,
                COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending,
                COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS published
           FROM blogs`
      ) : Promise.resolve({ rows: [EMPTY_COUNTS] }),
      canViewPages ? pool.query(
        `SELECT id, title, slug, status, updated_at, created_by_staff
           FROM seo_landing_pages p
          WHERE ${scope}
          ORDER BY updated_at DESC
          LIMIT 15`, pageParams
      ) : Promise.resolve({ rows: [] }),
      canViewBlogs ? pool.query(
        `SELECT id, title, slug, status, updated_at
           FROM blogs
          ORDER BY updated_at DESC
          LIMIT 15`
      ) : Promise.resolve({ rows: [] }),
    ]);

    const pageCounts = pageCountsResult.rows[0] || EMPTY_COUNTS;
    const blogCounts = blogCountsResult.rows[0] || EMPTY_COUNTS;
    const recent = [
      ...recentPagesResult.rows.map(({ created_by_staff, ...item }) => ({
        ...item, type: 'SEO Page',
        href: ownsSeoPage(staff, created_by_staff) && staff.permissions.includes('seo.page.edit')
          ? `/seo/pages/${item.id}` : `/seo-page-preview/${item.id}`,
      })),
      ...recentBlogsResult.rows.map((item) => ({ ...item, type: 'Blog', href: `/seo/blogs?edit=${item.id}` })),
    ].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, 15);

    return NextResponse.json({
      success: true,
      counts: {
        seoPages: Number(pageCounts.total || 0),
        blogs: Number(blogCounts.total || 0),
        drafts: Number(pageCounts.drafts || 0) + Number(blogCounts.drafts || 0),
        pending: Number(pageCounts.pending || 0) + Number(blogCounts.pending || 0),
        published: Number(pageCounts.published || 0) + Number(blogCounts.published || 0),
      },
      recent,
    });
  } catch (error) {
    console.error('Load SEO overview error:', error);
    const schemaMissing = ['42P01', '42703'].includes(error?.code);
    return NextResponse.json(
      { success: false, error: schemaMissing ? 'SEO database schema is not ready.' : 'Could not load the SEO overview.' },
      { status: schemaMissing ? 503 : 500 }
    );
  }
}
