import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/db/mongodb';
import Banner from '@/models/Banner';
import { CURATED_PROMO_SLIDES } from '@/lib/data/banners';

export const dynamic = 'force-dynamic';

function parseEndOfDay(dateVal: any): Date | null {
  if (!dateVal) return null;
  const str = String(dateVal).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return new Date(`${str}T23:59:59.999Z`);
  }
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Ensures curated promotional slides are persisted in MongoDB before first write/edit/delete
 * so existing showcase slides do not vanish when an admin adds or edits a banner.
 */
async function ensureCuratedBannersSeeded() {
  const existingCount = await Banner.countDocuments();
  if (existingCount > 0) return;

  await Banner.insertMany(
    CURATED_PROMO_SLIDES.map((s, idx) => ({
      title: s.title,
      subtitle: s.subtitle || '',
      badgeText: s.badgeText || '',
      ctaText: s.ctaText || 'Shop Now',
      ctaLink: s.ctaLink || '/shop',
      image: { url: s.desktopImage, public_id: '' },
      mobileImage: { url: s.mobileImage || s.desktopImage, public_id: '' },
      displayOrder: s.displayOrder || idx + 1,
      isActive: true,
      startDate: null,
      endDate: null,
    }))
  );
}

// GET: Retrieve all banners for admin management
export async function GET() {
  try {
    let banners: any[] = [];
    if (process.env.MONGODB_URI && !process.env.MONGODB_URI.includes('mock:mock')) {
      try {
        await connectToDatabase();
        banners = await Banner.find().sort({ displayOrder: 1, createdAt: -1 }).lean();
      } catch (dbErr) {
        console.warn('DB banners read fallback:', dbErr);
      }
    }

    if (banners.length === 0) {
      return NextResponse.json({
        success: true,
        banners: CURATED_PROMO_SLIDES.map((s, idx) => ({
          _id: s.id,
          id: s.id,
          title: s.title,
          subtitle: s.subtitle,
          badgeText: s.badgeText,
          ctaText: s.ctaText,
          ctaLink: s.ctaLink,
          image: { url: s.desktopImage, public_id: '' },
          mobileImage: { url: s.mobileImage || s.desktopImage, public_id: '' },
          displayOrder: s.displayOrder || idx + 1,
          isActive: true,
          startDate: null,
          endDate: null,
          isCuratedTemplate: true,
        })),
      });
    }

    return NextResponse.json({
      success: true,
      banners: banners.map((b) => ({
        ...b,
        _id: b._id.toString(),
        id: b._id.toString(),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching admin banners:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Create a new promotional banner
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      subtitle,
      badgeText,
      ctaText,
      ctaLink,
      desktopImageUrl,
      desktopPublicId,
      mobileImageUrl,
      mobilePublicId,
      displayOrder,
      isActive,
      startDate,
      endDate,
    } = body;

    if (!desktopImageUrl || !desktopImageUrl.trim()) {
      return NextResponse.json({ error: 'Banner image is required' }, { status: 400 });
    }

    await connectToDatabase();
    await ensureCuratedBannersSeeded();

    const orderNum = Number(displayOrder) || (await Banner.countDocuments()) + 1;
    const resolvedTitle = title && title.trim() ? title.trim() : `Banner #${orderNum}`;

    const banner = await Banner.create({
      title: resolvedTitle,
      subtitle: subtitle?.trim() || '',
      badgeText: badgeText?.trim() || '',
      ctaText: ctaText?.trim() || 'Shop Now',
      ctaLink: ctaLink?.trim() || '/shop',
      image: {
        url: desktopImageUrl.trim(),
        public_id: desktopPublicId || '',
      },
      mobileImage: {
        url: mobileImageUrl?.trim() || desktopImageUrl.trim(),
        public_id: mobilePublicId || '',
      },
      displayOrder: orderNum,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      startDate: startDate ? new Date(startDate) : null,
      endDate: parseEndOfDay(endDate),
    });

    revalidatePath('/');
    revalidatePath('/promotions');

    return NextResponse.json(
      {
        success: true,
        message: 'Promotional banner created successfully.',
        banner: {
          ...banner.toObject(),
          id: banner._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating banner:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PUT: Update an existing promotional banner
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      title,
      subtitle,
      badgeText,
      ctaText,
      ctaLink,
      desktopImageUrl,
      desktopPublicId,
      mobileImageUrl,
      mobilePublicId,
      displayOrder,
      isActive,
      startDate,
      endDate,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Banner ID is required' }, { status: 400 });
    }

    await connectToDatabase();
    await ensureCuratedBannersSeeded();

    const updateFields: any = {};
    if (title !== undefined) updateFields.title = title.trim();
    if (subtitle !== undefined) updateFields.subtitle = subtitle.trim();
    if (badgeText !== undefined) updateFields.badgeText = badgeText.trim();
    if (ctaText !== undefined) updateFields.ctaText = ctaText.trim();
    if (ctaLink !== undefined) updateFields.ctaLink = ctaLink.trim();
    if (desktopImageUrl) {
      updateFields.image = {
        url: desktopImageUrl.trim(),
        public_id: desktopPublicId || '',
      };
    }
    if (mobileImageUrl !== undefined) {
      updateFields.mobileImage = {
        url: mobileImageUrl?.trim() || updateFields.image?.url || '',
        public_id: mobilePublicId || '',
      };
    }
    if (displayOrder !== undefined) updateFields.displayOrder = Number(displayOrder);
    if (isActive !== undefined) updateFields.isActive = Boolean(isActive);
    if (startDate !== undefined) updateFields.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) updateFields.endDate = parseEndOfDay(endDate);

    let banner: any = null;

    if (mongoose.Types.ObjectId.isValid(id) && String(id).length === 24) {
      banner = await Banner.findByIdAndUpdate(id, { $set: updateFields }, { new: true });
    } else {
      const template = CURATED_PROMO_SLIDES.find((s) => s.id === id);
      if (template) {
        banner = await Banner.findOneAndUpdate(
          { title: template.title },
          { $set: updateFields },
          { new: true }
        );
      }
    }

    if (!banner) {
      return NextResponse.json({ error: 'Banner not found' }, { status: 404 });
    }

    revalidatePath('/');
    revalidatePath('/promotions');

    return NextResponse.json({
      success: true,
      message: 'Banner updated successfully.',
      banner: {
        ...banner.toObject(),
        id: banner._id.toString(),
      },
    });
  } catch (error: any) {
    console.error('Error updating banner:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE: Remove a promotional banner
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Banner ID is required' }, { status: 400 });
    }

    await connectToDatabase();
    await ensureCuratedBannersSeeded();

    if (mongoose.Types.ObjectId.isValid(id) && String(id).length === 24) {
      await Banner.findByIdAndDelete(id);
    } else {
      const template = CURATED_PROMO_SLIDES.find((s) => s.id === id);
      if (template) {
        await Banner.findOneAndDelete({ title: template.title });
      }
    }

    revalidatePath('/');
    revalidatePath('/promotions');

    return NextResponse.json({
      success: true,
      message: 'Banner deleted successfully.',
    });
  } catch (error: any) {
    console.error('Error deleting banner:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
