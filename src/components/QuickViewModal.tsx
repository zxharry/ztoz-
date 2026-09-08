import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { X, ShoppingBag, MessageSquare, ShieldCheck, Truck, Check, Star, Heart, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { detectProductCategory, getCategoryTechnicalHighlights } from '../utils/categoryOptions';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onWhatsAppOrder?: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onNavigateDetail?: (productId: string) => void;
  onSelectProduct?: (product: Product) => void;
  storeSettings?: any;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onWhatsAppOrder,
  onToggleWishlist,
  isWishlisted,
  onNavigateDetail,
  onSelectProduct,
  storeSettings
}) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
  }, [product?.id]);

  if (!isOpen || !product) return null;

  const productPrice = Number(product.price) || 0;
  const productMarketPrice = Number(product.marketPrice) || 0;

  const images = product.images && product.images.length > 0 ? product.images : [
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'
  ];

  const handleWhatsApp = () => {
    if (onWhatsAppOrder) {
      onWhatsAppOrder(product);
    } else {
      const waNumber = (storeSettings?.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '') || '923015973935';
      const msg = `Assalam-o-Alaikum Zentor Marketplace, I am interested in: ${product.name} (PKR ${productPrice.toLocaleString()}). Please confirm delivery & stock.`;
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`, '_blank');
    }
    onClose();
  };

  const handleGoToDetail = () => {
    onClose();
    if (onSelectProduct) {
      onSelectProduct(product);
    } else if (onNavigateDetail) {
      onNavigateDetail(product.id);
    }
  };

  const categoryGroup = detectProductCategory(product.category, product.subCategory, product.name);
  const technicalHighlights = getCategoryTechnicalHighlights(product, categoryGroup).slice(0, 4);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-3 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl sm:max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden relative my-auto max-h-[88vh] flex flex-col"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-2.5 right-2.5 z-20 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-1.5 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-md transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 overflow-y-auto">
            {/* Gallery Column */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-800">
              <div>
                <div className="relative h-40 sm:h-48 bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner group flex items-center justify-center">
                  <img
                    src={images[selectedImage] || images[0]}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                  />
                  {product.badge && (
                    <span className="absolute top-2 left-2 bg-amber-500 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider shadow-sm">
                      {product.badge}
                    </span>
                  )}
                  <button
                    onClick={() => onToggleWishlist(product)}
                    className={`absolute top-2 right-2 p-1.5 rounded-lg shadow-sm backdrop-blur-md transition-colors cursor-pointer ${
                      isWishlisted ? 'bg-red-500 text-white' : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Thumbnails */}
                {images.length > 1 && (
                  <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-0.5">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`w-9 h-9 rounded-lg overflow-hidden border-2 shrink-0 transition-all bg-white dark:bg-slate-900 cursor-pointer ${
                          selectedImage === idx
                            ? 'border-amber-500 shadow-xs scale-105'
                            : 'border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-1 mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-[9px] text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1 font-semibold">
                  <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span className="truncate">100% Genuine</span>
                </div>
                <div className="flex items-center gap-1 font-semibold">
                  <Truck className="w-3 h-3 text-amber-500 shrink-0" />
                  <span className="truncate">Fast Insured Delivery</span>
                </div>
              </div>
            </div>

            {/* Details Column */}
            <div className="p-3 sm:p-3.5 flex flex-col justify-between space-y-2">
              <div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider text-[9px]">
                    {product.brand} • {product.category}
                  </span>
                  <span className="font-mono text-[9px]">SKU: {product.sku || product.id}</span>
                </div>

                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5 leading-snug line-clamp-2">
                  {product.name}
                </h3>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span className="font-bold text-[11px] text-slate-900 dark:text-white">
                      {product.rating || '4.9'}
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400">
                    ({product.reviewCount || 20}+ reviews)
                  </span>
                  <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[8px] font-black px-1.5 py-0.5 rounded-full ml-auto">
                    {product.condition || 'Brand New'}
                  </span>
                </div>

                {/* Price block */}
                <div className="mt-1.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-baseline justify-between">
                  <div>
                    <span className="text-[8px] font-bold text-slate-500 uppercase block">Special Price</span>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      PKR {productPrice.toLocaleString()}
                    </div>
                  </div>
                  {productMarketPrice > productPrice && (
                    <div className="text-right">
                      <span className="text-[9px] text-slate-400 line-through block">
                        PKR {productMarketPrice.toLocaleString()}
                      </span>
                      <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400">
                        Save PKR {(productMarketPrice - productPrice).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Product General Description */}
                <div className="mt-1.5 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-[9px] space-y-0.5">
                  <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200 text-[9px]">
                    <span className="w-1 h-1 rounded-full bg-amber-500"></span>
                    <span>Description & Features</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {product.description && product.description.trim() 
                      ? product.description 
                      : `Genuine and quality tested with checking warranty in ${product.condition || 'Brand New'} condition.`}
                  </p>
                </div>

                {/* Dynamic Category Key Specs Pills */}
                <div className="mt-1.5 space-y-1">
                  <h4 className="text-[9px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Key Specifications
                  </h4>
                  <div className="grid grid-cols-2 gap-1 text-[9px]">
                    {technicalHighlights.map((hl, hIdx) => (
                      <div key={hIdx} className="bg-slate-50 dark:bg-slate-800/80 p-1.5 rounded-lg border border-slate-100 dark:border-slate-700/60">
                        <span className="text-[8px] text-slate-400 block leading-tight truncate">{hl.label}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                          {hl.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stock status */}
                <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                  {product.stock > 0 ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" /> In Stock ({product.stock} units available)
                    </span>
                  ) : (
                    <span className="text-red-500 font-bold">Currently Sold Out</span>
                  )}
                </div>
              </div>

              {/* Quantity & CTA Buttons */}
              <div className="space-y-1.5 pt-1.5 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 shrink-0">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-2 py-1 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-l-lg transition-colors text-xs cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-2 font-black text-xs text-slate-900 dark:text-white">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
                      className="px-2 py-1 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-r-lg transition-colors text-xs cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(product, quantity);
                      onClose();
                    }}
                    disabled={product.stock <= 0}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold text-xs py-2 px-3 rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 truncate cursor-pointer"
                  >
                    <ShoppingBag className="w-3 h-3 shrink-0" />
                    <span className="truncate">Add to Cart (PKR {(productPrice * quantity).toLocaleString()})</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={handleWhatsApp}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-1.5 rounded-lg shadow-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-3 h-3" /> WhatsApp Order
                  </button>

                  <button
                    onClick={handleGoToDetail}
                    className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs py-1.5 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <span>Full Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
