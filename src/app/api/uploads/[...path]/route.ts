import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
};

export async function GET(
  _req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const segments = params?.path || [];
    if (segments.length === 0) {
      return new NextResponse('Not Found', { status: 404 });
    }

    const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
    const targetPath = path.resolve(uploadsRoot, ...segments);

    // Prevent directory traversal outside public/uploads
    if (!targetPath.startsWith(uploadsRoot + path.sep)) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    const stat = await fs.promises.stat(targetPath).catch(() => null);
    if (!stat || !stat.isFile()) {
      return new NextResponse('Image not found', { status: 404 });
    }

    const fileBuffer = await fs.promises.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(fileBuffer.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('Dynamic upload serve error:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
