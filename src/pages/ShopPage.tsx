import React, { useState, useMemo } from 'react';
import { 
  Filter, 
  X, 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  RotateCcw,
  Grid,
  List,
  Sparkles,
  Check,
  Store,
  Flame,
  Award,
  Star,
  Layers,
  Tag
} from 'lucide-react';
import { Product, StoreSettings, CategoryItem } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  laptops: Product[];
  categories?: CategoryItem[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedSubCategory?: string;
  setSelectedSubCategory?: (sub: string) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSelectLaptop: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
  storeSettings: StoreSettings;
  onQuickView?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  wishlist?: Product[];
  wishlistIds?: string[];
  compareList?: Product[];
  onToggleCompare?: (product: Product) => void;
  compareIds?: string[];
  setSelectedStoreSlug?: (slug: string) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  laptops,
  categories = [],
  selectedCategory,
  setSelectedCategory,
  selectedSubCategory = 'all',
  setSelectedSubCategory,
  selectedBrand,
  setSelectedBrand,
  searchQuery,
  setSearchQuery,
  onSelectLaptop,
  onAddToCart,
  onBuyNow,
  storeSettings,
  onQuickView,
  onToggleWishlist,
  wishlist = [],
  wishlistIds: explicitWishlistIds,
  compareList = [],
  onToggleCompare,
  compareIds: explicitCompareIds,
  setSelectedStoreSlug
}) => {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [conditionFilter, setConditionFilter] = useState('all');
  const [selectedStoreId, setSelectedStoreId] = useState('all');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(800000);
  const [sortBy, setSortBy] = useState<'trending' | 'featured' | 'popular' | 'price-low' | 'price-high' | 'rating' | 'latest'>('trending');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const wishlistIds = useMemo(() => explicitWishlistIds || wishlist.map(p => p.id), [explicitWishlistIds, wishlist]);
  const compareIds = useMemo(() => explicitCompareIds || compareList.map(p => p.id), [explicitCompareIds, compareList]);

  // Dynamic filter sets
  const brands = useMemo(() => Array.from(new Set(laptops.map(l => l.brand).filter(Boolean))), [laptops]);
  const conditions = ['Brand New', 'Fresh Imported', 'Open Box', 'Certified Refurbished'];

  // Dynamic stores list gathered from aggregated products
  const stores = useMemo(() => {
    const storeMap = new Map<string, { id: string; name: string; slug?: string }>();
    laptops.forEach(p => {
      const sId = p.storeId || 'store-admin';
      const sName = p.storeName || 'Zentor Official Store';
      const sSlug = p.storeSlug || 'zentor-official-store';
      if (!storeMap.has(sId)) {
        storeMap.set(sId, { id: sId, name: sName, slug: sSlug });
      }
    });
    return Array.from(storeMap.values());
  }, [laptops]);

  // Current active category object
  const activeCategoryObj = useMemo(() => {
    return categories.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase());
  }, [categories, selectedCategory]);

  // Subcategories with real-time product counts for active category or across all products
  const availableSubcategoriesWithCounts = useMemo(() => {
    const countsMap = new Map<string, number>();

    laptops.forEach(p => {
      if (selectedCategory !== 'all' && p.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
        return;
      }
      if (p.subCategory && p.subCategory.trim()) {
        const subTrimmed = p.subCategory.trim();
        countsMap.set(subTrimmed, (countsMap.get(subTrimmed) || 0) + 1);
      }
    });

    let subList: string[] = [];

    if (activeCategoryObj && activeCategoryObj.subcategories && activeCategoryObj.subcategories.length > 0) {
      const set = new Set<string>([...activeCategoryObj.subcategories, ...Array.from(countsMap.keys())]);
      subList = Array.from(set);
    } else if (selectedCategory !== 'all') {
      subList = Array.from(countsMap.keys());
    } else {
      const fromProducts = Array.from(countsMap.keys());
      const fallbackPopular = [
        'Laptops & Notebooks',
        'Smartphones',
        'Men\'s Fashion',
        'Women\'s Fashion',
        'Skincare',
        'Audio & Headphones',
        'Living Room Furniture',
        'Pantry & Staples',
        'Gaming Consoles & Gear',
        'Tablets & iPads',
        'Watches & Wearables',
        'Fitness & Gym'
      ];
      const combinedSet = new Set<string>([...fromProducts, ...fallbackPopular]);
      subList = Array.from(combinedSet);
    }

    return subList.map(name => ({
      name,
      count: countsMap.get(name) || 0
    }));
  }, [activeCategoryObj, selectedCategory, laptops]);

  const activeSubcategories = useMemo(() => {
    return availableSubcategoriesWithCounts.map(s => s.name);
  }, [availableSubcategoriesWithCounts]);

  const resetFilters = () => {
    setSelectedCategory('all');
    if (setSelectedSubCategory) setSelectedSubCategory('all');
    setSelectedBrand('all');
    setConditionFilter('all');
    setSelectedStoreId('all');
    setMinPrice(0);
    setMaxPrice(800000);
    setSearchQuery('');
  };

  // Filter & Sort products across the unified catalog
  const filteredProducts = useMemo(() => {
    return laptops.filter(product => {
      // Search query across name, brand, model, description, category, and storeName
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = product.name?.toLowerCase().includes(q);
        const matchesBrand = product.brand?.toLowerCase().includes(q);
        const matchesCat = product.category?.toLowerCase().includes(q);
        const matchesSubCat = product.subCategory?.toLowerCase().includes(q);
        const matchesProc = product.processor?.toLowerCase().includes(q);
        const matchesSku = product.sku?.toLowerCase().includes(q);
        const matchesStore = product.storeName?.toLowerCase().includes(q);
        if (!matchesName && !matchesBrand && !matchesCat && !matchesSubCat && !matchesProc && !matchesSku && !matchesStore) return false;
      }

      // Store Filter
      if (selectedStoreId !== 'all') {
        if (product.storeId !== selectedStoreId && product.storeSlug !== selectedStoreId) {
          return false;
        }
      }

      // Category
      if (selectedCategory !== 'all' && product.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      // SubCategory
      if (selectedSubCategory && selectedSubCategory !== 'all') {
        if (!product.subCategory || product.subCategory.toLowerCase() !== selectedSubCategory.toLowerCase()) {
          return false;
        }
      }

      // Brand
      if (selectedBrand !== 'all' && product.brand?.toLowerCase() !== selectedBrand.toLowerCase()) {
        return false;
      }

      // Condition
      if (conditionFilter !== 'all' && product.condition?.toLowerCase() !== conditionFilter.toLowerCase()) {
        return false;
      }

      // Price range
      if (Number(product.price) < minPrice || Number(product.price) > maxPrice) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'trending') {
        return (Number(b.trendingScore) || 0) - (Number(a.trendingScore) || 0);
      }
      if (sortBy === 'popular') {
        return ((b.reviewCount || 0) + (b.stock || 0)) - ((a.reviewCount || 0) + (a.stock || 0));
      }
      if (sortBy === 'price-low') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sortBy === 'price-high') return (Number(b.price) || 0) - (Number(a.price) || 0);
      if (sortBy === 'rating') return (Number(b.rating) || 5) - (Number(a.rating) || 5);
      if (sortBy === 'latest') return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [laptops, searchQuery, selectedStoreId, selectedCategory, selectedSubCategory, selectedBrand, conditionFilter, minPrice, maxPrice, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-20 font-sans">
      
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[11px] font-black text-amber-500 uppercase tracking-widest">
            Unified Multi-Vendor Marketplace Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {selectedCategory === 'all' ? 'All Products Across All Stores' : selectedCategory}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Showing {filteredProducts.length} verified products with real-time stock and store attribution
          </p>
        </div>

        {/* Sort and View controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 shadow-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden cursor-pointer"
            >
              <option value="trending">🔥 Smart Trending Score</option>
              <option value="popular">⭐ Most Popular & Best Selling</option>
              <option value="featured">✨ Featured First</option>
              <option value="latest">✨ Newest Listings</option>
              <option value="price-low">💰 Price: Low to High</option>
              <option value="price-high">💎 Price: High to Low</option>
              <option value="rating">🏆 Highest Customer Rating</option>
            </select>
          </div>

          <button
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden bg-amber-500 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Filter className="w-3.5 h-3.5" /> Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-6">
        
        {/* SIDEBAR FILTERS (Desktop) */}
        <aside className="hidden md:block space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="font-black text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-amber-500" /> Filter Marketplace
            </span>
            <button
              onClick={resetFilters}
              className="text-[11px] font-bold text-red-500 hover:text-red-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Filter by Seller Store */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-900 dark:text-white block flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-amber-500" /> Verified Seller Store
            </label>
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedStoreId('all')}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedStoreId === 'all'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                All Stores ({laptops.length})
              </button>
              {stores.map((s) => {
                const count = laptops.filter(p => p.storeId === s.id || p.storeSlug === s.slug).length;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStoreId(s.id)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                      selectedStoreId === s.id
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate">{s.name}</span>
                    <span className="text-[10px] opacity-75 font-mono ml-1">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Departments / Categories */}
          <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-900 dark:text-white block">
              Department / Category
            </label>
            <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  if (setSelectedSubCategory) setSelectedSubCategory('all');
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                All Departments
              </button>
              {categories.map((cat) => {
                const isCatActive = selectedCategory.toLowerCase() === cat.name.toLowerCase();
                const count = laptops.filter(l => l.category?.toLowerCase() === cat.name.toLowerCase()).length;
                return (
                  <div key={cat.id} className="space-y-1">
                    <button
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        if (setSelectedSubCategory) setSelectedSubCategory('all');
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${
                        isCatActive
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-[10px] opacity-75 font-mono">({count})</span>
                    </button>

                    {/* Expand subcategories if category is active */}
                    {isCatActive && cat.subcategories && cat.subcategories.length > 0 && (
                      <div className="pl-3 py-1 space-y-1 border-l-2 border-amber-500/40 ml-2">
                        {cat.subcategories.map((sub, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => setSelectedSubCategory && setSelectedSubCategory(sub)}
                            className={`w-full text-left px-2 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                              selectedSubCategory.toLowerCase() === sub.toLowerCase()
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-bold'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            • {sub}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Brands */}
          <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-900 dark:text-white block">
              Brand
            </label>
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedBrand('all')}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium ${
                  selectedBrand === 'all' ? 'font-bold text-amber-600 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All Brands
              </button>
              {brands.map((b) => (
                <button
                  key={b}
                  onClick={() => setSelectedBrand(b)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium ${
                    selectedBrand === b ? 'font-bold text-amber-600 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Condition */}
          <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-900 dark:text-white block">
              Product Condition
            </label>
            <div className="space-y-1">
              <button
                onClick={() => setConditionFilter('all')}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs ${
                  conditionFilter === 'all' ? 'font-bold text-amber-600' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All Conditions
              </button>
              {conditions.map((c) => (
                <button
                  key={c}
                  onClick={() => setConditionFilter(c)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs ${
                    conditionFilter === c ? 'font-bold text-amber-600' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Max Price</span>
              <span className="text-amber-600 font-mono">PKR {maxPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="800000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </aside>

        {/* PRODUCTS GRID */}
        <main className="md:col-span-3 space-y-5">

          {/* INTERACTIVE SUBCATEGORY SELECTION BAR FOR ALL PRODUCTS & DEPARTMENTS */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 sm:p-4 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    Subcategories & Product Types
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    {selectedCategory === 'all' 
                      ? 'Explore subcategories across all marketplace departments' 
                      : `Filter by subcategory in ${selectedCategory}`}
                  </p>
                </div>
              </div>

              {selectedSubCategory && selectedSubCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedSubCategory && setSelectedSubCategory('all')}
                  className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>View All Subcategories</span>
                </button>
              )}
            </div>

            {/* Scrollable Subcategories Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 scrollbar-thin">
              <button
                type="button"
                onClick={() => setSelectedSubCategory && setSelectedSubCategory('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  !selectedSubCategory || selectedSubCategory === 'all'
                    ? 'bg-amber-500 text-slate-950 shadow-xs shadow-amber-500/20 font-black'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All Products ({selectedCategory === 'all' ? laptops.length : laptops.filter(p => p.category?.toLowerCase() === selectedCategory.toLowerCase()).length})
              </button>

              {availableSubcategoriesWithCounts.map(sub => {
                const isSelected = selectedSubCategory && selectedSubCategory.toLowerCase() === sub.name.toLowerCase();
                return (
                  <button
                    key={sub.name}
                    type="button"
                    onClick={() => setSelectedSubCategory && setSelectedSubCategory(sub.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 shadow-xs shadow-amber-500/20 font-black ring-2 ring-amber-400/30'
                        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{sub.name}</span>
                    {sub.count > 0 && (
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                        isSelected 
                          ? 'bg-slate-950/20 text-slate-950 font-bold' 
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                      }`}>
                        {sub.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {selectedStoreId !== 'all' && (
              <span className="inline-flex items-center gap-1.5 bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-bold px-3 py-1 rounded-full">
                <Store className="w-3.5 h-3.5" />
                Store: {stores.find(s => s.id === selectedStoreId)?.name || selectedStoreId}
                <button onClick={() => setSelectedStoreId('all')} className="hover:text-red-500 ml-1 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-bold px-3 py-1 rounded-full">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory('all')} className="hover:text-red-500 ml-1 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedSubCategory && selectedSubCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-bold px-3 py-1 rounded-full">
                <Layers className="w-3.5 h-3.5" />
                Subcategory: {selectedSubCategory}
                <button onClick={() => setSelectedSubCategory && setSelectedSubCategory('all')} className="hover:text-red-500 ml-1 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedBrand !== 'all' && (
              <span className="inline-flex items-center gap-1.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold px-3 py-1 rounded-full">
                Brand: {selectedBrand}
                <button onClick={() => setSelectedBrand('all')} className="hover:text-red-500 ml-1 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold px-3 py-1 rounded-full">
                Search: "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="hover:text-red-500 ml-1 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          {/* Results Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto text-2xl font-black">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                No matching products found
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                We couldn't find any products matching your active filters. Try adjusting your price range, clearing brand/store filters, or searching for broader terms.
              </p>
              <button
                onClick={resetFilters}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  laptop={product}
                  onSelectLaptop={onSelectLaptop}
                  onAddToCart={onAddToCart}
                  storeSettings={storeSettings}
                  onQuickView={onQuickView}
                  onToggleWishlist={onToggleWishlist}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleCompare={onToggleCompare}
                  isCompared={compareIds.includes(product.id)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filter Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex justify-end md:hidden">
          <div className="w-4/5 max-w-sm bg-white dark:bg-slate-900 h-full p-6 overflow-y-auto space-y-6 animate-slide-in-right">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="font-black text-sm uppercase text-slate-900 dark:text-white flex items-center gap-2">
                <Filter className="w-4 h-4 text-amber-500" /> Filters
              </span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Store Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-900 dark:text-white block">
                Seller Store
              </label>
              <select
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 text-xs font-bold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <option value="all">All Stores</option>
                {stores.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Mobile Category Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-900 dark:text-white block">
                Department
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  if (setSelectedSubCategory) setSelectedSubCategory('all');
                }}
                className="w-full bg-slate-100 dark:bg-slate-800 text-xs font-bold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <option value="all">All Departments</option>
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Price Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span>Max Price</span>
                <span className="text-amber-500 font-mono">PKR {maxPrice.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="10000"
                max="800000"
                step="5000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full bg-amber-500 text-slate-950 font-bold text-xs py-3 rounded-xl shadow-lg"
            >
              Apply Filters ({filteredProducts.length} Results)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
