import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  PhoneCall, 
  ShieldCheck, 
  Truck, 
  Battery, 
  Check, 
  ChevronRight, 
  Sparkles, 
  Package, 
  ArrowLeft, 
  Share2,
  Heart,
  GitCompare,
  Star,
  MessageSquare
} from 'lucide-react';
import { Product, StoreSettings } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  laptop: Product;
  allLaptops: Product[];
  onAddToCart: (product: Product, quantity?: number) => void;
  onBuyNow: (product: Product) => void;
  onSelectLaptop: (product: Product) => void;
  setActiveTab: (tab: string) => void;
  storeSettings: StoreSettings;
  onToggleWishlist?: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleCompare?: (product: Product) => void;
  isCompared?: boolean;
  onOpenReviewModal?: (product: Product) => void;
  onVisitStore?: (storeSlug: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  laptop,
  allLaptops = [],
  onAddToCart,
  onBuyNow,
  onSelectLaptop,
  setActiveTab,
  storeSettings,
  onToggleWishlist,
  isWishlisted = false,
  onToggleCompare,
  isCompared = false,
  onOpenReviewModal,
  onVisitStore
}) => {
  if (!laptop) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Product Not Found</h2>
        <p className="text-xs text-slate-500">The product you are looking for is currently unavailable or has been moved.</p>
        <button
          onClick={() => setActiveTab('shop')}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-2xl shadow-md transition-all cursor-pointer"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  const laptopPrice = Number(laptop.price) || 0;
  const laptopMarketPrice = Number(laptop.marketPrice) || 0;

  const images = laptop.images && laptop.images.length > 0 ? laptop.images : [
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'
  ];
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);

  // Automatically update the main displayed image and reset state when viewing a different product
  useEffect(() => {
    const firstImg = laptop?.images && laptop.images.length > 0
      ? laptop.images[0]
      : 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80';
    setSelectedImage(firstImg);
    setQuantity(1);
  }, [laptop?.id, laptop?.images]);

  const discountPercent = laptopMarketPrice > laptopPrice 
    ? Math.round(((laptopMarketPrice - laptopPrice) / laptopMarketPrice) * 100) 
    : 0;

  const whatsappMsg = `Assalam-o-Alaikum Zentor Store, I want to purchase: ${laptop.name} (SKU: ${laptop.sku || laptop.id}). Price: PKR ${laptopPrice.toLocaleString()}. Please confirm delivery to my city.`;
  const whatsappUrl = `https://wa.me/${(storeSettings.whatsappNumber || '+923319060667').replace('+', '')}?text=${encodeURIComponent(whatsappMsg)}`;

  const relatedProducts = allLaptops
    .filter(l => l && l.id !== laptop.id && (l.brand === laptop.brand || l.category === laptop.category))
    .slice(0, 4);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-12">
      
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <button
          onClick={() => setActiveTab('shop')}
          className="flex items-center gap-1.5 font-bold hover:text-amber-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </button>

        <div className="flex items-center gap-1">
          <button onClick={() => setActiveTab('home')} className="hover:underline">Home</button>
          <span>/</span>
          <span className="text-amber-600 font-bold">{laptop.category}</span>
          <span>/</span>
          <span className="truncate max-w-[180px] font-medium">{laptop.name}</span>
        </div>
      </div>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Gallery (5 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative h-[380px] sm:h-[460px] bg-slate-50 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center p-4">
            <img
              src={selectedImage}
              alt={laptop.name}
              className="max-h-full max-w-full object-contain"
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {laptop.badge && (
                <span className="bg-amber-500 text-slate-950 text-xs font-black px-3 py-1 rounded-xl uppercase tracking-wider shadow-md">
                  {laptop.badge}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-lg shadow-sm">
                  SAVE {discountPercent}%
                </span>
              )}
            </div>

            {/* Wishlist & Share action */}
            <div className="absolute top-4 right-4 flex gap-2">
              {onToggleWishlist && (
                <button
                  onClick={() => onToggleWishlist(laptop)}
                  className={`p-2.5 rounded-2xl shadow-md backdrop-blur-md transition-all ${
                    isWishlisted ? 'bg-red-500 text-white' : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200'
                  }`}
                  title="Save to Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              )}

              {onToggleCompare && (
                <button
                  onClick={() => onToggleCompare(laptop)}
                  className={`p-2.5 rounded-2xl shadow-md backdrop-blur-md transition-all ${
                    isCompared ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200'
                  }`}
                  title="Compare Product"
                >
                  <GitCompare className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={handleShare}
                className="p-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 shadow-md text-slate-700 dark:text-slate-200 hover:text-amber-500"
                title="Share link"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {copied && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-xs px-3 py-1.5 rounded-xl font-bold">
                Link Copied!
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 bg-slate-50 dark:bg-slate-900 transition-all ${
                    selectedImage === img
                      ? 'border-amber-500 shadow-md scale-105'
                      : 'border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Specs, Price, Actions (6 cols) */}
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-black text-amber-600 uppercase tracking-wider">{laptop.brand} • {laptop.category}</span>
              <span className="font-mono text-[11px]">SKU: {laptop.sku || laptop.id}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 leading-snug">
              {laptop.name}
            </h1>

            {/* Rating & Condition */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-amber-500" />
                <span className="font-bold text-sm text-slate-900 dark:text-white">{laptop.rating || '4.9'}</span>
              </div>
              <span className="text-xs text-slate-400">({laptop.reviewCount || 24} customer reviews)</span>
              
              {onOpenReviewModal && (
                <button
                  onClick={() => onOpenReviewModal(laptop)}
                  className="text-xs text-amber-600 hover:underline font-bold"
                >
                  Write a Review
                </button>
              )}

              <span className="ml-auto bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-black px-2.5 py-0.5 rounded-full">
                {laptop.condition || 'Brand New'}
              </span>
            </div>

            {/* Price Box */}
            <div className="mt-5 p-5 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Special Zentor Price</span>
                <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  PKR {laptopPrice.toLocaleString()}
                </div>
              </div>

              {laptopMarketPrice > laptopPrice && (
                <div className="text-right">
                  <span className="text-xs text-slate-400 line-through block">
                    PKR {laptopMarketPrice.toLocaleString()}
                  </span>
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                    Save PKR {(laptopMarketPrice - laptopPrice).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Key Technical Highlights Grid */}
            <div className="mt-6 space-y-3">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Technical Highlights
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {laptop.processor && (
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block">Processor</span>
                    <span className="font-black text-slate-800 dark:text-slate-200 truncate block mt-0.5">{laptop.processor}</span>
                  </div>
                )}
                {laptop.ram && (
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block">Memory (RAM)</span>
                    <span className="font-black text-slate-800 dark:text-slate-200 block mt-0.5">{laptop.ram} {laptop.ramType || ''}</span>
                  </div>
                )}
                {laptop.storage && (
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block">Storage</span>
                    <span className="font-black text-slate-800 dark:text-slate-200 block mt-0.5">{laptop.storage}</span>
                  </div>
                )}
                {laptop.displaySize && (
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block">Display Screen</span>
                    <span className="font-black text-slate-800 dark:text-slate-200 block mt-0.5">{laptop.displaySize}</span>
                  </div>
                )}
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 block">Warranty</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400 block mt-0.5">{laptop.warranty || 'Checking Warranty'}</span>
                </div>
                {laptop.batteryHealth && (
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block">Battery Health</span>
                    <span className="font-black text-emerald-600 block mt-0.5">{laptop.batteryHealth}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Stock status */}
            <div className="mt-4 flex items-center gap-2 text-xs font-bold">
              {laptop.stock > 0 ? (
                <span className="text-emerald-600 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> In Stock ({laptop.stock} units available for instant dispatch)
                </span>
              ) : (
                <span className="text-red-500">Currently Sold Out</span>
              )}
            </div>
          </div>

          {/* Quantity & CTAs */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-l-2xl transition-colors"
                >
                  -
                </button>
                <span className="px-4 font-black text-sm text-slate-900 dark:text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(laptop.stock || 10, quantity + 1))}
                  className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-r-2xl transition-colors"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => onAddToCart(laptop, quantity)}
                disabled={laptop.stock <= 0}
                className="flex-1 bg-slate-950 hover:bg-slate-900 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-black text-sm py-3.5 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart (PKR {(laptopPrice * quantity).toLocaleString()})
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onBuyNow(laptop)}
                disabled={laptop.stock <= 0}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm py-3 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <span>Instant Checkout</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm py-3 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Order</span>
              </a>
            </div>

            {/* Delivery & Protection Badges */}
            <div className="grid grid-cols-2 gap-3 pt-3 text-[11px] text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>100% Genuine Certified</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-amber-500 shrink-0" />
                <span>TCS / Leopard Insured Delivery</span>
              </div>
            </div>

            {/* Seller Merchant Information */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Sold & Fulfilled by
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-black text-sm text-slate-900 dark:text-white">
                    {laptop.storeName || 'Zentor Official Store'}
                  </span>
                  <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-md border border-amber-500/20">
                    Verified Partner
                  </span>
                </div>
              </div>

              {laptop.storeSlug && onVisitStore && (
                <button
                  type="button"
                  onClick={() => onVisitStore(laptop.storeSlug!)}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black transition-colors"
                >
                  Visit Store
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="pt-12 border-t border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Similar Products in {laptop.category}
            </h2>
            <button
              onClick={() => setActiveTab('shop')}
              className="text-xs font-bold text-amber-600 hover:underline"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                laptop={p}
                onSelectLaptop={onSelectLaptop}
                onAddToCart={(prod) => onAddToCart(prod)}
                storeSettings={storeSettings}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
