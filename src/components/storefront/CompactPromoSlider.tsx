'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PromoSlide } from '@/lib/data/banners';

interface CompactPromoSliderProps {
  slides: PromoSlide[];
}

/**
 * Exact tangent circular-arc scalloped notch SVG matching the reference cutout tab.
 * Blends seamlessly with the #FFFFFF page background so it appears carved into the banner edge.
 */
function ScallopedNotchSvg({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 44 104"
      className={`w-9 h-[84px] sm:w-11 sm:h-[104px] block ${
        side === 'left' ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    >
      <path
        d="M 44 0 L 44 12.05 A 16 16 0 0 1 28.8 28.03 A 24 24 0 0 0 28.8 75.97 A 16 16 0 0 1 44 91.95 L 44 104 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export default function CompactPromoSlider({ slides }: CompactPromoSliderProps) {
  const totalSlides = slides?.length || 0;
  const hasMultiple = totalSlides > 1;

  // Build extended track with 2 clones on each side for seamless infinite 3-panel peek sliding
  const extendedSlides = useMemo(() => {
    if (!slides || totalSlides === 0) return [];
    if (totalSlides === 1) return slides;
    const prev2 = slides[(totalSlides - 2 + totalSlides) % totalSlides];
    const prev1 = slides[totalSlides - 1];
    const next1 = slides[0];
    const next2 = slides[1 % totalSlides];
    return [prev2, prev1, ...slides, next1, next2];
  }, [slides, totalSlides]);

  // Real slide 0 starts at trackIndex = 2 when hasMultiple
  const [trackIndex, setTrackIndex] = useState(hasMultiple ? 2 : 0);
  const [enableTransition, setEnableTransition] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const isAnimatingRef = useRef(false);
  const dragStartXRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const snapTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Derive active real index (0 .. totalSlides - 1)
  const activeRealIndex = hasMultiple
    ? ((trackIndex - 2) % totalSlides + totalSlides) % totalSlides
    : 0;

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, []);

  // Seamless boundary snap after CSS glide finishes
  const scheduleBoundarySnap = useCallback(
    (targetIdx: number) => {
      if (!hasMultiple) return;
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current);

      const duration = reducedMotion ? 20 : 660;
      snapTimeoutRef.current = setTimeout(() => {
        isAnimatingRef.current = false;
        if (targetIdx >= totalSlides + 2) {
          setEnableTransition(false);
          setTrackIndex(2 + (targetIdx - (totalSlides + 2)));
        } else if (targetIdx <= 1) {
          setEnableTransition(false);
          setTrackIndex(totalSlides + targetIdx);
        }
      }, duration);
    },
    [hasMultiple, totalSlides, reducedMotion]
  );

  // Re-enable CSS transition right after an instant boundary snap
  useEffect(() => {
    if (!enableTransition) {
      const raf1 = requestAnimationFrame(() => {
        const raf2 = requestAnimationFrame(() => {
          setEnableTransition(true);
        });
        return () => cancelAnimationFrame(raf2);
      });
      return () => cancelAnimationFrame(raf1);
    }
  }, [enableTransition]);

  useEffect(() => {
    return () => {
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current);
    };
  }, []);

  const moveToTrackIndex = useCallback(
    (nextIdx: number) => {
      if (!hasMultiple || isAnimatingRef.current) return;
      isAnimatingRef.current = true;
      setEnableTransition(!reducedMotion);
      setTrackIndex(nextIdx);
      scheduleBoundarySnap(nextIdx);
    },
    [hasMultiple, reducedMotion, scheduleBoundarySnap]
  );

  const goToNext = useCallback(() => {
    moveToTrackIndex(trackIndex + 1);
  }, [moveToTrackIndex, trackIndex]);

  const goToPrev = useCallback(() => {
    moveToTrackIndex(trackIndex - 1);
  }, [moveToTrackIndex, trackIndex]);

  const goToSlide = (realIdx: number) => {
    if (!hasMultiple || realIdx === activeRealIndex) return;
    moveToTrackIndex(realIdx + 2);
  };

  // Automatic rotation every 4.5s
  useEffect(() => {
    if (!hasMultiple || isPaused || reducedMotion || isDragging) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      goToNext();
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [hasMultiple, isPaused, reducedMotion, isDragging, goToNext]);

  // Unified Touch & Mouse Drag Handlers for smooth manual swipe
  const handleDragStart = (clientX: number) => {
    if (!hasMultiple || isAnimatingRef.current) return;
    dragStartXRef.current = clientX;
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handleDragMove = (clientX: number) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const delta = clientX - dragStartXRef.current;
    // Apply gentle resistance for a refined tactile feel
    setDragOffsetPx(delta * 0.85);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    const finalDelta = dragOffsetPx;
    setIsDragging(false);
    setDragOffsetPx(0);
    dragStartXRef.current = null;

    if (finalDelta < -45) {
      goToNext();
    } else if (finalDelta > 45) {
      goToPrev();
    }
  };

  if (!slides || totalSlides === 0) {
    return null;
  }

  return (
    <section
      aria-label="Promotional Carousel"
      className="w-full bg-white overflow-hidden pt-4 pb-3 sm:pt-5 sm:pb-4 select-none [--slide-w:92%] sm:[--slide-w:86%] lg:[--slide-w:58%]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        if (isDragging) handleDragEnd();
      }}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      {/* Viewport Container */}
      <div
        className="relative w-full max-w-[1640px] mx-auto overflow-hidden cursor-grab active:cursor-grabbing"
        onTouchStart={(e) => handleDragStart(e.targetTouches[0].clientX)}
        onTouchMove={(e) => handleDragMove(e.targetTouches[0].clientX)}
        onTouchEnd={handleDragEnd}
        onMouseDown={(e) => {
          // Ignore drag start when clicking buttons or links
          if ((e.target as HTMLElement).closest('a, button')) return;
          handleDragStart(e.clientX);
        }}
        onMouseMove={(e) => handleDragMove(e.clientX)}
        onMouseUp={handleDragEnd}
      >
        {/* Smooth Horizontal Sliding Track */}
        <div
          className={`flex w-full will-change-transform ${
            enableTransition && !isDragging
              ? 'transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
              : ''
          }`}
          style={{
            transform: `translate3d(calc(50% - (${trackIndex} + 0.5) * var(--slide-w) + ${dragOffsetPx}px), 0, 0)`,
          }}
        >
          {extendedSlides.map((slide, idx) => {
            const isCenter = idx === trackIndex;
            const isPrevPeek = idx === trackIndex - 1;
            const isNextPeek = idx === trackIndex + 1;

            return (
              <div
                key={`${slide.id || 'slide'}-${idx}`}
                aria-hidden={!isCenter}
                className="shrink-0 basis-[var(--slide-w)] px-1.5 sm:px-2.5"
              >
                <div
                  onClick={() => {
                    if (isPrevPeek) goToPrev();
                    if (isNextPeek) goToNext();
                  }}
                  className={`relative w-full h-[205px] sm:h-[265px] lg:h-[310px] rounded-2xl overflow-hidden bg-[#123C2F] transition-all duration-500 ${
                    isCenter
                      ? 'opacity-100 scale-100'
                      : 'opacity-85 scale-[0.985] hover:opacity-95 cursor-pointer'
                  }`}
                >
                  {/* Desktop Image */}
                  <Image
                    src={slide.desktopImage}
                    alt={slide.title || 'Promotional Banner'}
                    fill
                    priority={isCenter}
                    draggable={false}
                    sizes="(max-width: 1024px) 92vw, 860px"
                    className={`object-cover object-center hidden sm:block transition-transform duration-700 ease-out ${
                      isCenter ? 'scale-100' : 'scale-105'
                    }`}
                  />
                  {/* Mobile Image */}
                  <Image
                    src={slide.mobileImage || slide.desktopImage}
                    alt={slide.title || 'Promotional Banner'}
                    fill
                    priority={isCenter}
                    draggable={false}
                    sizes="94vw"
                    className="object-cover object-center sm:hidden"
                  />

                  {/* Clickable Link Overlay on Active Banner */}
                  {isCenter && (
                    <Link
                      href={slide.ctaLink || '/shop'}
                      aria-label={slide.title || 'Shop promotional banner'}
                      className="absolute inset-0 z-10"
                    />
                  )}

                  {/* Scalloped Curved Edge Cutout Controls (Active Center Card) */}
                  {hasMultiple && (
                    <>
                      {/* Left Scalloped Cutout Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          goToPrev();
                        }}
                        tabIndex={isCenter ? 0 : -1}
                        aria-label="Previous slide"
                        className={`group/nav absolute -left-[1px] top-1/2 -translate-y-1/2 z-20 flex items-center justify-center transition-opacity duration-300 focus:outline-none ${
                          isCenter ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                      >
                        <ScallopedNotchSvg side="left" />
                        <span className="absolute left-1.5 sm:left-2.5 flex items-center justify-center text-[#123C2F] transition-transform duration-200 group-hover/nav:-translate-x-0.5 group-active/nav:scale-90">
                          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.25]" />
                        </span>
                      </button>

                      {/* Right Scalloped Cutout Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          goToNext();
                        }}
                        tabIndex={isCenter ? 0 : -1}
                        aria-label="Next slide"
                        className={`group/nav absolute -right-[1px] top-1/2 -translate-y-1/2 z-20 flex items-center justify-center transition-opacity duration-300 focus:outline-none ${
                          isCenter ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                      >
                        <ScallopedNotchSvg side="right" />
                        <span className="absolute right-1.5 sm:right-2.5 flex items-center justify-center text-[#123C2F] transition-transform duration-200 group-hover/nav:translate-x-0.5 group-active/nav:scale-90">
                          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.25]" />
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Horizontal Dash Indicators */}
      {hasMultiple && (
        <div className="flex items-center justify-center gap-2 mt-3.5">
          {slides.map((_, dotIdx) => {
            const isActive = dotIdx === activeRealIndex;
            return (
              <button
                key={dotIdx}
                type="button"
                onClick={() => goToSlide(dotIdx)}
                aria-label={`Go to banner ${dotIdx + 1}`}
                aria-current={isActive ? 'true' : 'false'}
                className={`h-1 rounded-full transition-all duration-500 ${
                  isActive
                    ? 'w-9 sm:w-11 bg-[#123C2F]'
                    : 'w-6 sm:w-8 bg-[#D9D9D4] hover:bg-[#123C2F]/40'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
