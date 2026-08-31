import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  Truck, 
  PhoneCall, 
  ArrowRight, 
  Tag, 
  CheckCircle2, 
  Star, 
  Zap, 
  CreditCard,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Sparkles,
  Flame,
  GitCompare,
  Heart,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Clock,
  Store,
  Building2,
  Package,
  Layers,
  MapPin,
  Award
} from 'lucide-react';
import { Product, StoreSettings, CategoryItem, MarketplaceBanner, ProductReview, SellerStore } from '../types';
import { CATEGORIES } from '../data/initialLaptops';
import { ProductCard } from '../components/ProductCard';
import { motion, AnimatePresence } from 'motion/react';

interface HomePageProps {
  laptops: Product[];
  categories?: CategoryItem[];
  banners?: MarketplaceBanner[];
  reviews?: ProductReview[];
  setActiveTab: (tab: string) => void;
  setSelectedCategory: (cat: string) => void;
  setSelectedSubCategory?: (sub: string) => void;
  setSelectedBrand: (brand: string) => void;
  onSelectLaptop: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
  storeSettings: StoreSettings;
  onQuickView?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  wishlist?: Product[];
  compareList?: Product[];
  onToggleCompare?: (product: Product) => void;
  onOpenCompare?: () => void;
  setSelectedStoreSlug?: (slug: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  laptops,
  categories = CATEGORIES,
  banners = [],
  reviews = [],
  setActiveTab,
  setSelectedCategory,
  setSelectedSubCategory,
  setSelectedBrand,
  onSelectLaptop,
  onAddToCart,
  onBuyNow,
  storeSettings,
  onQuickView,
  onToggleWishlist,
  wishlist = [],
  compareList = [],
  onToggleCompare,
  onOpenCompare,
  setSelectedStoreSlug
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [activeFilterTab, setActiveFilterTab] = useState('all');
  const [verifiedStores, setVerifiedStores] = useState<SellerStore[]>([]);
  const [storesLoading, setStoresLoading] = useState(false);

  // Extract ID lists for fast lookups
  const wishlistIds = useMemo(() => wishlist.map(p => p.id), [wishlist]);
  const compareIds = useMemo(() => compareList.map(p => p.id), [compareList]);

  // Fetch approved active stores for verified directory showcase
  useEffect(() => {
    setStoresLoading(true);
    fetch('/api/stores')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.stores)) {
          setVerifiedStores(data.stores);
        }
      })
      .catch(err => console.error('Error fetching verified stores:', err))
      .finally(() => setStoresLoading(false));
  }, []);

  // Flash sale countdown timer simulation (hours, minutes, seconds)
  const [timeLeft, setTimeLeft] = useState({ hours: 11, minutes: 42, seconds: 18 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Banner auto rotation
  const activeBanners = useMemo(() => banners.filter(b => b.active || b.isActive), [banners]);
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBannerIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeBanners.length]);

  // 1. SMART TRENDING PRODUCTS ALGORITHM (DYNAMIC ACROSS ALL APPROVED STORES)
  const trendingProducts = useMemo(() => {
    const scored = laptops.map(p => {
      let score = Number(p.trendingScore) || 0;
      if (!score) {
        // Fallback dynamic calculation
        const ratingScore = (Number(p.rating) || 4.8) * 6;
        const reviewScore = (Number(p.reviewCount) || 10) * 2;
        const badgeBonus = (p.isFeatured ? 20 : 5) + (p.flashSale ? 25 : 0);
        score = ratingScore + reviewScore + badgeBonus;
      }
      return { ...p, calculatedScore: score };
    });
    return scored.sort((a, b) => b.calculatedScore - a.calculatedScore).slice(0, 8);
  }, [laptops]);

  // 2. NEW LISTINGS / FRESH ARRIVALS (ACROSS ALL STORES)
  const newListings = useMemo(() => {
    return [...laptops]
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8);
  }, [laptops]);

  // 3. POPULAR PRODUCTS / BEST SELLERS (ACROSS ALL STORES)
  const popularProducts = useMemo(() => {
    return [...laptops]
      .sort((a, b) => ((b.reviewCount || 0) * 2 + (b.isFeatured ? 15 : 0)) - ((a.reviewCount || 0) * 2 + (a.isFeatured ? 15 : 0)))
      .slice(0, 8);
  }, [laptops]);

  // 4. HIGHLY RATED PRODUCTS (RATING >= 4.5 ACROSS ALL STORES)
  const highlyRatedProducts = useMemo(() => {
    return [...laptops]
      .filter(p => (Number(p.rating) || 0) >= 4.5)
      .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
      .slice(0, 8);
  }, [laptops]);

  // 5. FLASH DEALS
  const flashDeals = useMemo(() => {
    return laptops.filter(l => l.flashSale || l.isDealOfTheDay || (l.marketPrice && l.marketPrice > l.price)).slice(0, 4);
  }, [laptops]);

  // Filtered by selected category chip in explore section
  const displayedCategoryProducts = useMemo(() => {
    if (activeFilterTab === 'all') return laptops.slice(0, 8);
    return laptops.filter(l => l.category?.toLowerCase().includes(activeFilterTab.toLowerCase())).slice(0, 8);
  }, [laptops, activeFilterTab]);

  const handleVisitStore = (store: SellerStore) => {
    if (setSelectedStoreSlug) {
      setSelectedStoreSlug(store.slug || store.id);
      setActiveTab('store');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const faqs = [
    {
      q: 'What is Zentor Marketplace and how does it combine multiple stores?',
      a: 'Zentor is Pakistan\'s unified multi-vendor marketplace. All products from verified and certified vendor stores—including the official Zentor flagship store and partner merchants—are consolidated into a single combined catalog with unified checkout, fast shipping, and 7-day checking warranties.'
    },
    {
      q: 'How does the Smart Trending algorithm work?',
      a: 'Our smart trending engine dynamically calculates product velocity across all stores based on live customer views, add-to-cart signals, verified orders, product review ratings, and freshness decay.'
    },
    {
      q: 'How do I pay using EasyPaisa, JazzCash, or Cash on Delivery?',
      a: `You can order directly online with nationwide Cash on Delivery (COD), or pay in advance via EasyPaisa / JazzCash (${storeSettings.easyPaisaNumber || '0331-9060667'}) and Meezan Bank Transfer for priority express dispatch.`
    },
    {
      q: 'Can I purchase directly from specific verified merchant stores?',
      a: 'Yes! You can browse individual storefronts via the Store Directory to see vendor showroom photos, merchant ratings, specific return policies, and direct WhatsApp lines.'
    }
  ];

  return (
    <div className="space-y-14 pb-20 bg-slate-50 dark:bg-slate-950 transition-colors font-sans">
      
      {/* ========================================================================= */}
      {/* 1. HERO MARKETPLACE CAROUSEL */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        {activeBanners.length > 0 ? (
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 h-[380px] sm:h-[460px] md:h-[500px]">
            {activeBanners.map((banner, idx) => (
              <div
                key={banner.id || idx}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  idx === activeBannerIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-transparent flex items-center">
                  <div className="max-w-2xl px-6 sm:px-12 space-y-4">
                    {banner.badge && (
                      <span className="inline-block bg-amber-500 text-slate-950 text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow-lg">
                        {banner.badge}
                      </span>
                    )}

                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
                      {banner.title}
                    </h1>

                    <p className="text-xs sm:text-base text-slate-300 line-clamp-2 max-w-xl">
                      {banner.subtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        onClick={() => {
                          if (banner.linkCategory) {
                            setSelectedCategory(banner.linkCategory);
                            setActiveTab('shop');
                          } else if (banner.linkUrl?.includes('wholesale')) {
                            setActiveTab('wholesale');
                          } else {
                            setActiveTab('shop');
                          }
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2 transition-all transform hover:scale-105"
                      >
                        <span>{banner.ctaText || banner.buttonText || 'Shop All Products'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <a
                        href={`https://wa.me/${(storeSettings.whatsappNumber || '+923319060667').replace('+', '')}?text=${encodeURIComponent(`Assalam-o-Alaikum Zentor Store, I want to inquire about: ${banner.title}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 transition-all"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>WhatsApp Inquiry</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Carousel navigation controls */}
            {activeBanners.length > 1 && (
              <>
                <button
                  onClick={() => setActiveBannerIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/70 text-white hover:text-slate-950 p-2.5 rounded-full backdrop-blur-md transition-all shadow-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActiveBannerIndex((prev) => (prev + 1) % activeBanners.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/70 text-white hover:text-slate-950 p-2.5 rounded-full backdrop-blur-md transition-all shadow-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                  {activeBanners.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveBannerIndex(i)}
                      className={`h-2 rounded-full transition-all ${
                        activeBannerIndex === i ? 'w-8 bg-amber-500' : 'w-2 bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : null}
      </section>

      {/* ========================================================================= */}
      {/* 2. VALUE PROPOSITION STRIP */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-white">100% Genuine Certified</h4>
              <p className="text-[11px] text-slate-500">7-Day checking warranty on all items</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-white">Nationwide Express COD</h4>
              <p className="text-[11px] text-slate-500">Fast insured delivery to 150+ cities</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-white">Multi-Vendor Marketplace</h4>
              <p className="text-[11px] text-slate-500">Shop verified sellers in one cart</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 dark:text-white">24/7 Live Support</h4>
              <p className="text-[11px] text-slate-500">Direct WhatsApp order assistance</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. 🔥 SMART TRENDING PRODUCTS (ALGORITHMIC COMBINED MARKETPLACE SECTION) */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-amber-500 uppercase tracking-widest">
                  Live Market Velocity
                </span>
                <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                  Smart Algorithm
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                Trending Products Across All Stores
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setActiveTab('shop');
            }}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Trending Items</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {trendingProducts.map((prod, idx) => (
            <div key={prod.id} className="relative">
              <div className="absolute top-2 left-2 z-20 pointer-events-none">
                <span className="bg-slate-950/90 text-amber-400 border border-amber-500/30 backdrop-blur-md text-[10px] font-black px-2.5 py-1 rounded-lg uppercase shadow-lg flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                  #{idx + 1} Trending
                </span>
              </div>
              <ProductCard
                laptop={prod}
                onSelectLaptop={onSelectLaptop}
                onAddToCart={onAddToCart}
                storeSettings={storeSettings}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={wishlistIds.includes(prod.id)}
                onToggleCompare={onToggleCompare}
                isCompared={compareIds.includes(prod.id)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. 🏪 VERIFIED SELLER STORES & PARTNER OUTLETS SHOWCASE */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <Store className="w-4 h-4" /> Verified Merchants & Flagship Stores
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                Explore Official & Certified Seller Outlets
              </h2>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Browse dedicated merchant storefronts with verified business documents, customer reviews, and showroom galleries.
              </p>
            </div>

            <button
              onClick={() => setActiveTab('stores')}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-5 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all self-start sm:self-auto shrink-0"
            >
              <span>Explore All Stores</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {verifiedStores.slice(0, 4).map((store) => (
              <div
                key={store.id}
                onClick={() => handleVisitStore(store)}
                className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 cursor-pointer hover:shadow-xl transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={store.logoUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=120&q=80'}
                      alt={store.storeName}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-700 group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <h4 className="font-bold text-sm text-white truncate group-hover:text-amber-400 transition-colors">
                          {store.storeName}
                        </h4>
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span className="truncate">{store.city || 'Pakistan'}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                    {store.tagline || store.description || 'Verified merchant storefront with authentic electronics and guaranteed warranties.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{store.rating || '5.0'}</span>
                    <span className="text-slate-500 font-normal">({store.reviewCount || 12})</span>
                  </div>

                  <span className="text-xs font-bold text-amber-400 group-hover:underline flex items-center gap-1">
                    Visit Store <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. FLASH DEALS & COUNTDOWN SECTION */}
      {/* ========================================================================= */}
      {flashDeals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-r from-red-600 via-amber-600 to-orange-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-white/20">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl text-yellow-300">
                  <Flame className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-yellow-300">
                    Limited Time Offers
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black">
                    Today's Super Deals & Flash Discounts
                  </h2>
                </div>
              </div>

              {/* Countdown timer blocks */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-xs font-bold mr-2 text-white/90">
                  <Clock className="w-4 h-4" />
                  <span>Ends In:</span>
                </div>
                <div className="bg-slate-950 text-white font-mono font-black text-sm px-3 py-1.5 rounded-xl shadow-md">
                  {String(timeLeft.hours).padStart(2, '0')}h
                </div>
                <span className="font-bold">:</span>
                <div className="bg-slate-950 text-white font-mono font-black text-sm px-3 py-1.5 rounded-xl shadow-md">
                  {String(timeLeft.minutes).padStart(2, '0')}m
                </div>
                <span className="font-bold">:</span>
                <div className="bg-slate-950 text-white font-mono font-black text-sm px-3 py-1.5 rounded-xl shadow-md text-amber-400">
                  {String(timeLeft.seconds).padStart(2, '0')}s
                </div>
              </div>
            </div>

            {/* Flash items grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
              {flashDeals.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => onSelectLaptop(prod)}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-3.5 text-slate-900 dark:text-white cursor-pointer hover:shadow-2xl transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-40 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden mb-3">
                      <img
                        src={prod.images?.[0] || ''}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase">
                        FLASH DEAL
                      </span>
                      {prod.storeName && (
                        <span className="absolute bottom-2 right-2 bg-slate-950/80 text-white text-[9px] font-bold px-2 py-0.5 rounded backdrop-blur-md">
                          {prod.storeName}
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] font-bold text-amber-600 uppercase">{prod.brand}</span>
                    <h4 className="font-bold text-xs line-clamp-1 group-hover:text-amber-500 transition-colors">
                      {prod.name}
                    </h4>

                    <div className="mt-2 flex items-baseline justify-between">
                      <div className="font-black text-sm text-slate-900 dark:text-white">
                        PKR {(Number(prod.price) || 0).toLocaleString()}
                      </div>
                      {prod.marketPrice && (
                        <div className="text-[11px] text-slate-400 line-through">
                          PKR {(Number(prod.marketPrice) || 0).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(prod);
                    }}
                    className="mt-3 w-full bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white text-xs font-bold py-2 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" /> Claim Deal
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 6. ✨ FRESH LISTINGS & NEW ARRIVALS (ACROSS ALL STORES) */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-500 border border-blue-500/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black text-blue-500 uppercase tracking-widest">
                Just Arrived in Inventory
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                Fresh Listings & New Arrivals
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setActiveTab('shop');
            }}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Explore All New Listings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {newListings.map((prod) => (
            <ProductCard
              key={prod.id}
              laptop={prod}
              onSelectLaptop={onSelectLaptop}
              onAddToCart={onAddToCart}
              storeSettings={storeSettings}
              onQuickView={onQuickView}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={wishlistIds.includes(prod.id)}
              onToggleCompare={onToggleCompare}
              isCompared={compareIds.includes(prod.id)}
            />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. BROWSE BY MARKETPLACE DEPARTMENTS */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">
              Shared Categories
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Shop by Department
            </h2>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setActiveTab('shop');
            }}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          {categories.map((cat) => {
            const count = laptops.filter(l => l.category?.toLowerCase() === cat.name.toLowerCase()).length;
            return (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.name);
                  if (setSelectedSubCategory) setSelectedSubCategory('all');
                  setActiveTab('shop');
                }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 text-center cursor-pointer hover:border-amber-500 hover:shadow-lg transition-all group flex flex-col items-center justify-between relative"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden mb-3 bg-slate-100 dark:bg-slate-800 p-1 border border-slate-100 dark:border-slate-700">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover rounded-xl group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-amber-500 transition-colors">
                  {cat.name}
                </h3>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-[10px] text-slate-400 font-medium">
                    {count > 0 ? `${count} items` : `${cat.subcategories?.length || 0} subcategories`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. ⭐ POPULAR & BEST SELLERS (ACROSS ALL STORES) */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black text-amber-500 uppercase tracking-widest">
                Highest Order Volume
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                Popular Products & Best Sellers
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setActiveTab('shop');
            }}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Browse All Best Sellers</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {popularProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              laptop={prod}
              onSelectLaptop={onSelectLaptop}
              onAddToCart={onAddToCart}
              storeSettings={storeSettings}
              onQuickView={onQuickView}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={wishlistIds.includes(prod.id)}
              onToggleCompare={onToggleCompare}
              isCompared={compareIds.includes(prod.id)}
            />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. 🏆 HIGHLY RATED PRODUCTS COLLECTION (4.5+ STARS) */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center">
              <Star className="w-5 h-5 fill-emerald-500" />
            </div>
            <div>
              <span className="text-xs font-black text-emerald-500 uppercase tracking-widest">
                Customer Favorites (4.5+ Stars)
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                Highly Rated Collection
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setActiveTab('shop');
            }}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Top Rated</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {highlyRatedProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              laptop={prod}
              onSelectLaptop={onSelectLaptop}
              onAddToCart={onAddToCart}
              storeSettings={storeSettings}
              onQuickView={onQuickView}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={wishlistIds.includes(prod.id)}
              onToggleCompare={onToggleCompare}
              isCompared={compareIds.includes(prod.id)}
            />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 10. WHOLESALE & CORPORATE SOURCING BANNER */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 p-8 sm:p-12 text-white border border-amber-500/20 shadow-2xl">
          <div className="max-w-2xl space-y-4">
            <span className="bg-amber-500/20 text-amber-400 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider border border-amber-500/30">
              B2B & Retailer Program
            </span>
            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
              Buying in Bulk? Get Direct Wholesale Rates Across All Merchant Stocks
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              We supply educational institutions, software houses, call centers, and tech retailers across Pakistan with bulk container laptops, iPhones, accessories, and components at unbeatable rates.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setActiveTab('wholesale')}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Wholesale Portal</span>
              </button>

              <a
                href={`https://wa.me/${(storeSettings.whatsappNumber || '+923319060667').replace('+', '')}?text=${encodeURIComponent('Assalam-o-Alaikum Zentor Store Wholesale Desk, I am interested in bulk quotation for laptops & phones.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl backdrop-blur-md flex items-center gap-2 transition-all"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                <span>Direct B2B Call</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 11. VERIFIED CUSTOMER REVIEWS */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">
              Real Feedback
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Verified Customer Reviews
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(reviews.length > 0 ? reviews : [
            {
              id: 'r1',
              userName: 'Ali Raza',
              userCity: 'Lahore',
              rating: 5,
              comment: 'Ordered Dell Latitude 7420 Carbon. Exactly as described, 10/10 condition and delivered next day via COD in Lahore!',
              date: '2 days ago',
              verifiedPurchase: true
            },
            {
              id: 'r2',
              userName: 'Kamran Siddiqui',
              userCity: 'Karachi',
              rating: 5,
              comment: 'Great experience buying an open box MacBook. Verified serial numbers and genuine charger. Highly recommended marketplace!',
              date: '4 days ago',
              verifiedPurchase: true
            },
            {
              id: 'r3',
              userName: 'Zubair Shah',
              userCity: 'Islamabad',
              rating: 5,
              comment: 'Purchased 5 laptops for my software agency with wholesale discount. Fast communication on WhatsApp and smooth invoice.',
              date: '1 week ago',
              verifiedPurchase: true
            }
          ]).slice(0, 3).map((rev) => (
            <div
              key={rev.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < (rev.rating || 5) ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`}
                    />
                  ))}
                </div>
                {rev.verifiedPurchase && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
                "{rev.comment}"
              </p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-bold text-slate-800 dark:text-slate-200">{rev.userName} ({rev.userCity || 'Pakistan'})</span>
                <span>{rev.date}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 12. FAQ ACCORDION */}
      {/* ========================================================================= */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-2 mb-8">
          <span className="text-xs font-black text-amber-500 uppercase tracking-widest">
            Common Questions
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs transition-colors"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 dark:text-white hover:text-amber-500"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-amber-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/60 pt-3 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};
