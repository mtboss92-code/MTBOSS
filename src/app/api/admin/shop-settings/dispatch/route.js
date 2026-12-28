import {requireRole,unauthorized} from '@/lib/auth';
import pool from '@/lib/db';
import {dispatchSettings,senderFields,senderWarning} from '@/lib/dispatch-settings';
export async function GET(req){
  if(!requireRole(req,'admin')) return unauthorized();
  return Response.json(await dispatchSettings(),{headers:{'Cache-Control':'no-store'}});
}
export async function PUT(req){
  if(!requireRole(req,'admin')) return unauthorized();
  const data=await req.json();
  const sender=Object.fromEntries(senderFields.map(k=>[k,String(data[k] || '').trim()]));
  const invalid=senderWarning(sender) || (sender.logo && (!/^data:image\/(png|jpeg);base64,[\w+/=]+$/.test(sender.logo) || sender.logo.length>180000) && 'Choose a PNG or JPEG logo under 128 KB.') || (senderFields.some(k=>k!=='logo' && sender[k].length>600) && 'Sender fields must be under 600 characters.');
  if(invalid) return Response.json({error:invalid},{status:400});
  await pool.query("INSERT INTO pm_settings(key,value) VALUES ('shipping_sender',$1) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=NOW()",[JSON.stringify(sender)]);
  return Response.json(sender);
}
