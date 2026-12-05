'use client';
import { useEffect,useState } from 'react';
export default function Profile(){const [u,setU]=useState(null);useEffect(()=>{fetch('/api/seo/auth/session').then(r=>r.json()).then(d=>setU(d.user))},[]);return <main className="seo-content"><div className="seo-card" style={{maxWidth:700}}><h1>Profile</h1>{u?<dl className="seo-form"><div><strong>Name</strong><p>{u.name}</p></div><div><strong>Login ID</strong><p>{u.loginId}</p></div><div><strong>Email</strong><p>{u.email||'—'}</p></div><div><strong>Phone</strong><p>{u.phone||'—'}</p></div></dl>:<p>Loading…</p>}</div></main>}

