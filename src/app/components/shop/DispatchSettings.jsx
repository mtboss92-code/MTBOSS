'use client';
import { useEffect, useState } from 'react';
const names={name:'Legal business name',dispatch_address:'Dispatch address',return_address:'Return address (if different)',city:'City',state:'State',pin_code:'Sender PIN code',contact:'Contact number',gstin:'GSTIN'};
export default function DispatchSettings({headers,button,needsSender,onSaved}){
  const [sender,setSender]=useState(null),[editing,edit]=useState(false),[message,setMessage]=useState('');
  useEffect(()=>{let active=true;
    const token=localStorage.getItem('token') || localStorage.getItem('admin-token');
    fetch('/api/admin/shop-settings/dispatch',{headers:token?{Authorization:'Bearer '+token}:{}}).then(async r=>{if(!r.ok)throw Error();return r.json();}).then(s=>{if(active)setSender(s);}).catch(()=>{if(active)setMessage('Could not load dispatch settings.');});
    return ()=>{active=false;};
  },[]);
  async function save(e){
    e.preventDefault();
    try{const res=await fetch('/api/admin/shop-settings/dispatch',{method:'PUT',headers:headers(),body:JSON.stringify(sender)});
      const data=await res.json();if(!res.ok)throw Error(data.error);setSender(data);edit(false);setMessage('Dispatch address saved.');onSaved();
    }catch(err){setMessage(err.message);}
  }
  return <div><button style={button} onClick={()=>edit(!editing)}>Configure Dispatch Address</button>
    {sender && (!sender.dispatch_address || !sender.pin_code || !sender.city || !sender.state) && <p>Enter the address the parcel ships from. The delivery PIN belongs to the customer.</p>}
    {message && <p role="status">{message}</p>}
    {(editing || needsSender) && <form onSubmit={save} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:8,padding:'12px 0'}}>
      {Object.entries(names).map(([key,name])=><label key={key}>{name}{['name','dispatch_address','city','state','pin_code'].includes(key) ? ' *' : ''}<input required={['name','dispatch_address','city','state','pin_code'].includes(key)} pattern={key==='pin_code'?'[1-9][0-9]{5}':undefined} inputMode={key==='pin_code'?'numeric':undefined} maxLength={key==='pin_code'?6:600} style={button} value={sender?.[key] || ''} onChange={e=>setSender({...sender,[key]:e.target.value})}/></label>)}
      <label>Logo (PNG or JPEG)<input type="file" accept="image/png,image/jpeg" onChange={e=>{const f=e.target.files[0];if(!f)return;if(f.size>131072){setMessage('Choose a logo under 128 KB.');return;}const r=new FileReader();r.onload=()=>setSender(s=>({...s,logo:r.result}));r.readAsDataURL(f);}}/></label>
      <button style={button}>{needsSender ? 'Save and continue to label' : 'Save dispatch address'}</button>
    </form>}</div>;
}
