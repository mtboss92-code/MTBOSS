import Link from 'next/link';
import '../seo.css';

export default function ResetPassword() {
  return <main className="seo-login"><div className="seo-login-card seo-form">
    <h1>Contact your administrator</h1>
    <p className="seo-muted">For security, only an administrator can reset an SEO staff password.</p>
    <Link className="seo-btn" href="/seo/login">Return to SEO login</Link>
  </div></main>;
}
