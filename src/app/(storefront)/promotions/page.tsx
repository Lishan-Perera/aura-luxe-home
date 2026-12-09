import Link from 'next/link';
import { ArrowRight, Tag } from 'lucide-react';
import CompactPromoSlider from '@/components/storefront/CompactPromoSlider';
import FlashSaleSection from '@/components/storefront/FlashSaleSection';
import ProductCard from '@/components/storefront/ProductCard';
import { getBanners } from '@/lib/data/banners';
import {
  getProducts,
  getFlashSaleProducts,
  getFlashSaleCampaign,
} from '@/lib/data/products';

export const dynamic = 'force-dynamic';

export default async function PromotionsPage() {
  const [banners, flashSaleProducts, flashSaleCampaign, allProducts] = await Promise.all([
    getBanners(),
    getFlashSaleProducts(),
    getFlashSaleCampaign(),
    getProducts({ limit: 24 }),
  ]);

  const promoProducts = allProducts.filter(
    (p) => (p.compareAtPrice && p.compareAtPrice > p.price) || p.flashSale?.isActive
  );
  const displayProducts = promoProducts.length > 0 ? promoProducts : allProducts.slice(0, 8);

  return (
    <div className="bg-[#FBF8F3] min-h-screen text-[#333333]">
      {/* Page Header */}
      <section className="border-b border-[#D9D9D4] bg-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#123C2F]">
              <Tag className="w-4 h-4" />
              <span>Seasonal Offers & Flash Deals</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold text-[#123C2F]">
              Promotions
            </h1>
            <p className="text-sm text-[#666666] max-w-xl">
              Curated luxury home décor offers, limited-time flash deals, and flexible 3-month Koko installment savings.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#123C2F] hover:underline shrink-0"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Active Promotional Carousel */}
      {banners.length > 0 && <CompactPromoSlider slides={banners} />}

      {/* Flash Sale Section */}
      <FlashSaleSection products={flashSaleProducts} campaign={flashSaleCampaign} />

      {/* Promotional Collection Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-6">
        <div className="flex items-end justify-between border-b border-[#D9D9D4] pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#123C2F]">
              Promotional Picks
            </h2>
            <p className="text-xs sm:text-sm text-[#666666] mt-0.5">
              Special pricing on selected handcrafted pieces.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayProducts.map((product) => (
            <ProductCard key={product.id || product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
