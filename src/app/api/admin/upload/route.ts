import { NextRequest, NextResponse } from 'next/server';
import { uploadToCloudinary } from '@/lib/cloudinary';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
];

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg'];

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const rawFolder = String(formData.get('folder') || 'products').toLowerCase();
    const folder = rawFolder === 'banners' ? 'banners' : 'products';

    if (!file) {
      return NextResponse.json({ error: 'No image file was provided for upload' }, { status: 400 });
    }

    const extLower = path.extname(file.name || '').toLowerCase();
    const isMimeAllowed = file.type ? ALLOWED_MIME_TYPES.includes(file.type.toLowerCase()) : false;
    const isExtAllowed = ALLOWED_EXTENSIONS.includes(extLower);

    if (!isMimeAllowed && !isExtAllowed) {
      return NextResponse.json(
        {
          error: `Unsupported image format (${file.type || extLower || 'unknown'}). Supported formats: JPG, PNG, WEBP, GIF, AVIF.`,
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds maximum allowed limit of 15 MB.`,
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. If valid Cloudinary credentials exist (non-demo), attempt Cloudinary upload
    const isCloudinaryConfigured = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET &&
        !process.env.CLOUDINARY_CLOUD_NAME.includes('demo') &&
        process.env.CLOUDINARY_API_KEY !== '123456789012345'
    );

    if (isCloudinaryConfigured) {
      try {
        const uploadResult = await uploadToCloudinary(buffer, folder);

        if (uploadResult && uploadResult.url) {
          return NextResponse.json({
            success: true,
            storage: 'cloudinary',
            url: uploadResult.url,
            secure_url: uploadResult.url,
            public_id: uploadResult.public_id,
            image: {
              url: uploadResult.url,
              public_id: uploadResult.public_id,
              alt: file.name,
              size: file.size,
              format: uploadResult.format || extLower.replace('.', '') || 'webp',
            },
          });
        }
      } catch (cloudErr: any) {
        console.warn('Cloudinary upload attempt failed, falling back to local storage:', cloudErr.message);
      }
    }

    // 2. Local disk storage fallback: Write to public/uploads/<folder>/
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', folder);
    await fs.promises.mkdir(uploadsDir, { recursive: true });

    const safeExt = isExtAllowed ? extLower : `.${(file.type || 'image/jpeg').split('/')[1] || 'jpg'}`;
    const rawBase = path.basename(file.name || 'image', path.extname(file.name || ''));
    const baseName = rawBase.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60) || 'img';
    const prefix = folder === 'banners' ? 'banner' : 'prod';
    const uniqueFileName = `${prefix}_${Date.now()}_${baseName}${safeExt}`;
    const filePath = path.join(uploadsDir, uniqueFileName);

    await fs.promises.writeFile(filePath, buffer);

    const publicUrl = `/api/uploads/${folder}/${uniqueFileName}`;
    const publicId = `local-${path.basename(uniqueFileName, safeExt)}`;

    return NextResponse.json({
      success: true,
      storage: 'local',
      url: publicUrl,
      secure_url: publicUrl,
      public_id: publicId,
      image: {
        url: publicUrl,
        public_id: publicId,
        alt: file.name,
        size: file.size,
        format: safeExt.replace('.', ''),
      },
    });
  } catch (error: any) {
    console.error('Upload handler error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred while uploading the image' },
      { status: 500 }
    );
  }
}
