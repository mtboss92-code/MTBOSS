import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import BlogArticle from '@/app/blog/BlogArticle';
import Navbar from '@/app/components/layout/Navbar';
import Footer from '@/app/components/layout/Footer';
import '@/app/blog/blog.css';

export const dynamic = 'force-dynamic';

export default async function SeoBlogPreviewPage({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(String(id))) notFound();
  const result = await pool.query('SELECT * FROM blogs WHERE id = $1 LIMIT 1', [id]);
  const blog = result.rows[0];
  if (!blog) notFound();
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 24 }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 20px 12px', color: '#667085', fontSize: 13 }}>
          Blog preview · {String(blog.status || 'DRAFT').toLowerCase()}
        </div>
        <BlogArticle blog={blog} />
      </main>
      <Footer />
    </>
  );
}
