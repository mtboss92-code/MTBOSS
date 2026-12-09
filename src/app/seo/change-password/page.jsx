import Link from 'next/link';

export default function ChangePassword() {
  return <main className="seo-content"><div className="seo-card" style={{ maxWidth: 600 }}>
    <h1>Password managed by admin</h1>
    <p className="seo-muted">SEO staff cannot change their own password. Ask an administrator to set a new password from SEO Staff Management.</p>
    <Link className="seo-btn" href="/seo/dashboard">Return to dashboard</Link>
  </div></main>;
}
