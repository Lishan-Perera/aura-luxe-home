'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MockProduct } from '@/lib/data/mockData';
import { formatLKR } from '@/lib/utils';
import { FlashSaleCampaign } from '@/lib/data/products';
import { useStoreContact } from '@/lib/hooks/useStoreContact';
import { WhatsAppIcon } from '@/components/storefront/ProductInquiryModal';

interface FlashSaleSectionProps {
  products: MockProduct[];
  campaign?: FlashSaleCampaign;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function calculateTimeRemaining(targetIso?: string | null): TimeRemaining | null {
  if (!targetIso) return null;
  const targetTime = new Date(targetIso).getTime();
  if (isNaN(targetTime)) return null;

  const now = Date.now();
  const diff = targetTime - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / 1000 / 60) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isExpired: false };
}

export default function FlashSaleSection({ products, campaign }: FlashSaleSectionProps) {
  const { whatsapp: storeWhatsapp } = useStoreContact();
  const [timeLeft, setTimeLeft] = useState<TimeRemaining | null>(null);

  // Live countdown timer: ONLY active when real end date is configured and future
  useEffect(() => {
    if (!campaign?.endDate) {
      setTimeLeft(null);
      return;
    }

    const initial = calculateTimeRemaining(campaign.endDate);
    setTimeLeft(initial);

    if (!initial || initial.isExpired) return;

    const interval = setInterval(() => {
      const remaining = calculateTimeRemaining(campaign.endDate);
      setTimeLeft(remaining);
      if (remaining?.isExpired) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [campaign?.endDate]);

  // Filter products for genuine discount integrity
  const saleProducts = (products || []).filter((p) => {
    // If specific flashSale dates exist, verify they haven't expired
    if (p.flashSale && p.flashSale.isActive) {
      if (p.flashSale.endDate) {
        const end = new Date(p.flashSale.endDate).getTime();
        if (end <= Date.now()) return false;
      }
      return true;
    }
    // Otherwise verify original compareAtPrice is strictly higher than sale price
    return p.compareAtPrice && p.compareAtPrice > p.price;
  });

  if (saleProducts.length === 0) {
    return null;
  }

  const showCountdown = timeLeft && !timeLeft.isExpired;

  return (
    <section id="flash-sale" className="bg-white border-y border-[#D9D9D4] py-14 sm:py-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Flash Sale Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[#D9D9D4]/60">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider bg-[#123C2F] text-white">
                {campaign?.badge || 'On Sale Now'}
              </span>
              <span className="text-xs font-semibold text-[#123C2F] tracking-wider uppercase">
                Limited Stock Sri Lanka
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-semibold text-[#DC2626] tracking-tight">
              FLASH SALE
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-8">
            {/* 4-Box Countdown Timer (Days : Hours : Mins : Sec) */}
            {showCountdown && (
              <div className="flex items-start gap-2 sm:gap-3" aria-label="Flash sale countdown">
                {[
                  { value: timeLeft.days, label: 'Days' },
                  { value: timeLeft.hours, label: 'Hours' },
                  { value: timeLeft.minutes, label: 'Mins' },
                  { value: timeLeft.seconds, label: 'Sec' },
                ].map((unit, idx) => (
                  <div key={unit.label} className="flex items-start gap-2 sm:gap-3">
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-[#F5F5F4] border border-[#DCDCD8] flex items-center justify-center">
                        <span className="text-lg sm:text-xl font-medium text-[#DC2626] tabular-nums leading-none">
                          {String(unit.value).padStart(2, '0')}
                        </span>
                      </div>
                      <span className="text-[11px] sm:text-xs font-semibold text-[#123C2F]">
                        {unit.label}
                      </span>
                    </div>

                    {idx < 3 && (
                      <span className="h-12 sm:h-14 flex items-center justify-center text-lg sm:text-xl font-bold text-[#123C2F] select-none">
                        :
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#123C2F] hover:underline"
            >
              <span>Shop All Deals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Product Cards Grid: Desktop 4-5, Tablet 3, Mobile 2 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {saleProducts.slice(0, 5).map((product) => {
            const originalPrice = product.compareAtPrice || product.price;
            const currentPrice = product.price;
            const discountPercent =
              originalPrice > currentPrice
                ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
                : 0;

            const primaryImage =
              product.images?.[0]?.url ||
              'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';

            return (
              <div
                key={product.id || product._id}
                className="group flex flex-col bg-white border border-[#D9D9D4] rounded-lg overflow-hidden transition-all duration-200 hover:border-[#123C2F]/60 hover:shadow-sm"
              >
                {/* Product Image & Badges */}
                <Link
                  href={`/product/${product.slug}`}
                  className="relative aspect-square w-full overflow-hidden bg-[#E9EDE7]/40 block"
                >
                  <Image
                    src={primaryImage}
                    alt={product.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-104"
                  />

                  {/* Real calculated discount percentage badge */}
                  {discountPercent > 0 && (
                    <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded text-[11px] font-bold bg-[#123C2F] text-white shadow-xs">
                      -{discountPercent}%
                    </span>
                  )}
                </Link>

                {/* Card Info */}
                <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
                  <div className="space-y-1">
                    <p className="text-[10px] sm:text-[11px] text-[#666666] uppercase tracking-wide truncate">
                      {product.roomType}
                    </p>
                    <Link href={`/product/${product.slug}`} className="block">
                      <h3 className="text-xs sm:text-sm font-medium text-[#333333] group-hover:text-[#123C2F] transition-colors line-clamp-2 leading-snug">
                        {product.title}
                      </h3>
                    </Link>
                  </div>

                  <div className="space-y-2 pt-1 border-t border-[#D9D9D4]/50">
                    {/* Genuine Price Comparison & Koko 3x Installment */}
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-sm sm:text-base font-semibold text-[#123C2F]">
                          {formatLKR(currentPrice)}
                        </span>
                        {originalPrice > currentPrice && (
                          <span className="text-xs text-[#666666] line-through">
                            {formatLKR(originalPrice)}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-[#666666] flex items-center gap-1.5 flex-wrap leading-tight">
                        <span>or 3 × {formatLKR(Math.ceil(currentPrice / 3))} with</span>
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
                    </div>

                    {/* Direct Order via WhatsApp */}
                    <div className="pt-1.5 border-t border-[#D9D9D4]/60">
                      <a
                        href={`https://wa.me/${storeWhatsapp}?text=${encodeURIComponent(
                          `Hello Aura Luxe Home, I would like to order:\n• Product: ${product.title}\n• Price: ${formatLKR(currentPrice)}\n• Quantity: 1\n\nPlease confirm availability and delivery details.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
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
          })}
        </div>
      </div>
    </section>
  );
}

