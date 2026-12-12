import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import ProductCard from '@/components/storefront/ProductCard';
import CompactPromoSlider from '@/components/storefront/CompactPromoSlider';
import FlashSaleSection from '@/components/storefront/FlashSaleSection';
import { getBanners } from '@/lib/data/banners';
import { getCategories } from '@/lib/data/categories';
import {
  getProducts,
  getFlashSaleProducts,
  getFlashSaleCampaign,
} from '@/lib/data/products';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const [banners, categories, flashSaleProducts, flashSaleCampaign, allProducts] =
    await Promise.all([
      getBanners(),
      getCategories(),
      getFlashSaleProducts(),
      getFlashSaleCampaign(),
      getProducts(),
    ]);

  const bestSellers = allProducts.slice(0, 4);
  const newArrivals =
    allProducts.filter((p) => p.isNewArrival).length >= 4
      ? allProducts.filter((p) => p.isNewArrival).slice(0, 4)
      : allProducts.slice(2, 6);

  // Show only 20% of all catalog items in the Shop All preview section
  const shopAllPreviewCount = Math.max(1, Math.ceil(allProducts.length * 0.2));
  const shopAllPreview = allProducts.slice(0, shopAllPreviewCount);

  return (
    <div className="bg-[#FBF8F3] text-[#333333]">
      <div className="bg-white">
        {/* 1. COMPACT PROMOTIONAL CAROUSEL (Top of homepage below navigation) */}
        <CompactPromoSlider slides={banners} />

        {/* 2. SHOP BY CATEGORY (Compact Small-Card Layout) */}
        <section id="categories" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#123C2F]">
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-[#666666] mt-0.5">
                Explore pieces curated for every room in your home.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#123C2F] hover:underline"
            >
              <span>Browse All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-3">
            {categories.slice(0, 6).map((cat: any) => (
              <Link
                key={cat.id || cat._id}
                href={`/shop?category=${cat.id || cat._id}`}
                className="group flex flex-col bg-white border border-[#D9D9D4] rounded-lg sm:rounded-xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#123C2F]/40 transition-all"
              >
                <div className="relative aspect-[4/3.1] w-full bg-[#E9EDE7] overflow-hidden">
                  <Image
                    src={
                      cat.image?.url ||
                      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 15vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-2 py-2 sm:px-2.5 sm:py-2 flex items-center justify-between gap-1">
                  <h3 className="text-[11px] sm:text-xs font-semibold text-[#123C2F] truncate">
                    {cat.name}
                  </h3>
                  <ArrowRight className="w-3 h-3 text-[#123C2F] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 3. FLASH SALE SECTION (Directly after Shop by Category) */}
      <FlashSaleSection products={flashSaleProducts} campaign={flashSaleCampaign} />

      {/* 5. BEST-SELLING PRODUCTS */}
      <section className="bg-white border-b border-[#D9D9D4] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#123C2F]">
                Best-Selling Pieces
              </h2>
              <p className="text-sm text-[#666666] mt-1">
                Our most loved designs for modern Sri Lankan interiors.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#123C2F] hover:underline"
            >
              <span>View All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {bestSellers.map((prod) => (
              <ProductCard key={prod.id || prod._id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#123C2F]">
              New Arrivals
            </h2>
            <p className="text-sm text-[#666666] mt-1">
              Freshly crafted designs for contemporary living.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#123C2F] hover:underline"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {newArrivals.map((prod) => (
            <ProductCard key={prod.id || prod._id} product={prod} />
          ))}
        </div>
      </section>

      {/* 7. SHOP ALL PREVIEW (Shows 20% of all items + centered View All button) */}
      <section className="bg-white border-t border-[#D9D9D4] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#123C2F]">
              Shop All
            </h2>
            <p className="text-sm text-[#666666] mt-1">
              A curated preview of our collection — explore the full catalog below.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {shopAllPreview.map((prod) => (
              <ProductCard key={prod.id || prod._id} product={prod} />
            ))}
          </div>

          <div className="pt-4 flex justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-[#123C2F] hover:bg-[#0D2E24] text-white text-sm font-semibold transition-colors shadow-xs"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
