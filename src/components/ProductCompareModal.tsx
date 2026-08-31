import React from 'react';
import { Product } from '../types';
import { X, Check, ShoppingBag, MessageSquare, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProductCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onRemoveProduct: (id: string) => void;
  onClearAll: () => void;
  onAddToCart: (product: Product) => void;
  onWhatsAppOrder: (product: Product) => void;
}

export const ProductCompareModal: React.FC<ProductCompareModalProps> = ({
  isOpen,
  onClose,
  products,
  onRemoveProduct,
  onClearAll,
  onAddToCart,
  onWhatsAppOrder
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-slate-900 rounded-3xl max-w-6xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-amber-500 text-slate-950 text-xs font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Zentor Compare
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  Product Comparison ({products.length}/4)
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Side-by-side technical specs, price advantage, condition, and warranty breakdown.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {products.length > 0 && (
                <button
                  onClick={onClearAll}
                  className="text-xs font-bold text-red-600 hover:text-red-700 dark:text-red-400 flex items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {products.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto text-2xl font-black">
                  ⚖️
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">No Products Selected for Comparison</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Click the compare button on any product card in our marketplace to inspect side-by-side specs, price savings, and ratings.
                </p>
                <button
                  onClick={onClose}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse min-w-[600px] text-xs">
                  <tbody>
                    {/* Image & Title Row */}
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400 w-36 align-top">Product</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3 align-top min-w-[200px] max-w-[240px]">
                          <div className="relative group">
                            <button
                              onClick={() => onRemoveProduct(p.id)}
                              className="absolute -top-2 -right-2 z-10 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full shadow-md"
                              title="Remove from compare"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                            <div className="h-32 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden mb-3 border border-slate-200 dark:border-slate-700">
                              <img
                                src={p.images?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80'}
                                alt={p.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md uppercase">
                              {p.category}
                            </span>
                            <h4 className="font-bold text-slate-900 dark:text-white text-xs mt-1 line-clamp-2">
                              {p.name}
                            </h4>
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* Price Row */}
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-amber-50/40 dark:bg-amber-950/20">
                      <td className="p-3 font-bold text-slate-900 dark:text-white">Price & Savings</td>
                      {products.map((p) => {
                        const price = Number(p.price) || 0;
                        const marketPrice = Number(p.marketPrice) || 0;
                        return (
                          <td key={p.id} className="p-3">
                            <div className="text-sm font-black text-amber-600 dark:text-amber-400">
                              PKR {price.toLocaleString()}
                            </div>
                            {marketPrice > price && (
                              <div className="text-[11px] text-slate-400 line-through">
                                PKR {marketPrice.toLocaleString()}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Condition & Warranty */}
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">Condition</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3">
                          <span className="inline-block bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold px-2 py-0.5 rounded-md">
                            {p.condition || 'Brand New'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">Warranty</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3 font-medium text-slate-700 dark:text-slate-300">
                          {p.warranty || 'Official Checking Warranty'}
                        </td>
                      ))}
                    </tr>

                    {/* Stock */}
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">Stock Availability</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3 font-bold">
                          {p.stock > 0 ? (
                            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> In Stock ({p.stock} units)
                            </span>
                          ) : (
                            <span className="text-red-500">Out of Stock</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Processor / Chip / Main Feature */}
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">Processor / Chipset</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3 text-slate-700 dark:text-slate-300 font-medium">
                          {p.processor || 'High-performance chipset'}
                        </td>
                      ))}
                    </tr>

                    {/* Memory & Storage */}
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">RAM / Storage</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3 text-slate-700 dark:text-slate-300">
                          <span className="font-bold">{p.ram || 'Standard'}</span> / {p.storage || 'Solid State'}
                        </td>
                      ))}
                    </tr>

                    {/* Display */}
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">Display</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3 text-slate-700 dark:text-slate-300">
                          {p.displaySize ? `${p.displaySize} (${p.resolution || 'HD'})` : 'Standard Screen'}
                        </td>
                      ))}
                    </tr>

                    {/* Rating */}
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">Customer Rating</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3">
                          <div className="flex items-center gap-1 text-amber-500 font-bold">
                            <span>★ {p.rating || '5.0'}</span>
                            <span className="text-slate-400 text-[10px]">({p.reviewCount || 10}+ reviews)</span>
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* Action Buttons */}
                    <tr>
                      <td className="p-3 font-bold text-slate-500 dark:text-slate-400">Quick Purchase</td>
                      {products.map((p) => (
                        <td key={p.id} className="p-3 space-y-2">
                          <button
                            onClick={() => {
                              onAddToCart(p);
                              onClose();
                            }}
                            className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                          </button>
                          <button
                            onClick={() => onWhatsAppOrder(p)}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded-xl flex items-center justify-center gap-1 text-[11px] transition-all"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Buy
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
