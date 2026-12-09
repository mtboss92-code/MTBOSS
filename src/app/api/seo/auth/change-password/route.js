import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { success: false, error: 'Only an administrator can change an SEO staff password.' },
    { status: 403 }
  );
}
