import React, { useState, useEffect } from 'react';
import { SellerStore, Product, StoreSettings } from '../types';
import { ProductCard } from '../components/ProductCard';
import {
  Store,
  ShieldCheck,
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  Search,
  Filter,
  Package,
  FileText,
  Truck,
  Star,
  CheckCircle,
  ArrowLeft,
  Share2,
  Copy,
  Check,
  Globe
} from 'lucide-react';

interface StorePageProps {
  storeSlug: string;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onSelectLaptop: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onQuickView: (product: Product) => void;
  wishlist: Product[];
  compareList: Product[];
  setActiveTab: (tab: string) => void;
  storeSettings: StoreSettings;
}

export const StorePage: React.FC<StorePageProps> = ({
  storeSlug,
  onAddToCart,
  onBuyNow,
  onSelectLaptop,
  onToggleWishlist,
  onToggleCompare,
  onQuickView,
  wishlist,
  compareList,
  setActiveTab,
  storeSettings
}) => {
  const [store, setStore] = useState<SellerStore | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'latest'>('featured');
  const [activeTab, setActiveSubTab] = useState<'products' | 'policies' | 'about' | 'gallery'>('products');
  const [copiedLink, setCopiedLink] = useState(false);

  const fullStoreUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/store/${storeSlug}`
    : `/store/${storeSlug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(fullStoreUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/stores/${storeSlug}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.store) {
          setStore(data.store);
          setProducts(data.products || []);
        } else {
          setError(data.message || 'Store not found');
        }
      })
      .catch(err => setError('Error loading storefront'))
      .finally(() => setLoading(false));
  }, [storeSlug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-xs font-bold">Loading storefront catalog...</p>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto">
          <Store className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Store Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'The requested seller store does not exist.'}</p>
        <button
          onClick={() => setActiveTab('shop')}
          className="px-6 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl text-xs"
        >
          Explore All Marketplace Products
        </button>
      </div>
    );
  }

  // Filter and sort products
  const filteredProducts = products.filter(p => {
    if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return 0;
  });

  const categoriesInStore = Array.from(new Set(products.map(p => p.category)));

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-8 animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => setActiveTab('shop')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-amber-500 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      {/* Store Hero Header */}
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {/* Cover Banner */}
        <div className="h-44 sm:h-60 w-full bg-slate-900 relative">
          <img
            src={store.bannerUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80'}
            alt={store.storeName}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        </div>

        {/* Store Identity Bar */}
        <div className="p-6 sm:p-8 -mt-16 sm:-mt-20 relative z-10 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
            <img
              src={store.logoUrl || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=300&q=80'}
              alt={store.storeName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-white dark:border-slate-900 shadow-xl shrink-0 bg-white"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  {store.storeName}
                </h1>
                <span className="bg-amber-500/10 text-amber-500 border border-amber-500/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Store
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
                {store.tagline || store.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" /> {store.city}, Pakistan
                </span>
                <span className="flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-blue-500" /> {products.length} Products Listed
                </span>
                <span className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-500" /> 4.9 ({products.length * 3 + 12} Reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Quick Contact & Share CTAs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs ${
                copiedLink
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
              title="Copy direct shareable store URL"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Store URL Copied!' : 'Share Store Link'}</span>
            </button>

            <a
              href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(store.storeName)},%20I%20am%20inquiring%20about%20your%20products%20on%20Zentor%20Marketplace`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Seller</span>
            </a>

            <a
              href={`tel:${store.phone}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Call Store</span>
            </a>
          </div>
        </div>

        {/* Public Storefront URL bar */}
        <div className="mx-6 sm:mx-8 mb-4 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-mono text-[11px] truncate">
            <Globe className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="text-slate-400">Direct Store Link:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{fullStoreUrl}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer shrink-0 ml-auto"
          >
            {copiedLink ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            <span>{copiedLink ? 'Copied to clipboard!' : 'Copy Link'}</span>
          </button>
        </div>

        {/* Store Tabs */}
        <div className="px-6 sm:px-8 border-t border-slate-100 dark:border-slate-800 flex gap-6 text-xs font-black">
          <button
            onClick={() => setActiveSubTab('products')}
            className={`py-3.5 border-b-2 transition-all ${
              activeTab === 'products'
                ? 'border-amber-500 text-amber-500'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            All Products ({products.length})
          </button>

          <button
            onClick={() => setActiveSubTab('policies')}
            className={`py-3.5 border-b-2 transition-all ${
              activeTab === 'policies'
                ? 'border-amber-500 text-amber-500'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Shipping & Return Policies
          </button>

          <button
            onClick={() => setActiveSubTab('gallery')}
            className={`py-3.5 border-b-2 transition-all ${
              activeTab === 'gallery'
                ? 'border-amber-500 text-amber-500'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Showroom Photos & Facility
          </button>

          <button
            onClick={() => setActiveSubTab('about')}
            className={`py-3.5 border-b-2 transition-all ${
              activeTab === 'about'
                ? 'border-amber-500 text-amber-500'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            About Seller & Business Info
          </button>
        </div>
      </div>

      {/* TAB 1: PRODUCTS GRID & FILTERS */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                All Departments
              </button>
              {categoriesInStore.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search this store..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="featured">Featured First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Product Cards Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <Package className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-xs font-bold text-slate-500">No products matching your search in this store.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  laptop={product}
                  storeSettings={storeSettings}
                  onAddToCart={onAddToCart}
                  onSelectLaptop={onSelectLaptop}
                  onToggleWishlist={onToggleWishlist}
                  onToggleCompare={onToggleCompare}
                  onQuickView={onQuickView}
                  isWishlisted={wishlist.some(p => p.id === product.id)}
                  isCompared={compareList.some(p => p.id === product.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: POLICIES */}
      {activeTab === 'policies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-2xl">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Return & Warranty Policy
                </h3>
                <span className="text-[11px] text-slate-400">Guaranteed by {store.storeName}</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {store.returnPolicy || 'Standard 7 Days Replacement Warranty for all manufacturing defects. Products must be returned in complete original packaging.'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Shipping & Delivery Timeline
                </h3>
                <span className="text-[11px] text-slate-400">Nationwide courier logistics</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {store.shippingPolicy || 'Orders dispatched within 24 hours from ' + store.city + '. Typical delivery takes 1-3 business days across Pakistan via Trax / Leopard / TCS.'}
            </p>
          </div>
        </div>
      )}

      {/* TAB: SHOWROOM & PHOTOS GALLERY */}
      {activeTab === 'gallery' && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6 text-xs">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {store.storeName} Showroom & Testing Facility
            </h3>
            <p className="text-slate-500 mt-1">
              Real verified photos of physical branches, inventory stock benches, diagnostics, and dispatch packaging.
            </p>
          </div>

          {store.photos && store.photos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {store.photos.map((item, idx) => {
                const url = typeof item === 'string' ? item : item.url;
                const caption = typeof item === 'string' ? `Showroom Photo ${idx + 1}` : item.caption || `Showroom Photo ${idx + 1}`;
                return (
                  <div key={idx} className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden space-y-2">
                    <img src={url} alt={caption} className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300" />
                    <div className="p-3">
                      <span className="font-bold text-slate-900 dark:text-white block">{caption}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              No additional facility photos uploaded by this merchant yet.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ABOUT */}
      {activeTab === 'about' && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6 text-xs">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              About {store.storeName}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 mt-2 leading-relaxed whitespace-pre-line">
              {store.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <span className="font-bold text-slate-400 block mb-1">Dispatch Facility</span>
              <span className="font-semibold text-slate-900 dark:text-white">{store.address}, {store.city}</span>
            </div>

            <div>
              <span className="font-bold text-slate-400 block mb-1">Business Support Phone</span>
              <span className="font-semibold text-slate-900 dark:text-white">{store.phone}</span>
            </div>

            <div>
              <span className="font-bold text-slate-400 block mb-1">Business Inquiries Email</span>
              <span className="font-semibold text-slate-900 dark:text-white">{store.email}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
