import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Header } from '@/src/components/store/Header';
import { ProductCard } from '@/src/components/store/ProductCard';
import { Footer } from '@/src/components/store/Footer';
import { MobileBottomNav } from '@/src/components/store/MobileBottomNav';
import { SmartImage } from '@/src/components/common/SmartImage';
import { useStore } from '@/src/context/StoreContext';

export function StorefrontView() {
  const {
    products,
    categories,
    banners,
    settings,
    searchQuery,
    setSearchQuery,
    selectedCategoryId,
    setSelectedCategoryId,
    isLoading,
    dataError,
  } = useStore();

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [catalogExpanded, setCatalogExpanded] = useState(false);

  const activeBanners = useMemo(
    () => banners.filter((b) => b.isActive),
    [banners]
  );

  useEffect(() => {
    if (activeSlide >= activeBanners.length && activeBanners.length > 0) {
      setActiveSlide(0);
    }
  }, [activeBanners.length, activeSlide]);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % activeBanners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openShopCatalog = () => {
    setCatalogExpanded(true);
    setTimeout(() => scrollToSection('shop-catalog'), 60);
  };

  const handleFocusSearch = () => {
    setCatalogExpanded(true);
    searchInputRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Exactly 4 compact product cards for the Hot Deals horizontal mobile row
  const hotDealRow = useMemo(() => {
    const deals = products.filter((p) => p.isHotDeal);
    const source = deals.length >= 4 ? deals : products;
    return source.slice(0, 4);
  }, [products]);

  // Exactly 6 image-based category cards for Shop by Category
  const categoryCards = useMemo(() => categories.slice(0, 6), [categories]);

  const showCatalogGrid =
    catalogExpanded || searchQuery.trim().length > 0 || selectedCategoryId !== 'all';

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategoryId === 'all' || p.categoryId === selectedCategoryId;
      if (!matchesCat) return false;
      if (!q) return true;
      const catName =
        categories.find((c) => c.id === p.categoryId)?.name.toLowerCase() || '';
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });
  }, [products, categories, searchQuery, selectedCategoryId]);

  const currentBanner = activeBanners[activeSlide];

  return (
    <div className="min-h-screen flex flex-col bg-black text-slate-100">
      <Header
        onNavigateSection={scrollToSection}
        onShowAllShop={openShopCatalog}
        searchInputRef={searchInputRef}
      />

      <main className="flex-1">
        {dataError && (
          <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3">
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              {dataError} Showing cached storefront catalog.
            </div>
          </div>
        )}

        {/* 1. Large Promotional Hero Banner */}
        <section id="hero-section" className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-3">
          {currentBanner ? (
            <div className="relative rounded-2xl overflow-hidden neon-card-border bg-[#04070D]">
              <div className="aspect-[16/9] sm:aspect-[21/9] max-h-[440px] w-full relative">
                <SmartImage
                  src={currentBanner.imageUrl}
                  alt={currentBanner.title}
                  aspectClass="aspect-[16/9]"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                <div className="absolute inset-0 flex items-center">
                  <div className="px-5 sm:px-10 max-w-xl">
                    <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-[#00B4FF] mb-1.5">
                      {settings.tagline}
                    </p>
                    <h1 className="font-display text-xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight text-balance mb-2">
                      {currentBanner.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 mb-4">
                      {currentBanner.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (currentBanner.targetCategory) {
                          setSelectedCategoryId(currentBanner.targetCategory);
                        } else {
                          setSelectedCategoryId('all');
                        }
                        openShopCatalog();
                      }}
                      className="h-9 sm:h-10 px-4 sm:px-5 rounded-lg bg-gradient-to-r from-[#007BFF] to-[#00B4FF] hover:from-[#008EFF] hover:to-[#22CCFF] text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 electric-glow cursor-pointer"
                    >
                      <span>{currentBanner.ctaText || 'Shop Now'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {activeBanners.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide(
                          (prev) => (prev - 1 + activeBanners.length) % activeBanners.length
                        )
                      }
                      aria-label="Previous banner"
                      className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/65 border border-[#00B4FF]/50 text-white items-center justify-center"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((prev) => (prev + 1) % activeBanners.length)
                      }
                      aria-label="Next banner"
                      className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/65 border border-[#00B4FF]/50 text-white items-center justify-center"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-3 left-5 sm:left-10 flex items-center gap-1.5">
                      {activeBanners.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`Banner ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === activeSlide
                              ? 'w-6 bg-[#00B4FF]'
                              : 'w-2 bg-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : null}
        </section>

        {/* 2. Compact Horizontal Service Information Bar */}
        <section className="max-w-7xl mx-auto px-3 sm:px-6 pb-5">
          <div className="rounded-xl neon-card-border bg-[#05080F] grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#00B4FF]/25">
            <div className="px-3 py-2.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00B4FF] shrink-0" />
              <span className="text-[11px] sm:text-xs font-medium text-slate-100 truncate">
                100% Original Product
              </span>
            </div>
            <div className="px-3 py-2.5 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#00B4FF] shrink-0" />
              <span className="text-[11px] sm:text-xs font-medium text-slate-100 truncate">
                Fast Delivery All Over BD
              </span>
            </div>
            <div className="px-3 py-2.5 flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#00B4FF] shrink-0" />
              <span className="text-[11px] sm:text-xs font-medium text-slate-100 truncate">
                24/7 Support
              </span>
            </div>
            <div className="px-3 py-2.5 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#00B4FF] shrink-0" />
              <span className="text-[11px] sm:text-xs font-medium text-slate-100 truncate">
                Easy Return
              </span>
            </div>
          </div>
        </section>

        {/* 3. Hot Deals Section: Fire Icon + See All + 4 Compact Cards in Horizontal Mobile Row */}
        <section id="hot-deals" className="max-w-7xl mx-auto px-3 sm:px-6 pb-7">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#FF5A1F] fill-[#FF5A1F]" />
              <h2 className="font-display text-lg sm:text-2xl font-bold text-white">
                Hot Deals
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('all');
                openShopCatalog();
              }}
              className="h-8 px-3 rounded-lg border border-[#00B4FF]/60 bg-[#050A14] hover:bg-[#00B4FF] text-[#00B4FF] hover:text-black text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>See All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="rounded-xl bg-[#070B12] border border-slate-800 h-56 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-flow-col auto-cols-[minmax(142px,42%)] sm:auto-cols-[minmax(165px,24%)] md:grid-flow-row md:grid-cols-4 gap-2.5 sm:gap-4 overflow-x-auto no-scrollbar pb-1">
              {hotDealRow.map((product) => (
                <ProductCard key={product.id} product={product} compact />
              ))}
            </div>
          )}
        </section>

        {/* 4. Shop by Category Section: 6 Image-Based Category Cards */}
        <section id="categories-section" className="max-w-7xl mx-auto px-3 sm:px-6 pb-8">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-white">
              Shop by Category
            </h2>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
            {categoryCards.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    openShopCatalog();
                  }}
                  className={`group rounded-xl overflow-hidden bg-[#05080F] text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-2 border-[#00D4FF] shadow-[0_0_18px_rgba(0,180,255,0.4)]'
                      : 'neon-card-border'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden bg-[#020408] relative">
                    <SmartImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      aspectClass="aspect-square"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                    <div className="absolute bottom-2 inset-x-2">
                      <span className="block font-display text-[11px] sm:text-sm font-semibold text-white text-center truncate">
                        {cat.name}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Expandable Filtered Catalog (triggered by See All, Category click, Search, or Shop nav) */}
        {showCatalogGrid && (
          <section
            id="shop-catalog"
            className="max-w-7xl mx-auto px-3 sm:px-6 pb-10 pt-2 border-t border-[#00B4FF]/25"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  {selectedCategoryId === 'all'
                    ? 'All Gadgets'
                    : categories.find((c) => c.id === selectedCategoryId)?.name ||
                      'Filtered Gadgets'}
                </h2>
                <p className="text-xs text-slate-400">
                  {filteredCatalog.length}{' '}
                  {filteredCatalog.length === 1 ? 'product' : 'products'} found
                  {searchQuery ? ` for "${searchQuery}"` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId('all');
                    setSearchQuery('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    selectedCategoryId === 'all'
                      ? 'bg-[#00A3FF] text-black font-semibold'
                      : 'bg-[#070B12] border border-slate-800 text-slate-300'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                      selectedCategoryId === cat.id
                        ? 'bg-[#00A3FF] text-black font-semibold'
                        : 'bg-[#070B12] border border-slate-800 text-slate-300'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {filteredCatalog.length === 0 ? (
              <div className="rounded-xl neon-card-border bg-[#05080F] p-8 text-center">
                <p className="text-sm font-medium text-white mb-2">
                  No matching gadgets found
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategoryId('all');
                  }}
                  className="h-9 px-4 rounded-lg bg-[#00A3FF] text-black text-xs font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {filteredCatalog.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer onNavigateSection={scrollToSection} />
      <MobileBottomNav
        onNavigateSection={scrollToSection}
        onFocusSearch={handleFocusSearch}
        onShowAllShop={openShopCatalog}
      />
    </div>
  );
}
