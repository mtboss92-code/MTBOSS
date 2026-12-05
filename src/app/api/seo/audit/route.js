import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSeoStaff } from '@/lib/seo-auth';

export async function GET(req){const staff=await requireSeoStaff(req,'seo.audit.view');if(!staff)return NextResponse.json({success:false,error:'Forbidden'},{status:403});const r=await pool.query(`SELECT id,action,target_type,target_id,old_values,new_values,metadata,created_at FROM seo_audit_logs WHERE actor_type='SEO_STAFF' AND actor_id=$1 ORDER BY created_at DESC LIMIT 200`,[staff.id]);const broken=await pool.query(`SELECT id,entity_type,entity_id,live_fields->>'canonicalUrl' AS url FROM seo_records WHERE COALESCE(live_fields->>'canonicalUrl','')='' OR live_fields->>'canonicalUrl' !~ '^https?://' ORDER BY updated_at DESC LIMIT 100`);return NextResponse.json({success:true,data:r.rows,brokenLinks:broken.rows})}

