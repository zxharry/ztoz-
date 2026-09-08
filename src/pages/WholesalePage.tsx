import React, { useState } from 'react';
import { 
  Building2, 
  PhoneCall, 
  Tag, 
  CheckCircle2, 
  Truck, 
  ShieldCheck, 
  Send, 
  Layers, 
  Sparkles,
  Users
} from 'lucide-react';
import { StoreSettings } from '../types';

interface WholesalePageProps {
  storeSettings: StoreSettings;
}

export const WholesalePage: React.FC<WholesalePageProps> = ({ storeSettings }) => {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    phone: '',
    city: 'Lahore',
    quantity: '5 - 10 Units',
    category: 'Laptops & Smartphones',
    notes: ''
  });

  const whatsappMessage = `Assalam-o-Alaikum, I am interested in wholesale pricing from Zentor Marketplace. Please share your current bulk catalog and wholesale rates. My Business: ${formData.businessName || 'Reseller'} (${formData.city}), Required Quantity: ${formData.quantity}, Category: ${formData.category}.`;
  const whatsappUrl = `https://wa.me/${(storeSettings.whatsappNumber || '+923015973935').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white rounded-3xl p-8 sm:p-14 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider">
            <Tag className="w-4 h-4 text-amber-400" />
            <span>Zentor MARKETPLACE B2B & WHOLESALE SUPPLY</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Wholesale & Bulk Supply for Resellers, Retailers & Corporate
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Directly source multi-department products across fashion, electronics, home essentials, beauty, sports, and consumer goods at unmatched distributor rates. We supply retail shops, institutional vendors, and corporate offices nationwide across Pakistan.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl flex items-center gap-2 shadow-lg transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Connect on WhatsApp for Bulk Rates</span>
            </a>
          </div>
        </div>
      </div>

      {/* Inquiry Form & Benefits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Request Wholesale Rate Sheet
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Submit your required quantities to receive custom discounted invoices.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold block mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Usman Tariq"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Business / Shop Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tariq Electronics / Tech Solutions"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold block mb-1">WhatsApp / Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="0300-1234567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">City / Region *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lahore, Karachi, Rawalpindi"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold block mb-1">Required Quantity</label>
                <select
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                >
                  <option value="5 - 10 Units">5 - 10 Units (Starter Tier)</option>
                  <option value="10 - 25 Units">10 - 25 Units (Dealer Tier)</option>
                  <option value="25 - 50 Units">25 - 50 Units (Wholesale Tier)</option>
                  <option value="50+ Units">50+ Units (Master Distributor)</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Primary Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold"
                >
                  <option value="Laptops & Computers">Laptops & Computers</option>
                  <option value="Smartphones & Tablets">Smartphones & Tablets</option>
                  <option value="Audio & Headphones">Audio & Headphones</option>
                  <option value="Smartwatches & Wearables">Smartwatches & Wearables</option>
                  <option value="Gaming Gear & Consoles">Gaming Gear & Consoles</option>
                  <option value="Mixed Lot">Mixed Lot / Multiple Categories</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold block mb-1">Specific Requirements or Model Names</label>
              <textarea
                rows={3}
                placeholder="Mention specific processors, brands (Dell, Apple, Lenovo) or budget ranges..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Inquiry & Open WhatsApp Rate Chat</span>
            </button>
          </form>
        </div>

        {/* B2B Perks */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
            <h3 className="font-black text-base text-slate-900 dark:text-white">
              Why Partner with Zentor Store?
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Direct Fresh Container Import</span>
                  <span className="text-slate-500">No middleman margins. First-grade A+ imported hardware directly from US/UK/Japan.</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Lot Testing & Checking Warranty</span>
                  <span className="text-slate-500">Every single unit goes through a 24-point hardware stress test before dispatch.</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Same-Day Cargo Dispatch</span>
                  <span className="text-slate-500">Fast delivery via Daewoo Cargo, Faisal Movers Cargo, TCS, or direct pickup in Lahore.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
