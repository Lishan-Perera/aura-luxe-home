'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Search, User, Menu, X, ChevronDown, Home, Store, Tag } from 'lucide-react';

interface NavCategory {
  id: string;
  name: string;
  slug?: string;
}

const DEFAULT_CATEGORIES: NavCategory[] = [
  { id: 'Living Room', name: 'Living Room' },
  { id: 'Bedroom', name: 'Bedroom' },
  { id: 'Dining & Kitchen', name: 'Dining & Kitchen' },
  { id: 'Luxury Lighting', name: 'Luxury Lighting' },
  { id: 'Artisanal Decor', name: 'Artisanal Decor' },
  { id: 'Rugs & Textiles', name: 'Rugs & Textiles' },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const [isAtTop, setIsAtTop] = useState(true);
  const [isHidden, setIsHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [categories, setCategories] = useState<NavCategory[]>(DEFAULT_CATEGORIES);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastScrollY = useRef(0);
  const shopHoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleShopMouseEnter = () => {
    if (shopHoverTimeoutRef.current) {
      clearTimeout(shopHoverTimeoutRef.current);
      shopHoverTimeoutRef.current = null;
    }
    setShopOpen(true);
  };

  const handleShopMouseLeave = () => {
    shopHoverTimeoutRef.current = setTimeout(() => {
      setShopOpen(false);
    }, 150);
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => setIsAuthenticated(Boolean(data?.user)))
      .catch(() => setIsAuthenticated(false));
  }, [pathname]);

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
  }, []);

  // Smart scroll behavior:
  // - Very top: Warm Ivory (#FBF8F3), visible
  // - Scroll down past threshold: hide smoothly & close dropdowns
  // - Scroll up: reappear smoothly in solid Pure White (#FFFFFF)
  useEffect(() => {
    let ticking = false;

    const updateScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollY.current;

      if (currentY <= 12) {
        setIsAtTop(true);
        setIsHidden(false);
      } else {
        setIsAtTop(false);
        if (currentY > 80 && delta > 6) {
          setIsHidden(true);
          setShopOpen(false);
          setSearchOpen(false);
        } else if (delta < -4) {
          setIsHidden(false);
        }
      }

      lastScrollY.current = currentY;
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    lastScrollY.current = Math.max(0, window.scrollY);
    setIsAtTop(lastScrollY.current <= 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShopOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShopOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShopOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/shop?search=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-transform duration-300 ease-in-out border-b ${
          isHidden && !mobileMenuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${
          isAtTop
            ? 'bg-white border-[#D9D9D4]/70'
            : 'bg-white border-[#D9D9D4] shadow-subtle'
        }`}
      >
        {/* Top Scrolling Announcement Ticker */}
        <div className="bg-[#123C2F] text-white text-[10px] sm:text-[11px] font-medium tracking-wider uppercase py-1.5 overflow-hidden border-b border-white/10">
          <div className="animate-marquee whitespace-nowrap flex items-center gap-8">
            <span>ISLANDWIDE DELIVERY ACROSS SRI LANKA</span>
            <span>•</span>
            <span>ORDER DIRECTLY VIA WHATSAPP</span>
            <span>•</span>
            <span>KOKO PAYMENT ACCEPTED (3 INTEREST-FREE INSTALLMENTS)</span>
            <span>•</span>
            <span>HANDCRAFTED CEYLON TEAK &amp; LUXURY HOME DÉCOR</span>
            <span>•</span>
            <span>ISLANDWIDE DELIVERY ACROSS SRI LANKA</span>
            <span>•</span>
            <span>ORDER DIRECTLY VIA WHATSAPP</span>
            <span>•</span>
            <span>KOKO PAYMENT ACCEPTED (3 INTEREST-FREE INSTALLMENTS)</span>
            <span>•</span>
            <span>HANDCRAFTED CEYLON TEAK &amp; LUXURY HOME DÉCOR</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Row: Logo (Left) + Pill Search Bar (Center) + Profile (Right) */}
          <div className="flex items-center justify-between gap-4 py-3 sm:py-3.5">
            {/* Left: Mobile Menu Toggle + Original Logo */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-1.5 -ml-1 text-[#123C2F] hover:bg-[#E9EDE7] rounded-md transition-colors shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0 transition-opacity hover:opacity-85"
              >
                <Image
                  src="/assets/logo.png"
                  alt="Aura Luxe Home"
                  width={40}
                  height={40}
                  priority
                  className="h-8 w-8 sm:h-10 sm:w-10 object-contain shrink-0"
                />
                <span className="text-xs sm:text-base font-semibold tracking-wide sm:tracking-wider text-[#123C2F] uppercase truncate">
                  Aura Luxe Home
                </span>
              </Link>
            </div>

            {/* Center: Always-Visible Pill Search Bar (Desktop) */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden lg:flex flex-1 max-w-xl mx-6 items-center bg-white border border-[#D9D9D4] focus-within:border-[#123C2F] rounded-full overflow-hidden shadow-xs transition-colors"
            >
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="w-full pl-5 pr-3 py-2.5 text-sm bg-transparent text-[#333333] placeholder:text-[#666666] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="px-5 py-2.5 bg-[#123C2F] hover:bg-[#0D2E24] text-white transition-colors flex items-center justify-center shrink-0"
              >
                <Search className="w-4 h-4 stroke-[2]" />
              </button>
            </form>

            {/* Right: Profile Link */}
            <div className="flex items-center shrink-0">
              <Link
                href={isAuthenticated ? '/profile' : '/auth/login?redirect=/profile'}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 text-[#123C2F] hover:bg-[#E9EDE7] rounded-md transition-colors text-xs sm:text-sm font-medium"
                aria-label="Profile"
              >
                <User className="w-5 h-5 stroke-[1.75]" />
                <span className="hidden sm:inline">
                  {isAuthenticated ? 'Profile' : 'Log in'}
                </span>
              </Link>
            </div>
          </div>

          {/* Mobile / Tablet Pill Search Bar */}
          <div className="lg:hidden pb-3">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-white border border-[#D9D9D4] focus-within:border-[#123C2F] rounded-full overflow-hidden shadow-xs"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="w-full pl-4 pr-3 py-2 text-sm bg-transparent text-[#333333] placeholder:text-[#666666] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="px-4 py-2 bg-[#123C2F] hover:bg-[#0D2E24] text-white transition-colors flex items-center justify-center shrink-0"
              >
                <Search className="w-4 h-4 stroke-[2]" />
              </button>
            </form>
          </div>

          {/* Bottom Row: Navigation Links Below Search Bar (Home, Shop Dropdown, Sale) */}
          <nav className="hidden lg:flex items-center justify-center gap-10 pb-2.5 pt-0.5 text-xs sm:text-sm font-medium text-[#333333]">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 py-1 transition-colors hover:text-[#123C2F] ${
                pathname === '/' ? 'text-[#123C2F] font-semibold border-b-2 border-[#123C2F]' : ''
              }`}
            >
              <Home className="w-4 h-4 stroke-[1.75]" />
              <span>Home</span>
            </Link>

            {/* Shop Dropdown with all product categories (opens automatically on cursor hover) */}
            <div
              className="relative"
              ref={dropdownRef}
              onMouseEnter={handleShopMouseEnter}
              onMouseLeave={handleShopMouseLeave}
            >
              <button
                type="button"
                onClick={() => setShopOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 py-1 transition-colors hover:text-[#123C2F] ${
                  pathname === '/shop' ? 'text-[#123C2F] font-semibold border-b-2 border-[#123C2F]' : 'text-[#333333]'
                }`}
                aria-expanded={shopOpen}
              >
                <Store className="w-4 h-4 stroke-[1.75]" />
                <span>Shop</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    shopOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {shopOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-56 z-50">
                  <div className="bg-white border border-[#D9D9D4] rounded-lg py-2 shadow-luxury animate-fadeIn">
                    <Link
                      href="/shop"
                      onClick={() => setShopOpen(false)}
                      className="block px-4 py-2 text-sm font-semibold text-[#123C2F] hover:bg-[#E9EDE7] border-b border-[#D9D9D4]/60 mb-1 transition-colors"
                    >
                      All Products
                    </Link>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?room=${encodeURIComponent(cat.name)}`}
                        onClick={() => setShopOpen(false)}
                        className="block px-4 py-2 text-sm text-[#333333] hover:bg-[#E9EDE7] hover:text-[#123C2F] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/promotions"
              className={`inline-flex items-center gap-1.5 py-1 transition-colors hover:text-[#123C2F] ${
                pathname === '/promotions' ? 'text-[#123C2F] font-semibold border-b-2 border-[#123C2F]' : ''
              }`}
            >
              <Tag className="w-4 h-4 stroke-[1.75]" />
              <span>Sale</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#123C2F]/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#FBF8F3] border-r border-[#D9D9D4] flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#D9D9D4] pb-4">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-2.5"
                >
                  <Image
                    src="/assets/logo.png"
                    alt="Aura Luxe Home"
                    width={32}
                    height={32}
                    className="h-8 w-8 object-contain"
                  />
                  <span className="text-sm font-semibold tracking-wider text-[#123C2F] uppercase">
                    Aura Luxe Home
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-[#123C2F] hover:bg-[#E9EDE7] rounded-md"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1 text-sm font-medium text-[#333333]">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-md transition-colors ${
                    pathname === '/' ? 'bg-[#E9EDE7] text-[#123C2F] font-semibold' : 'hover:bg-[#E9EDE7]/60'
                  }`}
                >
                  Home
                </Link>

                <div>
                  <button
                    type="button"
                    onClick={() => setMobileShopOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md transition-colors ${
                      pathname === '/shop' ? 'bg-[#E9EDE7] text-[#123C2F] font-semibold' : 'hover:bg-[#E9EDE7]/60'
                    }`}
                  >
                    <span>Shop</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        mobileShopOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileShopOpen && (
                    <div className="pl-4 mt-1 space-y-1 border-l border-[#D9D9D4] ml-3">
                      <Link
                        href="/shop"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-3 py-2 text-sm font-semibold text-[#123C2F] rounded-md hover:bg-[#E9EDE7]/60"
                      >
                        All Products
                      </Link>
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/shop?room=${encodeURIComponent(cat.name)}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block px-3 py-2 text-sm text-[#333333] hover:text-[#123C2F] rounded-md hover:bg-[#E9EDE7]/60"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href="/promotions"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-md transition-colors ${
                    pathname === '/promotions' ? 'bg-[#E9EDE7] text-[#123C2F] font-semibold' : 'hover:bg-[#E9EDE7]/60'
                  }`}
                >
                  Sale
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#D9D9D4] space-y-2 text-sm">
              <Link
                href={isAuthenticated ? '/profile' : '/auth/login?redirect=/profile'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[#123C2F] hover:bg-[#E9EDE7] transition-colors font-medium"
              >
                <User className="w-4 h-4" />
                <span>{isAuthenticated ? 'My Account' : 'Sign In / Register'}</span>
              </Link>
              <Link
                href="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-xs text-[#666666] hover:text-[#123C2F]"
              >
                Track an Order
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
