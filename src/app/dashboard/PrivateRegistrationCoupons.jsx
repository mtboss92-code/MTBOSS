'use client';
import { useCallback, useEffect, useState } from 'react';

const initial={code:'',description:'',discountType:'fixed',discountValue:'',maximumDiscount:'',minimumAmount:0,applicableRole:'both',assignedEmail:'',assignedMobile:'',validFrom:'',validUntil:'',totalUsageLimit:1,perUserUsageLimit:1};
export default function PrivateRegistrationCoupons(){
  const [items,setItems]=useState([]);const [form,setForm]=useState(initial);const [editing,setEditing]=useState(null);const [status,setStatus]=useState('');const [role,setRole]=useState('');const [query,setQuery]=useState('');const [message,setMessage]=useState('');const [createdCode,setCreatedCode]=useState('');const [history,setHistory]=useState(null);
  const token=()=>typeof window==='undefined'?'':localStorage.getItem('admin-token')||localStorage.getItem('token')||'';
  const api=useCallback(async(url,options={})=>{const r=await fetch(url,{...options,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token()}`,...options.headers}});const d=await r.json();if(!r.ok)throw new Error(d.error||'Request failed');return d;},[]);
  const load=useCallback(async()=>{try{const p=new URLSearchParams({q:query,status,role});setItems((await api(`/api/admin/private-registration-coupons?${p}`)).coupons||[]);}catch(e){setMessage(/private_registration_coupons.*does not exist/i.test(e.message)?'Coupon storage is not initialized yet. Run the database migration to enable this section.':e.message);}},[api,query,status,role]);
  // Loading is an external request; state updates happen when its promise resolves.
  useEffect(()=>{const timer=setTimeout(()=>{load();},0);return()=>clearTimeout(timer);},[load]);
  const submit=async(e)=>{e.preventDefault();setMessage('');setCreatedCode('');try{const result=await api(editing?`/api/admin/private-registration-coupons/${editing}`:'/api/admin/private-registration-coupons',{method:editing?'PATCH':'POST',body:JSON.stringify(form)});setForm(initial);setEditing(null);setCreatedCode(editing?'':result.coupon?.code||'');setMessage(editing?'Coupon updated.':'Coupon created. Copy the code and share it privately.');load();}catch(e){setMessage(e.message);}};
  const act=async(id,action)=>{if(!window.confirm(`Confirm ${action} for this coupon?`))return;try{await api(`/api/admin/private-registration-coupons/${id}`,{method:'PATCH',body:JSON.stringify({action})});load();}catch(e){setMessage(e.message);}};
  const details=async(id)=>{try{const d=await api(`/api/admin/private-registration-coupons/${id}`);setHistory(d);}catch(e){setMessage(e.message);}};
  const edit=async(id)=>{try{const d=await api(`/api/admin/private-registration-coupons/${id}`);const c=d.coupon;setForm({code:c.code,description:c.description||'',discountType:c.discount_type,discountValue:c.discount_value,maximumDiscount:c.maximum_discount??'',minimumAmount:c.minimum_amount,applicableRole:c.applicable_role,assignedEmail:c.assigned_email||'',assignedMobile:c.assigned_mobile||'',validFrom:c.valid_from?new Date(c.valid_from).toISOString().slice(0,16):'',validUntil:c.valid_until?new Date(c.valid_until).toISOString().slice(0,16):'',totalUsageLimit:c.total_usage_limit,perUserUsageLimit:c.per_user_usage_limit});setEditing(id);window.scrollTo({top:0,behavior:'smooth'});}catch(e){setMessage(e.message);}};
  const field=(name,label,type='text',hint='')=><label className="prc-field">{label}<input type={type} value={form[name]??''} onChange={e=>setForm({...form,[name]:e.target.value})} />{hint&&<small>{hint}</small>}</label>;
  const selectField=(label,name,options)=><label className="prc-field">{label}<select value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})}>{options.map(([value,text])=><option key={value} value={value}>{text}</option>)}</select></label>;
  return <section className="private-coupons">
    <header className="prc-header"><div><span className="prc-eyebrow">ADMIN TOOLS</span><h1>Private Registration Coupons</h1><p>Create private discounts for Vendor and Service Provider registration.</p></div><span className="prc-private-badge">Private</span></header>
    {message&&<div role="status" className={message.includes('not initialized')?'prc-alert prc-alert-warning':'prc-alert'}><span>{message}</span>{createdCode&&<div className="prc-code-share"><code>{createdCode}</code><button type="button" onClick={()=>navigator.clipboard?.writeText(createdCode)}>Copy code</button></div>}{message.includes('not initialized')&&<code>npm run migrate:production</code>}</div>}
    <form className="prc-card prc-form" onSubmit={submit}>
      <div className="prc-card-heading"><div><h2>{editing?'Edit unused coupon':'Create coupon'}</h2><p>Only people you share the code with can apply it.</p></div></div>
      <div className="prc-fields">
        {field('code','Coupon code','text','Leave blank to generate a secure code.')}
        {field('description','Internal note','text','Visible to admins only.')}
        {selectField('Discount type','discountType',[['fixed','Fixed amount'],['percentage','Percentage']])}
        {field('discountValue',form.discountType==='percentage'?'Discount percent':'Discount amount','number')}
        {form.discountType==='percentage'&&field('maximumDiscount','Maximum discount amount','number','Optional cap for percentage discounts.')}
        {field('minimumAmount','Minimum registration fee','number')}
        {selectField('Applies to','applicableRole',[['both','Vendor & Service Provider'],['vendor','Service Provider'],['supplier','Vendor']])}
        {field('assignedEmail','Assigned email','email','Optional. Leave blank for unassigned.')}
        {field('assignedMobile','Assigned mobile','tel','Optional. Leave blank for unassigned.')}
        {field('validFrom','Starts','datetime-local')}
        {field('validUntil','Expires','datetime-local')}
        {field('totalUsageLimit','Total uses','number')}
        {field('perUserUsageLimit','Uses per person','number')}
      </div>
      <div className="prc-form-actions"><button className="prc-primary" type="submit">{editing?'Save changes':'Create coupon'}</button>{editing&&<button className="prc-secondary" type="button" onClick={()=>{setEditing(null);setForm(initial);}}>Cancel</button>}</div>
    </form>
    <div className="prc-toolbar"><input aria-label="Search coupons" placeholder="Search code or note" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['active','inactive','expired','used','archived'].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Filter by role" value={role} onChange={e=>setRole(e.target.value)}><option value="">All roles</option><option value="vendor">Service Provider</option><option value="supplier">Vendor</option></select></div>
    <div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',minWidth:900}}><thead><tr>{['Code','Discount','Role','Assigned contact','Validity','Usage','Status','Created by','Actions'].map(x=><th key={x} style={{textAlign:'left',padding:8,borderBottom:'1px solid #ccc'}}>{x}</th>)}</tr></thead><tbody>{items.map(c=><tr key={c.id}><td>{c.code}</td><td>{c.discount_type==='percentage'?`${c.discount_value}%`:`₹${c.discount_value}`}</td><td>{c.applicable_role}</td><td>{c.assigned_email||c.assigned_mobile||'Unassigned'}</td><td>{c.valid_from?new Date(c.valid_from).toLocaleString():'Anytime'} – {c.valid_until?new Date(c.valid_until).toLocaleString():'No expiry'}</td><td>{c.usage_count}/{c.total_usage_limit}</td><td>{c.status}</td><td>{c.created_by_email||'—'}</td><td style={{whiteSpace:'nowrap'}}><button onClick={()=>details(c.id)}>Details / history</button>{Number(c.usage_count)===0&&<button onClick={()=>edit(c.id)}>Edit</button>}{c.status==='active'?<button onClick={()=>act(c.id,'deactivate')}>Deactivate</button>:<button onClick={()=>act(c.id,'activate')}>Activate</button>}<button onClick={()=>act(c.id,'expire')}>Expire</button><button onClick={()=>act(c.id,'delete')}>Delete / archive</button></td></tr>)}</tbody></table></div>
    {history&&<div style={{marginTop:20,padding:16,border:'1px solid #ddd',borderRadius:10}}><button onClick={()=>setHistory(null)}>Close</button><h2>{history.coupon.code} usage history</h2><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(history.history,null,2)}</pre></div>}
  </section>;
}
