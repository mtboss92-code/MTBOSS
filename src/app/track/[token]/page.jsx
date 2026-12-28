'use client';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {Package} from 'lucide-react';
import './tracking.css';

const money=v=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(v);
const date=v=>new Date(v).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'});
const label=v=>String(v || '').replaceAll('_',' ');
function Products({items}){
  return <section><h2>Items ordered</h2>{items.map((p,i)=><article key={i}>
    <div className="productPic">{p.image ? <Image unoptimized src={p.image} alt={p.name} width={80} height={80} />:<Package aria-label="Product" />}</div>
    <div><small>{[p.category,p.subcategory].filter(Boolean).join(' / ')}</small><h3>{p.name}</h3>
    {p.variant && <p>{p.variant}</p>}{Object.entries(p.specs).filter(([,v])=>v && typeof v!=='object').map(([k,v])=><span className="spec" key={k}>{label(k)} ? {String(v)}</span>)}
    {p.sku && <p>SKU {p.sku}</p>}<p>Qty {p.quantity} {p.unit && !String(p.quantity).toLowerCase().endsWith(p.unit.toLowerCase()) && p.unit}
    {p.price!=null && <> ? {money(p.price)} per unit</>}</p>{p.total!=null && <strong>{money(p.total)}</strong>}</div></article>)}</section>;
}
function Summary({s}){
  const rows=[['Item subtotal',s.subtotal],['Discount',s.discount && -Number(s.discount)],['Shipping',s.shipping],['Wallet applied',s.wallet && -Number(s.wallet)],['GST',s.tax],['Grand total',s.total],['COD due',s.cod]];
  return <section><h2>Order summary</h2><dl>{rows.filter(([,v])=>v!=null).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{money(v)}</dd></div>)}</dl><p>{[s.method,s.status].filter(Boolean).join(' ? ')}</p></section>;
}
export default function TrackPage(){
  const {token}=useParams();
  const [result,setResult]=useState(null);
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/tracking/'+encodeURIComponent(token),{cache:'no-store',signal:controller.signal}).then(async r=>{
      const data=await r.json();if(!r.ok) throw Error(data.error);setResult({token,...data});
    }).catch(e=>{if(!controller.signal.aborted)setResult({token,error:e.message});});
    return ()=>controller.abort();
  },[token]);
  if(result?.token!==token || result.error) return <main className="orderTrack"><section role="status">{result?.token===token?result.error:'Loading order details?'}</section></main>;
  const {shipment:s,details:d}=result;
  return <main className="orderTrack"><header><Image src="/logo.png" width={60} height={60} alt="MTBOSS"/><div><h1>Order Details</h1><p>{s.reference} ? Placed {date(s.placed_at)}</p></div><strong>{label(s.order_status)}</strong></header>
    <div className={d ? "trackColumns" : undefined}><div>
    {d?<Products items={d.items}/>:<section><h2>Your order</h2><p>Sign in with the account used to place this order to see items, payment and delivery details.</p><Link className="verifyOrder" href={'/login?redirect='+encodeURIComponent('/track/'+token)}>Verify to view order details</Link></section>}
    </div>
    {d && <aside><Summary s={d.summary}/><section><h2>Delivery details</h2><b>{d.address.name}</b><p>{[d.address.address,d.address.line2,d.address.city,d.address.state,d.address.pin].filter(Boolean).join(', ')}</p><p>{d.address.phone}</p></section></aside>}
    </div></main>;
}
