import { NextResponse } from 'next/server';
import { runFollowUpReminders } from '@/lib/agent-follow-ups';
import { getPublicAppOrigin } from '@/lib/public-app-url';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const result = await runFollowUpReminders({ origin: getPublicAppOrigin(req) });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Follow-up reminder job failed:', error.message);
    return NextResponse.json({ success: false, error: 'Reminder job failed' }, { status: 500 });
  }
}
