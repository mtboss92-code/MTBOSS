import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, unauthorized } from '@/lib/auth';
import { createInitializationGuard, handleApiError } from '@/lib/api-utils';

const ensureAvatarColumn = createInitializationGuard(async () => {
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT');
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW()');
});

const MAX_BYTES = 5 * 1024 * 1024;

function failure(error, status) {
  return NextResponse.json({ success: false, error }, { status });
}

async function imageType(file) {
  const header = Buffer.from(await file.slice(0, 12).arrayBuffer());
  if (header.toString('hex', 0, 3) === 'ffd8ff') return 'image/jpeg';
  if (header.toString('hex', 0, 8) === '89504e470d0a1a0a') return 'image/png';
  if (header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function POST(req) {
  const decoded = requireRole(req, 'user');
  if (!decoded) return unauthorized();

  try {
    const form = await req.formData().catch(() => null);
    const file = form?.get('file');
    if (!file || typeof file === 'string' || !file.size) return failure('Choose a photo to upload.', 400);
    if (file.size > MAX_BYTES) return failure('Photo is too large. Max 5 MB.', 413);
    // Cropping can change the format without updating the picker filename.
    const type = await imageType(file);
    if (!type) return failure('Choose a JPG, PNG or WebP photo.', 415);

    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim();
    if (!cloud || !preset) return failure('Profile photo storage is not configured.', 503);

    await ensureAvatarColumn();
    const body = new FormData();
    body.append('file', file.slice(0, file.size, type), 'avatar.' + type.split('/')[1]);
    body.append('upload_preset', preset);
    body.append('folder', 'MTBOSS/avatars');

    let avatarUrl;
    try {
      const response = await fetch('https://api.cloudinary.com/v1_1/' + encodeURIComponent(cloud) + '/image/upload', {
        method: 'POST', body, signal: AbortSignal.timeout(45000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || typeof data?.secure_url !== 'string' || !data.secure_url.startsWith('https://')) {
        console.error('[avatar] Cloudinary rejected upload', response.status, data?.error?.message);
        return failure('Photo storage could not save this image. Try another photo or retry later.', 502);
      }
      avatarUrl = data.secure_url;
    } catch (error) {
      if (error.name === 'TimeoutError') return failure('Photo storage timed out. Please retry.', 504);
      return failure('Photo storage is temporarily unavailable. Please retry.', 502);
    }
    const result = await pool.query(
      `UPDATE users SET avatar_url = $1, updated_at = NOW() WHERE id = $2
       RETURNING id, email, name, phone, avatar_url, created_at`,
      [avatarUrl, decoded.id]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: { ...result.rows[0], role: 'user' } });
  } catch (error) {
    return handleApiError(error);
  }
}
