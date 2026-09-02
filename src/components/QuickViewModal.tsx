import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { X, ShoppingBag, MessageSquare, ShieldCheck, Truck, Check, Star, Heart, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onWhatsAppOrder: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onNavigateDetail: (productId: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onWhatsAppOrder,
  onToggleWishlist,
  isWishlisted,
  onNavigateDetail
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

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden relative"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md p-2 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Gallery Column */}
            <div className="p-6 bg-slate-50 dark:bg-slate-950 flex flex-col justify-between">
              <div>
                <div className="relative h-64 sm:h-80 bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner group">
                  <img
                    src={images[selectedImage] || images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {product.badge && (
                    <span className="absolute top-3 left-3 bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-md">
                      {product.badge}
                    </span>
                  )}
                  <button
                    onClick={() => onToggleWishlist(product)}
                    className={`absolute top-3 right-3 p-2 rounded-xl shadow-md backdrop-blur-md transition-colors ${
                      isWishlisted ? 'bg-red-500 text-white' : 'bg-white/80 text-slate-700 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Thumbnails */}
                {images.length > 1 && (
                  <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                          selectedImage === idx
                            ? 'border-amber-500 shadow-md scale-105'
                            : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-2 mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>100% Genuine Certified</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold">
                  <Truck className="w-4 h-4 text-amber-500" />
                  <span>Nationwide Express Delivery</span>
                </div>
              </div>
            </div>

            {/* Details Column */}
            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    {product.brand} • {product.category}
                  </span>
                  <span className="font-mono text-[10px]">SKU: {product.sku || product.id}</span>
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1 leading-snug">
                  {product.name}
                </h3>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      {product.rating || '4.9'}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    ({product.reviewCount || 20}+ verified reviews)
                  </span>
                  <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded-full ml-auto">
                    {product.condition || 'Brand New'}
                  </span>
                </div>

                {/* Price block */}
                <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Special Zentor Price</span>
                    <div className="text-2xl font-black text-slate-900 dark:text-white">
                      PKR {productPrice.toLocaleString()}
                    </div>
                  </div>
                  {productMarketPrice > productPrice && (
                    <div className="text-right">
                      <span className="text-[11px] text-slate-400 line-through block">
                        PKR {productMarketPrice.toLocaleString()}
                      </span>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                        Save PKR {(productMarketPrice - productPrice).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Product General Description */}
                <div className="mt-3.5 p-3 rounded-2xl bg-amber-500/5 dark:bg-slate-800/80 border border-amber-500/20 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-slate-900 dark:text-white text-[11px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>Product General Description</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed line-clamp-3">
                    {product.description && product.description.trim() 
                      ? product.description 
                      : `The ${product.name} is genuine, tested, and comes with a ${product.warranty || 'checking warranty'} in ${product.condition || 'Brand New'} condition.`}
                  </p>
                </div>

                {/* Key Specs Pills */}
                <div className="mt-3 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Key Specifications & Details
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {product.processor && (
                      <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 block">Processor</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                          {product.processor}
                        </span>
                      </div>
                    )}
                    {product.ram && (
                      <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 block">Memory (RAM)</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">
                          {product.ram} {product.ramType || ''}
                        </span>
                      </div>
                    )}
                    {product.storage && (
                      <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 block">Storage</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">
                          {product.storage} {product.storageType || ''}
                        </span>
                      </div>
                    )}
                    {product.displaySize && (
                      <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 block">Display</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">
                          {product.displaySize}
                        </span>
                      </div>
                    )}
                    <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 block">Warranty</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 block">
                        {product.warranty || 'Checking Warranty'}
                      </span>
                    </div>
                    {product.color && (
                      <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700">
                        <span className="text-[10px] text-slate-400 block">Color</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">
                          {product.color}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* What's In The Box if available */}
                {Array.isArray(product.includes) && product.includes.length > 0 && (
                  <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/60">
                    <span className="font-bold text-slate-700 dark:text-slate-200 block text-[10px] uppercase">Includes in Box:</span>
                    <span className="line-clamp-1">{product.includes.join(' • ')}</span>
                  </div>
                )}

                {/* Stock status */}
                <div className="mt-3 flex items-center gap-2 text-xs">
                  {product.stock > 0 ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <Check className="w-4 h-4" /> Ready in Stock ({product.stock} units available)
                    </span>
                  ) : (
                    <span className="text-red-500 font-bold">Currently Sold Out</span>
                  )}
                </div>
              </div>

              {/* Quantity & CTA Buttons */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-l-xl transition-colors"
                    >
                      -
                    </button>
                    <span className="px-4 font-black text-xs text-slate-900 dark:text-white">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
                      className="px-3 py-2 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-r-xl transition-colors"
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
                    className="flex-1 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-black text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add to Cart (PKR {(productPrice * quantity).toLocaleString()})
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      onWhatsAppOrder(product);
                      onClose();
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all"
                  >
                    <MessageSquare className="w-4 h-4" /> WhatsApp Order
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onNavigateDetail(product.id);
                    }}
                    className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1 transition-all"
                  >
                    <span>Full Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
