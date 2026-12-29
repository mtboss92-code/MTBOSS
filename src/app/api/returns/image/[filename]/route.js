import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const runtime = 'nodejs';
// These are existing public uploads. Serve runtime-created files without the build-time public asset manifest.
export async function GET(req, { params }) {
  const { filename } = await params;
  if (!/^return-[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(filename)) return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(join(process.cwd(), 'public', 'uploads', 'returns', filename));
    const ext = filename.split('.').pop().toLowerCase();
    return new Response(bytes, { headers: {
      'Content-Type': ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : `image/${ext}`,
      'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff',
    } });
  } catch { return new Response(null, { status: 404 }); }
}
