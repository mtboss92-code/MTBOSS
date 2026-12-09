import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/agent-auth';

export async function POST(req) {
  const admin = requireAdmin(req);
  if (!admin) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  return NextResponse.json(
    { success: false, error: 'Open this SEO account and set a new password directly.' },
    { status: 410 }
  );
}
