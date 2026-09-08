import React from 'react';
import { ShoppingBag, Eye, MessageSquare, ShieldCheck, Heart, GitCompare, Star, CheckCircle2 } from 'lucide-react';
import { Product, StoreSettings } from '../types';
import { motion } from 'motion/react';
import { detectProductCategory, getCategoryTechnicalHighlights } from '../utils/categoryOptions';

interface ProductCardProps {
  laptop: Product;
  onSelectLaptop: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  storeSettings?: StoreSettings;
  onQuickView?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleCompare?: (product: Product) => void;
  isCompared?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  laptop,
  onSelectLaptop,
  onAddToCart,
  storeSettings,
  onQuickView,
  onToggleWishlist,
  isWishlisted = false,
  onToggleCompare,
  isCompared = false
}) => {
  if (!laptop) return null;

  const laptopPrice = Number(laptop.price) || 0;
  const laptopMarketPrice = Number(laptop.marketPrice) || 0;

  const discountPercent = laptopMarketPrice > laptopPrice 
    ? Math.round(((laptopMarketPrice - laptopPrice) / laptopMarketPrice) * 100) 
    : 0;

  const categoryGroup = detectProductCategory(laptop.category, laptop.subCategory, laptop.name);
  const highlights = getCategoryTechnicalHighlights(laptop, categoryGroup).slice(0, 2);

  const whatsappMessage = `Assalam-o-Alaikum Zentor Marketplace, I am interested in: ${laptop.name || 'Product'} (${laptop.brand || ''} - ${laptop.category || ''}). Price: PKR ${laptopPrice.toLocaleString()}. Please confirm stock availability and express delivery.`;
  const whatsappNumber = storeSettings?.whatsappNumber || '+923015973935';
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace('+', '')}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 sm:p-3.5 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col group justify-between relative overflow-hidden text-left"
    >
      <div>
        {/* Top Image Container */}
        <div className="relative h-40 sm:h-44 bg-slate-50 dark:bg-slate-800/80 rounded-xl mb-3 flex items-center justify-center overflow-hidden">
          <img 
            src={laptop.images?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80'} 
            alt={laptop.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
            onClick={() => onSelectLaptop(laptop)}
            loading="lazy"
          />

          {/* Left Badges (Stock / Discount / Condition) */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {laptop.badge && (
              <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shadow-sm">
                {laptop.badge}
              </span>
            )}
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase shadow-xs ${
              laptop.stock > 0 
                ? (laptop.stock <= 2 ? 'bg-orange-500 text-white' : 'bg-emerald-600 text-white') 
                : 'bg-red-600 text-white'
            }`}>
              {laptop.stock > 0 ? (laptop.stock <= 2 ? `ONLY ${laptop.stock} LEFT` : 'IN STOCK') : 'SOLD OUT'}
            </span>
            {discountPercent > 0 && (
              <span className="bg-slate-900 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                -{discountPercent}% OFF
              </span>
            )}
          </div>

          {/* Right Action Floating Buttons */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
            {onToggleWishlist && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(laptop);
                }}
                className={`p-1.5 rounded-lg backdrop-blur-md shadow-md transition-all ${
                  isWishlisted 
                    ? 'bg-red-500 text-white' 
                    : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:text-red-500'
                }`}
                title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            )}

            {onToggleCompare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCompare(laptop);
                }}
                className={`p-1.5 rounded-lg backdrop-blur-md shadow-md transition-all ${
                  isCompared 
                    ? 'bg-amber-500 text-slate-950 font-bold' 
                    : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:text-amber-500'
                }`}
                title={isCompared ? 'In comparison' : 'Compare product'}
              >
                <GitCompare className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick View Button on Hover */}
          {onQuickView && (
            <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickView(laptop);
                }}
                className="pointer-events-auto bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:bg-amber-500 hover:text-slate-950 text-[11px] font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> Quick View
              </button>
            </div>
          )}
        </div>

        {/* Category & Brand Header */}
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 dark:text-slate-500 mb-1">
          <span className="uppercase text-amber-600 dark:text-amber-400 font-extrabold">{laptop.brand}</span>
          <div className="flex items-center gap-1">
            {laptop.storeName && (
              <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded truncate max-w-[90px]">
                {laptop.storeName}
              </span>
            )}
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full truncate max-w-[90px]">
              {laptop.category}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 
          onClick={() => onSelectLaptop(laptop)}
          className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2 leading-tight group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors cursor-pointer min-h-[2.5rem]"
        >
          {laptop.name}
        </h3>

        {/* Rating and Reviews */}
        <div className="flex items-center gap-1.5 mt-1.5 mb-2.5">
          <div className="flex items-center text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <span className="text-xs font-bold text-slate-900 dark:text-white ml-1">
              {laptop.rating || '4.9'}
            </span>
          </div>
          <span className="text-[10px] text-slate-400">
            ({laptop.reviewCount || 18})
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium ml-auto">
            {laptop.condition || 'Fresh Imported'}
          </span>
        </div>

        {/* Dynamic Category Specs Pills */}
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2 space-y-1 text-[10px] text-slate-600 dark:text-slate-300 mb-2.5 border border-slate-100 dark:border-slate-800">
          {highlights.map((hl, idx) => (
            <div key={idx} className="flex items-center justify-between gap-1 text-[10px] truncate">
              <span className="text-slate-400 text-[9px] font-medium truncate">{hl.label}:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 truncate">{hl.value}</span>
            </div>
          ))}
          {highlights.length === 0 && (
            <div className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold truncate">
              <CheckCircle2 className="w-3 h-3 shrink-0" />
              <span>Verified Quality Inspected</span>
            </div>
          )}
          <div className="flex items-center justify-between pt-0.5 text-[9px] text-slate-500 border-t border-slate-200/50 dark:border-slate-700/50">
            <span className="flex items-center gap-1 truncate text-emerald-600 dark:text-emerald-400 font-bold">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              {laptop.warranty || 'Checking Warranty'}
            </span>
          </div>
        </div>
      </div>

      {/* Pricing & Actions */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Zentor Price</span>
            <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
              PKR {laptopPrice.toLocaleString()}
            </div>
          </div>
          {laptopMarketPrice > laptopPrice && (
            <div className="text-right">
              <span className="text-[11px] text-slate-400 line-through">
                PKR {laptopMarketPrice.toLocaleString()}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          <button
            onClick={() => onAddToCart(laptop)}
            disabled={laptop.stock <= 0}
            className="col-span-3 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all disabled:opacity-40"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs transition-all"
            title="Order instantly on WhatsApp"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Order</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
};
