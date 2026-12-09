'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatLKR } from '@/lib/utils';
import { MockProduct } from '@/lib/data/mockData';
import { useStoreContact } from '@/lib/hooks/useStoreContact';
import { WhatsAppIcon } from '@/components/storefront/ProductInquiryModal';

interface ProductCardProps {
  product: MockProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { whatsapp: storeWhatsapp } = useStoreContact();

  const primaryImage =
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';

  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  const kokoInstallment = Math.ceil(product.price / 3);
  const variantLabel = product.variants?.[0]?.title ? ` (${product.variants[0].title})` : '';
  const orderMessage = `Hello Aura Luxe Home, I would like to order:\n• Product: ${product.title}${variantLabel}\n• Price: ${formatLKR(product.price)}\n• Quantity: 1\n\nPlease confirm availability and delivery details.`;
  const whatsappOrderHref = `https://wa.me/${storeWhatsapp}?text=${encodeURIComponent(orderMessage)}`;

  return (
    <div className="group flex flex-col bg-white border border-[#D9D9D4] rounded-xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#123C2F]/40 transition-all">
      {/* Top Product Image with Top-Left Pill Badges */}
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#FBF8F3] block"
      >
        <Image
          src={primaryImage}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {(product.isNewArrival || discountPercent > 0) && (
          <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 z-10">
            {product.isNewArrival && (
              <span className="px-2 py-0.5 rounded-full bg-[#123C2F] text-white text-[10px] font-bold uppercase tracking-wide shadow-xs">
                NEW
              </span>
            )}
            {discountPercent > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#0D2E24] text-[#FBF8F3] text-[10px] font-bold uppercase tracking-wide shadow-xs">
                {discountPercent}% OFF
              </span>
            )}
          </div>
        )}
      </Link>

      {/* Card Body (Screenshot-Matched Compact Hierarchy) */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div className="space-y-1">
          <p className="text-[11px] text-[#666666] truncate">{product.roomType}</p>
          <Link href={`/product/${product.slug}`} className="block">
            <h3 className="text-xs sm:text-sm font-semibold text-[#222222] group-hover:text-[#123C2F] transition-colors line-clamp-2 leading-snug">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="space-y-2">
          {/* Price Row */}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-sm font-bold text-[#123C2F]">
              {formatLKR(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#888888] line-through">
                {formatLKR(product.compareAtPrice!)}
              </span>
            )}
          </div>

          {/* KOKO 3x Installment Line */}
          <p className="text-[11px] font-medium text-[#666666] flex items-center gap-1.5 flex-wrap leading-tight">
            <span>or 3 × {formatLKR(kokoInstallment)} with</span>
            <Image
              src="/assets/koko-logo.png"
              alt="KOKO"
              width={46}
              height={15}
              className="inline-block h-3.5 w-auto object-contain"
            />
            <span
              title="Pay in 3 interest-free installments with KOKO"
              className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#333333] text-white text-[9px] font-serif italic shrink-0"
            >
              i
            </span>
          </p>

          {/* Direct Order via WhatsApp */}
          <div className="pt-1.5 border-t border-[#D9D9D4]/60">
            <a
              href={whatsappOrderHref}
              target="_blank"
              rel="noopener noreferrer"
              title="Order directly via WhatsApp"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white text-[11px] sm:text-xs font-semibold transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>Order via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
