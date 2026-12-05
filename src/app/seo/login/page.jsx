'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import '../seo.css';

export default function SeoLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ login: '', password: '', remember: false });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const res = await fetch('/api/seo/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to sign in.');
      sessionStorage.setItem('seo-user', JSON.stringify(data.user));
      router.replace(data.redirectTo || '/seo/dashboard');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  return <main className="seo-login">
    <form className="seo-login-card seo-form" onSubmit={submit}>
      <div><div className="seo-brand" style={{color:'#162033',padding:0}}>MT<span>BOSS</span></div><h1>SEO Staff Login</h1><p className="seo-muted">Sign in to your permission-restricted SEO workspace.</p></div>
      {error && <div className="seo-alert" role="alert">{error}</div>}
      <label>Login ID or email<input className="seo-input" autoComplete="username" required value={form.login} onChange={e=>setForm({...form,login:e.target.value})}/></label>
      <label>Password<div style={{display:'flex',gap:8}}><input className="seo-input" type={show?'text':'password'} autoComplete="current-password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><button type="button" className="seo-btn secondary" onClick={()=>setShow(!show)} aria-label={show?'Hide password':'Show password'}>{show?'Hide':'Show'}</button></div></label>
      <label className="seo-check"><input type="checkbox" checked={form.remember} onChange={e=>setForm({...form,remember:e.target.checked})}/>Remember me on this device</label>
      <button className="seo-btn" disabled={loading}>{loading?'Signing in…':'Sign in'}</button>
      <p className="seo-muted" style={{textAlign:'center'}}><Link href="/login">Use another account type</Link></p>
    </form>
  </main>;
}

