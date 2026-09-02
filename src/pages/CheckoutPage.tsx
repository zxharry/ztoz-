import React, { useState } from 'react';
import { 
  CreditCard, 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  Lock, 
  PhoneCall, 
  Upload,
  AlertCircle
} from 'lucide-react';
import { CartItem, CustomerInfo, PaymentMethod, Order, StoreSettings } from '../types';

interface CheckoutPageProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  discountCode: string;
  setActiveTab: (tab: string) => void;
  setLastOrder: (order: Order) => void;
  storeSettings: StoreSettings;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cart,
  setCart,
  selectedCity,
  setSelectedCity,
  discountCode,
  setActiveTab,
  setLastOrder,
  storeSettings
}) => {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [transactionProof, setTransactionProof] = useState('');

  const [customer, setCustomer] = useState<CustomerInfo>({
    fullName: '',
    mobile: '',
    whatsapp: '',
    email: '',
    address: '',
    city: selectedCity || 'Lahore',
    province: 'Punjab',
    postalCode: '54000',
    notes: ''
  });

  const subtotal = cart.reduce((acc, item) => {
    const p = item.laptop || item.product;
    const price = Number(p?.price) || 0;
    return acc + (price * (item.quantity || 1));
  }, 0);
  const shippingFee = (storeSettings.cityShippingRates && storeSettings.cityShippingRates[customer.city]) || storeSettings.defaultShippingFee || 1000;
  const discount = (discountCode === 'ZENTOR1000' || discountCode === 'WELCOMEZENTOR' || discountCode === 'Zentor1000' || discountCode === 'WELCOMEZentor') ? 1000 : (discountCode ? 500 : 0);
  const grandTotal = Math.max(0, subtotal + shippingFee - discount);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!customer.fullName || !customer.mobile || !customer.address || !customer.city) {
      alert('Please fill out your full name, mobile phone number, delivery address, and city.');
      return;
    }

    setLoading(true);

    const validItems = cart
      .map(i => {
        const p = i.laptop || i.product;
        if (!p) return null;
        return {
          laptopId: p.id,
          name: p.name,
          price: Number(p.price) || 0,
          quantity: i.quantity || 1,
          image: p.images?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
          specs: `${p.category || 'General'} • ${p.condition || 'Fresh Imported'}`,
          storeName: p.sellerName || p.storeName || 'Official Zentor Store',
          storeId: p.storeId || ''
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const payload = {
      customer: {
        ...customer,
        whatsapp: customer.whatsapp || customer.mobile
      },
      items: validItems,
      subtotal,
      shippingFee,
      discount,
      grandTotal,
      paymentMethod,
      paymentProof: transactionProof || null,
      discountCode
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success && data.order) {
        setLastOrder(data.order);
        setCart([]);
        setActiveTab('confirmation');
      } else {
        const fallbackOrder: Order = {
          orderId: 'ZTR-' + Math.floor(100000 + Math.random() * 900000),
          customer: payload.customer,
          items: payload.items,
          subtotal,
          shippingFee,
          discount,
          grandTotal,
          paymentMethod,
          paymentStatus: paymentMethod === 'cod' ? 'Pending' : 'Awaiting Proof',
          orderStatus: 'Received',
          createdAt: new Date().toISOString(),
          trackingLogs: [
            { status: 'Received', time: new Date().toISOString(), note: 'Order placed via Zentor Marketplace.' }
          ]
        };
        setLastOrder(fallbackOrder);
        setCart([]);
        setActiveTab('confirmation');
      }
    } catch (err) {
      const fallbackOrder: Order = {
        orderId: 'ZTR-' + Math.floor(100000 + Math.random() * 900000),
        customer: payload.customer,
        items: payload.items,
        subtotal,
        shippingFee,
        discount,
        grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'Pending' : 'Awaiting Proof',
        orderStatus: 'Received',
        createdAt: new Date().toISOString(),
        trackingLogs: [
          { status: 'Received', time: new Date().toISOString(), note: 'Order placed via Zentor Marketplace.' }
        ]
      };
      setLastOrder(fallbackOrder);
      setCart([]);
      setActiveTab('confirmation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-20 space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">
            Safe Pakistani Checkout
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Delivery & Payment Details
          </h1>
        </div>

        <button
          onClick={() => setActiveTab('cart')}
          className="text-xs font-bold text-slate-500 hover:text-amber-600 flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Cart
        </button>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Customer Delivery Information (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-amber-500" />
              <span>1. Delivery Address & Contact</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="font-bold block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Muhammad Ali Khan"
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Mobile Phone (For Courier SMS) *</label>
                <input
                  type="tel"
                  required
                  placeholder="0300-1234567"
                  value={customer.mobile}
                  onChange={(e) => setCustomer({ ...customer, mobile: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">WhatsApp Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="0300-1234567"
                  value={customer.whatsapp}
                  onChange={(e) => setCustomer({ ...customer, whatsapp: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold block mb-1">Complete Street Address (House/Shop #, Street, Area) *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. House 42-B, Street 7, Gulberg III, Near Main Market"
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-medium text-xs"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">City *</label>
                <select
                  value={customer.city}
                  onChange={(e) => {
                    setCustomer({ ...customer, city: e.target.value });
                    setSelectedCity(e.target.value);
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                >
                  <option value="Lahore">Lahore</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                  <option value="Peshawar">Peshawar</option>
                  <option value="Multan">Multan</option>
                  <option value="Faisalabad">Faisalabad</option>
                  <option value="Quetta">Quetta</option>
                  <option value="Gujranwala">Gujranwala</option>
                  <option value="Sialkot">Sialkot</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Other">Other City (Nationwide)</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Email Address (For Invoice Copy)</label>
                <input
                  type="email"
                  placeholder="ali@example.com"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-amber-500" />
              <span>2. Payment Option</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'cod', label: 'Cash on Delivery', desc: 'Pay courier on arrival (Open parcel verify)', icon: Truck },
                { id: 'easypaisa', label: 'EasyPaisa Instant', desc: `${storeSettings.easyPaisaNumber || '0331-9060667'}`, icon: ShieldCheck },
                { id: 'jazzcash', label: 'JazzCash Instant', desc: `${storeSettings.jazzCashNumber || '0331-9060667'}`, icon: ShieldCheck },
                { id: 'bank', label: 'Meezan Bank Transfer', desc: `${storeSettings.bankDetails?.accountNumber || '0201-0105829102'}`, icon: Lock }
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-2 transition-all ${
                      paymentMethod === m.id
                        ? 'border-amber-500 bg-amber-500/10 text-slate-950 dark:text-white ring-2 ring-amber-500'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs text-slate-900 dark:text-white">{m.label}</span>
                      <Icon className="w-4 h-4 text-amber-500" />
                    </div>
                    <span className="text-[10px] text-slate-500">{m.desc}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod !== 'cod' && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2 text-xs">
                <span className="font-bold text-amber-800 dark:text-amber-300 block">
                  How to pay via {paymentMethod.toUpperCase()}:
                </span>
                <p className="text-slate-600 dark:text-slate-300 text-[11px]">
                  Please transfer <strong>PKR {grandTotal.toLocaleString()}</strong> to our official account, take a screenshot of the transaction receipt, and attach below or WhatsApp us at <strong>{storeSettings.whatsappNumber || '+923319060667'}</strong>.
                </p>
                <div>
                  <label className="font-bold block text-slate-800 dark:text-slate-200 mb-1">
                    Transaction ID / Reference Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TRX-98726154"
                    value={transactionProof}
                    onChange={(e) => setTransactionProof(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary & Submit (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-black text-base text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Items in Order
            </h3>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto pr-1">
              {cart.map((item, idx) => {
                const prod = item.laptop || item.product;
                if (!prod) return null;
                const price = Number(prod.price) || 0;
                const qty = item.quantity || 1;

                return (
                  <div key={prod.id || idx} className="py-3.5 flex items-start gap-3 text-xs">
                    <img
                      src={prod.images?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=300&q=80'}
                      alt=""
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[10px] text-amber-600 font-black uppercase">
                        <span>{prod.brand}</span>
                        <span>•</span>
                        <span>{prod.condition || 'Fresh Imported'}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1">{prod.name}</h4>
                      {prod.description && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 italic">
                          {prod.description}
                        </p>
                      )}
                      <div className="text-[10px] text-slate-400 flex items-center gap-2 pt-0.5">
                        <span>Qty: {qty} × PKR {price.toLocaleString()}</span>
                        <span className="text-emerald-600 font-bold">({prod.warranty || 'Checking Warranty'})</span>
                      </div>
                    </div>
                    <span className="font-black text-slate-900 dark:text-white shrink-0">
                      PKR {(price * qty).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-xs pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900 dark:text-white">PKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Shipping ({customer.city})</span>
                <span className="font-bold text-slate-900 dark:text-white">PKR {shippingFee.toLocaleString()}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount</span>
                  <span>- PKR {discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
                <span>Total Due</span>
                <span className="text-amber-600">PKR {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Confirming Order...' : 'Confirm & Place Order'}</span>
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 text-center">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>100% Genuine Checking Warranty • Safe Delivery</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
