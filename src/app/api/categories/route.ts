import { NextResponse } from 'next/server';
import { getCategories } from '@/lib/data/categories';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json({
      success: true,
      categories: categories.map((c: any) => ({
        id: c.id || c._id,
        name: c.name,
        slug: c.slug,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, categories: [] }, { status: 500 });
  }
}
