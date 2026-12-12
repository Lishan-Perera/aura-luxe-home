import connectToDatabase from '@/lib/db/mongodb';
import Category from '@/models/Category';
import { MOCK_CATEGORIES } from './mockData';

export async function getCategories() {
  try {
    if (process.env.MONGODB_URI && !process.env.MONGODB_URI.includes('mock:mock')) {
      await connectToDatabase();
      const categories = await Category.find({ isActive: true })
        .sort({ displayOrder: 1 })
        .lean();

      if (categories && categories.length > 0) {
        return categories.map((c: any) => {
          const rawUrl = c.image?.url || '';
          const safeUrl = rawUrl.includes('photo-1540518614846-7ede433c4550')
            ? 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80'
            : rawUrl;
          return {
            ...c,
            _id: c._id.toString(),
            id: c._id.toString(),
            image: c.image ? { ...c.image, url: safeUrl } : c.image,
          };
        });
      }
    }
  } catch (err) {
    console.warn('MongoDB category query fell back to curated catalog:', err);
  }

  return MOCK_CATEGORIES;
}

