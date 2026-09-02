import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Tag, 
  ShieldCheck, 
  Truck,
  ArrowLeft
} from 'lucide-react';
import { CartItem, StoreSettings } from '../types';

interface CartPageProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  setActiveTab: (tab: string) => void;
  storeSettings: StoreSettings;
  discountCode: string;
  setDiscountCode: (code: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  cart,
  setCart,
  setActiveTab,
  storeSettings,
  discountCode,
  setDiscountCode,
  selectedCity,
  setSelectedCity
}) => {
  const [promoInput, setPromoInput] = useState(discountCode);
  const [promoApplied, setPromoApplied] = useState(Boolean(discountCode));

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      const p = item.laptop || item.product;
      if (p && p.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(item => {
      const p = item.laptop || item.product;
      return p && p.id !== id;
    }));
  };

  const subtotal = cart.reduce((acc, item) => {
    const p = item.laptop || item.product;
    const price = Number(p?.price) || 0;
    return acc + (price * (item.quantity || 1));
  }, 0);
  const shippingFee = (storeSettings.cityShippingRates && storeSettings.cityShippingRates[selectedCity]) || storeSettings.defaultShippingFee || 1000;
  const discount = promoApplied ? 1000 : 0;
  const grandTotal = Math.max(0, subtotal + shippingFee - discount);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'ZENTOR1000' || code === 'ZENTOR500' || code === 'WELCOMEZENTOR' || code === 'Zentor1000' || code === 'Zentor500' || code === 'WELCOMEZentor' || code === 'AM500') {
      setPromoApplied(true);
      setDiscountCode(code);
      alert(`Promo code ${code} applied successfully! PKR 1,000 discount unlocked.`);
    } else {
      alert('Invalid promo code. Try using ZENTOR1000 for instant savings.');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto text-3xl">
          🛍️
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          Your Shopping Cart is Empty
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Explore Pakistan's leading multi-product catalog with genuine laptops, smartphones, smartwatches, and gear.
        </p>
        <button
          onClick={() => setActiveTab('shop')}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-6 py-3 rounded-2xl shadow-md transition-all"
        >
          Explore Catalog Now
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-20 space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">
            Order Review
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Shopping Cart ({cart.reduce((a, b) => a + b.quantity, 0)} Items)
          </h1>
        </div>

        <button
          onClick={() => setActiveTab('shop')}
          className="text-xs font-bold text-slate-500 hover:text-amber-600 flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Continue Shopping
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Cart items list (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {cart.map((item, idx) => {
            const prod = item.laptop || item.product;
            if (!prod) return null;
            const price = Number(prod.price) || 0;
            const qty = item.quantity || 1;

            return (
              <div
                key={prod.id || idx}
                className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={prod.images?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=300&q=80'}
                    alt={prod.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-[10px] font-bold text-amber-600 uppercase">{prod.brand} • {prod.category}</span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm line-clamp-1">{prod.name}</h3>
                    {prod.description && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 italic">
                        {prod.description}
                      </p>
                    )}
                    <div className="text-xs font-black text-slate-900 dark:text-white mt-1">
                      PKR {price.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>Condition: <strong className="text-slate-700 dark:text-slate-300">{prod.condition || 'Fresh Imported'}</strong></span>
                      <span>•</span>
                      <span className="text-emerald-600 font-bold">{prod.warranty || 'Checking Warranty'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100 dark:border-slate-800">
                  {/* Quantity */}
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800">
                    <button
                      onClick={() => updateQuantity(prod.id, -1)}
                      className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-3 font-black text-xs">{qty}</span>
                    <button
                      onClick={() => updateQuantity(prod.id, 1)}
                      className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="font-black text-xs sm:text-sm text-right min-w-[80px]">
                    PKR {(price * qty).toLocaleString()}
                  </div>

                  <button
                    onClick={() => removeItem(prod.id)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary & Coupon (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-black text-base text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Order Summary
            </h3>

            {/* Destination City */}
            <div>
              <label className="font-bold text-xs block mb-1">Destination City (For Courier Shipping Fee)</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold"
              >
                <option value="Lahore">Lahore (PKR 500 Express)</option>
                <option value="Karachi">Karachi (PKR 1,000 Insured)</option>
                <option value="Islamabad">Islamabad (PKR 800)</option>
                <option value="Rawalpindi">Rawalpindi (PKR 800)</option>
                <option value="Peshawar">Peshawar (PKR 1,000)</option>
                <option value="Multan">Multan (PKR 800)</option>
                <option value="Faisalabad">Faisalabad (PKR 700)</option>
                <option value="Quetta">Quetta (PKR 1,200)</option>
                <option value="Other">Other City / Nationwide (PKR 1,000)</option>
              </select>
            </div>

            {/* Promo code */}
            <div>
              <label className="font-bold text-xs block mb-1">Promo / Voucher Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. ZENTOR1000"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                />
                <button
                  type="button"
                  onClick={applyPromo}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-2 text-xs pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-slate-500">
                <span>Items Subtotal</span>
                <span className="font-bold text-slate-900 dark:text-white">PKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Insured Courier Delivery</span>
                <span className="font-bold text-slate-900 dark:text-white">PKR {shippingFee.toLocaleString()}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Voucher Discount ({discountCode || 'ZENTOR1000'})</span>
                  <span>- PKR {discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
                <span>Total Amount (PKR)</span>
                <span className="text-amber-600">PKR {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('checkout')}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm py-3.5 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all"
            >
              <span>Proceed to Pakistani Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
